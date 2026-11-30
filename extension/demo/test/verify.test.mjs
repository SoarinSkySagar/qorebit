// Tests the demo site's sign-in check (src/verify.ts) with real signatures made by @qorechain/qoresign. Only the chain's key lookup is mocked.
// The mnemonic is the public BIP-39 test vector: never use it for anything that holds value.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSiwqMessage, signSiwq, deriveClassicalKey, deriveCanonicalPqKey, addressFromPublicKey } from "@qorechain/qoresign";
import { verifySignIn, checkPasted } from "../src/verify.ts";
import { EXAMPLE } from "../src/example.ts";
import { parseSiwqMessage } from "@qorechain/qoresign";

const MNEMONIC = "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";
const classicalKey = deriveClassicalKey({ mnemonic: MNEMONIC, index: 0 });
const address = addressFromPublicKey(classicalKey.publicKey, "secp256k1").bech32;
const pqKey = deriveCanonicalPqKey({ mnemonic: MNEMONIC, address });
const b64 = (u8) => Buffer.from(u8).toString("base64");

const DOMAIN = "demo.example.com";
const NONCE = "k3j9x2m8q1w7";
const CHAIN = "qorechain-diana";

function signIn(overrides = {}) {
  const now = new Date();
  const message = createSiwqMessage({
    domain: DOMAIN, address, statement: "Sign in to the Qorebit demo site", uri: `https://${DOMAIN}/`, chainId: CHAIN, nonce: NONCE,
    issuedAt: now.toISOString(), expirationTime: new Date(now.getTime() + 600_000).toISOString(), ...overrides,
  });
  return { message, signature: signSiwq({ message, classicalKey, pqKey }) };
}

/** The chain's answer to GET /qorechain/pqc/v1/account/{address}. */
const chain = (registered = true) => async (url) => {
  assert.match(String(url), /\/qorechain\/pqc\/v1\/account\//);
  const body = registered
    ? { found: true, account: { public_key: b64(pqKey.publicKey), algorithm_id: "1", key_type: "hybrid", possession_proven: true } }
    : { found: false };
  return { ok: true, status: 200, json: async () => body };
};

const check = (s, extra = {}) =>
  verifySignIn({ message: s.message, signature: s.signature, address, domain: DOMAIN, nonce: NONCE, chainId: CHAIN, rest: "https://rest.test", fetch: chain(), ...extra });

test("a real sign-in verifies: both signatures against the registered key", async () => {
  const v = await check(signIn());
  assert.equal(v.verified, true, v.error);
  assert.equal(v.address, address);
  assert.equal(v.possessionProven, true);
});

test("a different nonce is refused", async () => {
  const v = await check(signIn(), { nonce: "somethingelse1" });
  assert.equal(v.verified, false);
});

test("a different domain is refused", async () => {
  const v = await check(signIn(), { domain: "evil.example.com" });
  assert.equal(v.verified, false);
});

test("a changed post-quantum signature is refused", async () => {
  const s = signIn();
  const bytes = Buffer.from(s.signature.pq.signature, "base64");
  bytes[10] ^= 1;
  s.signature.pq.signature = bytes.toString("base64");
  const v = await check(s);
  assert.equal(v.verified, false);
});

test("a changed classical signature is refused", async () => {
  const s = signIn();
  const bytes = Buffer.from(s.signature.classical.signature, "base64");
  bytes[5] ^= 1;
  s.signature.classical.signature = bytes.toString("base64");
  const v = await check(s);
  assert.equal(v.verified, false);
});

test("an account whose post-quantum key is not registered is refused", async () => {
  const v = await check(signIn(), { fetch: chain(false) });
  assert.equal(v.verified, false);
});

test("a chain this page cannot reach is reported as not checked", async () => {
  const s = signIn({ chainId: "qorechain-local" });
  const v = await verifySignIn({ message: s.message, signature: s.signature, address, domain: DOMAIN, nonce: NONCE, chainId: "qorechain-local" });
  assert.equal(v.verified, false);
  assert.match(v.error, /not checked/);
});

test("the paste box: a real message and signature verify, reading the site and nonce from the message", async () => {
  const s = signIn();
  const v = await checkPasted(s.message, JSON.stringify(s.signature), undefined, { rest: "https://rest.test", fetch: chain() });
  assert.equal(v.verified, true, v.error);
});

test("the paste box: a signature that is not JSON is refused", async () => {
  const v = await checkPasted(signIn().message, "not json");
  assert.equal(v.verified, false);
  assert.match(v.error, /JSON/);
});

test("the paste box: text that is not a sign-in message is refused", async () => {
  const v = await checkPasted("please sign this", "{}");
  assert.equal(v.verified, false);
  assert.match(v.error, /not a Sign In With QoreChain message/);
});

test("the paste box: a changed message no longer verifies", async () => {
  const s = signIn();
  const v = await checkPasted(s.message.replace("Sign in to the Qorebit demo site", "Sign in to the Evil site"), JSON.stringify(s.signature), undefined, { rest: "https://rest.test", fetch: chain() });
  assert.equal(v.verified, false);
});

test("the built-in example is a well-formed sign-in message with a hybrid signature", () => {
  const f = parseSiwqMessage(EXAMPLE.message);
  assert.equal(f.chainId, "qorechain-diana");
  assert.match(f.address, /^qor1/);
  assert.equal(EXAMPLE.signature.signatureType, "ml-dsa-87-hybrid");
  assert.ok(EXAMPLE.signature.pq.signature.length > 1000);
  assert.ok(new Date(EXAMPLE.checkedAt) > new Date(f.issuedAt));
});

// A page using the Qorebit provider: sign in with QoreChain (connect + a signed sign-in message), then ask the wallet to send QOR
// (the wallet shows it, the device signs it). A real site verifies the sign-in signature on its server with `verifySiwq` from
// @qorechain/qoresign (both the secp256k1 and the ML-DSA-87 signature); this page only shows what it got back.
const $ = (id) => document.getElementById(id);
const show = (v) => { $("out").textContent = typeof v === "string" ? v : JSON.stringify(v, null, 2); $("tx").textContent = ""; };
const EXPLORER = "https://explore.qore.network/tx/";
// A link to the transaction on the explorer under the result (the testnet explorer; a local devnet hash is not on it).
function txLink(hash) {
  const p = $("tx");
  p.textContent = "";
  if (!/^[0-9A-Fa-f]{64}$/.test(hash || "")) return;
  const a = document.createElement("a");
  a.href = EXPLORER + hash;
  a.target = "_blank";
  a.rel = "noreferrer noopener";
  a.textContent = "View transaction " + hash.slice(0, 10) + "…" + hash.slice(-8) + " on the explorer ↗";
  p.append(a);
}
const hashOf = (r) => (typeof r === "string" ? r : r?.txhash ?? r?.txHash ?? r?.hash ?? "");
const fail = (e) => show(`error ${e.code ?? ""}: ${e.message ?? e}`);
const STATEMENT = "Sign in to the Qorebit demo site";
let account = null;

function ready() {
  $("status").textContent = window.qorechain?.isQorebit ? "Qorebit wallet found." : "No Qorebit wallet found: install the extension and reload this page.";
}
if (window.qorechain) ready(); else window.addEventListener("qorechain#initialized", ready);
setTimeout(ready, 600);

// the sign-in message in the QoreChain (SIWQ) layout, as createSiwqMessage from @qorechain/qoresign writes it
function siwqMessage({ domain, address, statement, uri, chainId, nonce, issuedAt, expirationTime }) {
  return [
    `${domain} wants you to sign in with your QoreChain account:`, address, "", statement, "",
    `URI: ${uri}`, "Version: 1", `Chain ID: ${chainId}`, `Nonce: ${nonce}`, `Issued At: ${issuedAt}`, `Expiration Time: ${expirationTime}`,
  ].join("\n");
}
const nonce = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");

function signedIn(on) {
  $("send").disabled = !on;
  $("signout").style.display = on ? "" : "none";
  $("signin").textContent = on ? "Signed in: sign in again" : "Sign in with Qorebit";
  $("who").textContent = on ? `Signed in as ${account}` : "";
}

$("signin").onclick = async () => {
  try {
    // 1. connect (the wallet asks the first time) and find out the network
    [account] = await window.qorechain.request({ method: "qor_requestAccounts" });
    const chainId = await window.qorechain.request({ method: "qor_chainId" });
    // 2. the sign-in message: this site, this account, a fresh nonce, a short expiry
    const now = new Date();
    const message = siwqMessage({
      domain: location.host, address: account, statement: STATEMENT, uri: `${location.origin}/`, chainId, nonce: nonce(),
      issuedAt: now.toISOString(), expirationTime: new Date(now.getTime() + 10 * 60_000).toISOString(),
    });
    // 3. the wallet shows it, the device shows it and signs it with both keys
    const signature = await window.qorechain.request({ method: "qor_signIn", params: [{ message }] });
    signedIn(true);
    show({ signedInAs: account, chainId, message, signature: { ...signature, pq: { ...signature.pq, signature: signature.pq.signature.slice(0, 40) + "… (" + signature.pq.signature.length + " base64 chars)" } } });
  } catch (e) { signedIn(false); fail(e); }
};

$("signout").onclick = () => { account = null; signedIn(false); show("signed out"); };

$("send").onclick = async () => {
  try {
    const uqor = BigInt(Math.round(Number($("amount").value) * 1e6)).toString();
    const result = await window.qorechain.request({
      method: "qor_sendTransaction",
      params: [{
        messages: [{ typeUrl: "/cosmos.bank.v1beta1.MsgSend", value: { toAddress: $("to").value.trim(), amount: [{ denom: "uqor", amount: uqor }] } }],
        memo: $("memo").value,
      }],
    });
    show(result);
    txLink(hashOf(result));
  } catch (e) { fail(e); }
};

// ---- QoreX: the same site, a different wallet. QoreX injects window.qorex (never window.keplr). signArbitrary signs a message with the account's
// classical key (ADR-36) and with ML-DSA-87; a server verifies both with verifyMessageWithChain from @qorechain/qoresign. This page only shows it.
// Some QoreX builds refuse signArbitrary ("not yet supported", before any prompt; @qorechain/qorex-types 0.1.0 says so): then this just connects, and the
// send below (signAndBroadcast) still works.
const QOREX_CHAIN = "qorechain-diana";
let qorexAccount = null;
const qorex = () => {
  const n = window.qorex?.native;
  return n && typeof n.enable === "function" && typeof n.getKey === "function" && typeof n.signAndBroadcast === "function" ? n : null;
};
function qorexReady() {
  $("qorex-status").textContent = qorex() ? "QoreX found." : "QoreX not found: install the QoreX extension and reload this page.";
  $("qorex-signin").disabled = !qorex();
}
qorexReady();
{ let n = 0; const t = setInterval(() => { qorexReady(); if (++n >= 40) clearInterval(t); }, 500); } // QoreX may inject a moment after the page loads

$("qorex-signin").onclick = async () => {
  try {
    const native = qorex();
    if (!native) throw new Error("QoreX not found");
    await native.enable(QOREX_CHAIN); // one approval per site: it only reveals the public address
    const { bech32Address } = await native.getKey(QOREX_CHAIN);
    qorexAccount = bech32Address;
    $("qorex-send").disabled = false;
    const message = `Sign in to the Qorebit demo site (${location.host})\nAccount: ${bech32Address}\nNonce: ${nonce()}\nIssued At: ${new Date().toISOString()}`;
    let signature;
    try {
      signature = await native.signArbitrary(QOREX_CHAIN, bech32Address, message);
    } catch (e) {
      // this QoreX build does not sign messages for pages: the account is connected, sending still works
      show({ connectedWith: "QoreX", account: bech32Address, chainId: QOREX_CHAIN, note: `this QoreX does not sign messages yet (${e?.message ?? e}); send a transaction below.` });
      return;
    }
    const cut = (v) => (typeof v === "string" && v.length > 60 ? v.slice(0, 40) + `… (${v.length} chars)` : v);
    show({ signedInWith: "QoreX", account: bech32Address, chainId: QOREX_CHAIN, message, signature: JSON.parse(JSON.stringify(signature, (_k, v) => cut(v))) });
  } catch (e) { fail(e); }
};

// ---- Send through QoreX: signAndBroadcast takes the message bytes (protobuf); QoreX shows them decoded, adds the ML-DSA-87 layer only the wallet can make
// (so the transaction is hybrid-signed), and broadcasts. MsgSend is small enough to encode by hand: strings are field 1 (from), 2 (to), and each Coin is field 3.
const utf8 = (s) => new TextEncoder().encode(s);
function varint(n) { const out = []; while (n > 127) { out.push((n & 127) | 128); n = Math.floor(n / 128); } out.push(n); return out; }
function field(num, bytes) { return [...varint((num << 3) | 2), ...varint(bytes.length), ...bytes]; }
function msgSend(from, to, denom, amount) {
  const coin = [...field(1, utf8(denom)), ...field(2, utf8(amount))];
  return new Uint8Array([...field(1, utf8(from)), ...field(2, utf8(to)), ...field(3, coin)]);
}
window.__qorexMsgSend = msgSend; // for tests

$("qorex-send").onclick = async () => {
  try {
    const native = qorex();
    if (!native || !qorexAccount) throw new Error("Sign in with QoreX first");
    const to = $("to").value.trim();
    const uqor = Math.round(Number($("amount").value) * 1e6);
    if (!/^qor1[0-9a-z]{38,}$/.test(to)) throw new Error("Enter the receiver's qor1… address in step 2");
    if (!Number.isFinite(uqor) || uqor <= 0) throw new Error("Enter an amount in QOR in step 2");
    const res = await native.signAndBroadcast({
      chainId: QOREX_CHAIN, // must be the network QoreX is on: switch QoreX to the testnet first
      messages: [{ typeUrl: "/cosmos.bank.v1beta1.MsgSend", value: msgSend(qorexAccount, to, "uqor", String(uqor)) }],
      memo: $("memo").value,
    });
    show({ sentWith: "QoreX", from: qorexAccount, to, uqor, ...res, explorer: res?.txHash ? EXPLORER + res.txHash : undefined });
    txLink(res?.txHash);
  } catch (e) { fail(e); }
};

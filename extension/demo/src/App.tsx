import { useEffect, useState } from "react";
import { MsgSend } from "cosmjs-types/cosmos/bank/v1beta1/tx";
import { checkPasted, verifySignIn } from "./verify.js";
import { EXAMPLE } from "./example.js";
import { getQorexNative, qorexSignAndBroadcast, type QorexNativeProvider } from "@qorechain/qorex-types";

// The Qorebit demo site, made from the `create-qorechain-dapp` fullstack-web starter. It uses two wallets side by side:
//  * Qorebit  window.qorechain (the Qorebit browser extension, whose keys live on the hardware wallet): sign in with QoreChain (SIWQ), then a transaction.
//  * QoreX    window.qorex.native: connect, then signAndBroadcast (QoreX adds the ML-DSA-87 layer itself, so the transaction is hybrid-signed).
// A real site verifies the sign-in signature on its server with `verifySiwq` from @qorechain/qoresign; this page only shows what it got back.

const EXPLORER = "https://explore.qore.network/tx/";
const QOREX_CHAIN = "qorechain-diana"; // must be the network QoreX is on: switch QoreX to the testnet first
const STATEMENT = "Sign in to the Qorebit demo site";

/** Shape of window.qorechain (what the Qorebit extension injects). */
interface QorechainProvider {
  isQorebit?: boolean;
  request(args: { method: string; params?: unknown[] }): Promise<any>;
}
declare global {
  interface Window {
    qorechain?: QorechainProvider;
  }
}

// the sign-in message in the QoreChain (SIWQ) layout, as createSiwqMessage from @qorechain/qoresign writes it
function siwqMessage(f: { domain: string; address: string; statement: string; uri: string; chainId: string; nonce: string; issuedAt: string; expirationTime: string }): string {
  return [
    `${f.domain} wants you to sign in with your QoreChain account:`, f.address, "", f.statement, "",
    `URI: ${f.uri}`, "Version: 1", `Chain ID: ${f.chainId}`, `Nonce: ${f.nonce}`, `Issued At: ${f.issuedAt}`, `Expiration Time: ${f.expirationTime}`,
  ].join("\n");
}
const nonce = (): string => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
const hashOf = (r: any): string => (typeof r === "string" ? r : r?.txhash ?? r?.txHash ?? r?.hash ?? "");
const short = (h: string): string => `${h.slice(0, 10)}…${h.slice(-8)}`;
const errText = (e: any): string => `error ${e?.code ?? ""}: ${e?.message ?? e}`;

/** QoreX's native provider, once it has injected itself and can signAndBroadcast. */
function qorex(): QorexNativeProvider | null {
  const n = getQorexNative();
  return n && typeof n.signAndBroadcast === "function" ? n : null;
}

export function App(): JSX.Element {
  const [wallet, setWallet] = useState("Looking for the wallet…");
  const [account, setAccount] = useState<string | null>(null); // the Qorebit sign-in
  const [qorexFound, setQorexFound] = useState<boolean | null>(null);
  const [qorexAccount, setQorexAccount] = useState<string | null>(null);
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("0.1");
  const [memo, setMemo] = useState("");
  const [out, setOut] = useState("nothing yet");
  const [tx, setTx] = useState("");
  const [vMsg, setVMsg] = useState("");
  const [vSig, setVSig] = useState("");

  const show = (v: unknown): void => {
    setOut(typeof v === "string" ? v : JSON.stringify(v, null, 2));
    setTx("");
  };
  const fail = (e: unknown): void => show(errText(e));

  // Qorebit: the extension injects window.qorechain at page start, or announces it a moment later
  useEffect(() => {
    const ready = (): void =>
      setWallet(window.qorechain?.isQorebit ? "Qorebit wallet found." : "No Qorebit wallet found: install the extension and reload this page.");
    if (window.qorechain) ready();
    else window.addEventListener("qorechain#initialized", ready);
    const t = setTimeout(ready, 600);
    return () => {
      window.removeEventListener("qorechain#initialized", ready);
      clearTimeout(t);
    };
  }, []);

  // QoreX may inject a moment after the page loads: look again for 20 seconds
  useEffect(() => {
    const look = (): void => setQorexFound(qorex() !== null);
    look();
    let n = 0;
    const t = setInterval(() => {
      look();
      if (++n >= 40) clearInterval(t);
    }, 500);
    return () => clearInterval(t);
  }, []);

  async function signInQorebit(): Promise<void> {
    try {
      const provider = window.qorechain!;
      // 1. connect (the wallet asks the first time) and find out the network
      const [addr] = await provider.request({ method: "qor_requestAccounts" });
      const chainId = await provider.request({ method: "qor_chainId" });
      // 2. the sign-in message: this site, this account, a fresh nonce, a short expiry
      const now = new Date();
      const n = nonce();
      const message = siwqMessage({
        domain: location.host, address: addr, statement: STATEMENT, uri: `${location.origin}/`, chainId, nonce: n,
        issuedAt: now.toISOString(), expirationTime: new Date(now.getTime() + 10 * 60_000).toISOString(),
      });
      // 3. the wallet shows it, the device shows it and signs it with both keys
      const signature = await provider.request({ method: "qor_signIn", params: [{ message }] });
      setAccount(addr);
      // 4. what a site's server does next: verify both signatures against the key the account registered on chain
      const verification = await verifySignIn({ message, signature, address: addr, domain: location.host, nonce: n, chainId });
      show({ signedInAs: addr, chainId, message, signature: { ...signature, pq: { ...signature.pq, signature: signature.pq.signature.slice(0, 40) + "… (" + signature.pq.signature.length + " base64 chars)" } }, verification });
    } catch (e) {
      setAccount(null);
      fail(e);
    }
  }

  function signOut(): void {
    setAccount(null);
    show("signed out");
  }

  // "Verify a sign-in": check a message and its signature, no wallet needed
  function fillExample(): void {
    setVMsg(EXAMPLE.message);
    setVSig(JSON.stringify(EXAMPLE.signature, null, 2));
  }
  async function verifyPasted(): Promise<void> {
    show("checking against the chain…");
    const asOf = vMsg === EXAMPLE.message ? new Date(EXAMPLE.checkedAt) : undefined; // the example was signed a while ago
    const verification = await checkPasted(vMsg, vSig, asOf);
    show({ verification, ...(asOf ? { checkedAsOf: EXAMPLE.checkedAt, note: "the example expires ten minutes after it was signed, so it is checked as of one minute after" } : {}) });
  }

  async function sendWithWallet(): Promise<void> {
    try {
      const uqor = BigInt(Math.round(Number(amount) * 1e6)).toString();
      const result = await window.qorechain!.request({
        method: "qor_sendTransaction",
        params: [{
          messages: [{ typeUrl: "/cosmos.bank.v1beta1.MsgSend", value: { toAddress: to.trim(), amount: [{ denom: "uqor", amount: uqor }] } }],
          memo,
        }],
      });
      show(result);
      setTx(hashOf(result));
    } catch (e) {
      fail(e);
    }
  }

  // QoreX: connect, and sign a message when this QoreX build can (some refuse signArbitrary: then this just connects, and the send below still works)
  async function signInQorex(): Promise<void> {
    try {
      const native = qorex();
      if (!native) throw new Error("QoreX not found");
      await native.enable(QOREX_CHAIN); // one approval per site: it only reveals the public address
      const { bech32Address } = await native.getKey(QOREX_CHAIN);
      setQorexAccount(bech32Address);
      const message = `Sign in to the Qorebit demo site (${location.host})\nAccount: ${bech32Address}\nNonce: ${nonce()}\nIssued At: ${new Date().toISOString()}`;
      let signature: unknown;
      try {
        signature = await (native as unknown as { signArbitrary(chain: string, signer: string, data: string): Promise<unknown> }).signArbitrary(QOREX_CHAIN, bech32Address, message);
      } catch (e: any) {
        show({ connectedWith: "QoreX", account: bech32Address, chainId: QOREX_CHAIN, note: `this QoreX does not sign messages yet (${e?.message ?? e}); send a transaction below.` });
        return;
      }
      const cut = (_k: string, v: unknown): unknown => (typeof v === "string" && v.length > 60 ? v.slice(0, 40) + `… (${v.length} chars)` : v);
      show({ signedInWith: "QoreX", account: bech32Address, chainId: QOREX_CHAIN, message, signature: JSON.parse(JSON.stringify(signature, cut)) });
    } catch (e) {
      fail(e);
    }
  }

  // Send through QoreX: signAndBroadcast takes the message as protobuf bytes; QoreX shows it decoded, adds the ML-DSA-87 layer only the wallet can make
  // (so the transaction is hybrid-signed), and broadcasts.
  async function sendWithQorex(): Promise<void> {
    try {
      if (!qorex() || !qorexAccount) throw new Error("Sign in with QoreX first");
      const receiver = to.trim();
      const uqor = Math.round(Number(amount) * 1e6);
      if (!/^qor1[0-9a-z]{38,}$/.test(receiver)) throw new Error("Enter the receiver's qor1… address in step 2");
      if (!Number.isFinite(uqor) || uqor <= 0) throw new Error("Enter an amount in QOR in step 2");
      const msg = MsgSend.fromPartial({ fromAddress: qorexAccount, toAddress: receiver, amount: [{ denom: "uqor", amount: String(uqor) }] });
      const res = await qorexSignAndBroadcast({
        chainId: QOREX_CHAIN,
        messages: [{ typeUrl: "/cosmos.bank.v1beta1.MsgSend", value: MsgSend.encode(msg).finish() }],
        memo,
      });
      show({ sentWith: "QoreX", from: qorexAccount, to: receiver, uqor, ...res, explorer: res?.txHash ? EXPLORER + res.txHash : undefined });
      setTx(res?.txHash ?? "");
    } catch (e) {
      fail(e);
    }
  }

  return (
    <main>
      <h1>Qorebit demo site</h1>
      <p className="note">
        <b>Note:</b> signing in and sending with Qorebit needs the Qorebit browser extension, its bridge and the board. Without them, only the QoreX buttons below work
        (they need the QoreX extension, on the testnet).{" "}
        <a href="https://github.com/SoarinSkySagar/qorebit#try-it" target="_blank" rel="noreferrer noopener">How to install it and try it ↗</a>
      </p>
      <p className="muted">
        A tiny page that uses <code>window.qorechain</code> (Qorebit) or <code>window.qorex</code> (QoreX). Qorebit needs its extension, the bridge and the device; QoreX needs its own
        extension. Use the testnet or devnet.
      </p>
      <p className="muted">{wallet}</p>

      <h2>1. Sign in with Qorebit</h2>
      <p className="muted">Press the button: the wallet asks to connect this site (the first time), then to sign a sign-in message on your device. No password, no pasting.</p>
      <button onClick={() => void signInQorebit()}>{account ? "Signed in: sign in again" : "Sign in with Qorebit"}</button>
      <p className="muted">{account ? `Signed in as ${account}` : ""}</p>

      <h2>1b. Or sign in with QoreX</h2>
      <p className="muted">
        The same site can use the QoreX wallet instead. QoreX asks to connect this site, then shows the sign-in message and signs it with both keys (secp256k1 and ML-DSA-87).
        If your QoreX version cannot sign messages yet, this just connects. Network: the testnet, <code>qorechain-diana</code> (switch QoreX to it first).
      </p>
      <button onClick={() => void signInQorex()} disabled={!qorexFound}>Sign in with QoreX</button>
      <p className="muted">{qorexFound ? "QoreX found." : "QoreX not found: install the QoreX extension and reload this page."}</p>
      <p className="muted">
        After signing in with QoreX you can send a transaction through it: fill in the receiver and amount in step 2, then press the button below. QoreX shows the decoded message and
        the fee, adds the ML-DSA-87 layer and broadcasts.
      </p>
      <button onClick={() => void sendWithQorex()} disabled={!qorexAccount}>Send with QoreX</button>

      <h2>2. Send a transaction</h2>
      <p className="muted">Available once you are signed in.</p>
      <label className="muted">To <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="qor1…" spellCheck={false} /></label>
      <label className="muted">Amount (QOR) <input value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
      <label className="muted">Memo (optional) <input value={memo} onChange={(e) => setMemo(e.target.value)} maxLength={120} /></label>
      <button onClick={() => void sendWithWallet()} disabled={!account}>Send with the wallet</button>
      {account && <button className="secondary" onClick={signOut}>Sign out</button>}

      <h2>3. Verify a sign-in (no wallet needed)</h2>
      <p className="muted">
        This is what a site's server does after "Sign in with QoreChain": it checks both signatures (secp256k1 and ML-DSA-87) against the post-quantum key the account has registered on the chain
        (<code>verifySiwqWithChain</code> from <code>@qorechain/qoresign</code>, reading the testnet). Paste a message and its signature, or press the button for an example. The example was made in software
        with a test account, not by the Qorebit device. The site and the nonce are read from the message; a real site compares them with the ones it issued.
      </p>
      <button className="secondary" style={{ marginLeft: 0 }} onClick={fillExample}>Fill in an example</button>
      <label className="muted">Message <textarea value={vMsg} onChange={(e) => setVMsg(e.target.value)} rows={7} spellCheck={false} /></label>
      <label className="muted">Signature (JSON) <textarea value={vSig} onChange={(e) => setVSig(e.target.value)} rows={7} spellCheck={false} /></label>
      <button onClick={() => void verifyPasted()} disabled={!vMsg.trim() || !vSig.trim()}>Verify against the chain</button>

      <h2>Result</h2>
      <pre>{out}</pre>
      <p className="txlink">
        {/^[0-9A-Fa-f]{64}$/.test(tx) && (
          <a href={EXPLORER + tx} target="_blank" rel="noreferrer noopener">View transaction {short(tx)} on the explorer ↗</a>
        )}
      </p>
    </main>
  );
}

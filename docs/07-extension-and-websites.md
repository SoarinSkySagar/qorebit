# 7. The browser extension and websites

[Guide index](README.md) · previous: [6. Apps](06-apps.md) · next: [8. Troubleshooting](08-troubleshooting.md)

The Qorebit **browser extension** is the same wallet as the website, in your browser's side panel, and it lets **websites ask your device to sign**: to sign you in, or to send a
transaction. It has no other powers: every signature still needs your button press and your PIN on the device.

The extension talks to the **bridge** on your computer (`http://127.0.0.1:7630`). So the device, and the bridge ([chapter 2](02-set-up.md): `make demo`, `make web-emu`,
`make board-virtual` or `make board-panel`), must be running first.

## Install it (Chrome, Brave, Edge)

You need Chrome 114 or newer (it uses the side panel).

**Option A: the ready-made zip.**
1. Download `qorebit-chrome-extension-0.2.0.zip` from the [latest release](https://github.com/SoarinSkySagar/qorebit/releases/latest) and unzip it.
2. Open `chrome://extensions` and switch on **Developer mode** (top right).
3. Click **Load unpacked** and choose the unzipped folder.

**Option B: build it.** `make extension` builds `extension/dist`. Then do steps 2 and 3 above, choosing `extension/dist`.

Pin the Qorebit icon if you like. Start the bridge, then **click the Qorebit button in the toolbar**: the wallet opens in the side panel, next to whatever page you are on.
The bridge accepts the extension by a fixed id, so another extension cannot use your device.

## Install it (Firefox)

1. `make extension-firefox` builds `extension/dist-firefox`.
2. Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and choose `extension/dist-firefox/manifest.json` (Firefox 128 or newer). It opens as a **sidebar**; the toolbar
   button shows and hides it. A temporary add-on is removed when Firefox closes ([extension/STORE.md](../extension/STORE.md) covers a signed, permanent install).
3. Firefox gives every install its own address. The first time, the wallet says **"The bridge does not know this wallet yet"** and shows a command. Stop the bridge and start it with that command, for
   example `QOREBIT_EXTENSION_ORIGINS=moz-extension://<id> make board-panel` (use the one the wallet shows).

## The password lock

The first time you open the extension it asks you to **create a password** (at least 8 characters; a bar shows its strength). After that it opens on the password field with the keyboard already in it: type
and press **Enter**.

- Once unlocked it stays open for the browser session (the side panel and the approval windows share it). Closing the browser locks it again.
- The **lock icon** at the top locks it now. **Device → Wallet password** changes or removes the password.
- Five wrong tries start a growing wait.
- The password only locks the wallet's **pages in your browser**. The keys are on the device, behind its PIN. If you forget the password, remove the extension and load it again: nothing is lost.

The website has no password lock.

## What a website sees and does

A page gets a `window.qorechain` object with a few requests. Each one opens a small **Qorebit window** in front of the page, and the device asks for its own button and PIN afterwards.

| The site asks to | You see | On the device |
|---|---|---|
| **Connect** (`qor_requestAccounts`) | a Qorebit window: "Connect to this site?" with the site's address. **Approve** or reject | nothing |
| **Sign in** (`qor_signIn`) | the same window with the site and the sign-in statement | the **SIGN IN** screen ([chapter 6](06-apps.md)), then your PIN |
| **Send a transaction** (`qor_sendTransaction`) | the site, the amount and recipient, the memo, the network and the fee; the wallet checks that the account exists, its post-quantum key is registered and the balance covers it | the approval screen ([chapter 1](01-the-device-and-approving.md)), then your PIN |

The site must be **connected** first. A site's request for a transaction takes **exactly one message** (the device signs one per transaction). After you approve, the wallet sends the transaction and
tells the site the result (the hash and the block), or an error: **code 4001** if you reject, in the window or on the device.

The wallet **refuses** a sign-in whose site is not the site asking, one for another account, and anything the device cannot show in full.

## Try it on the demo site

The demo site is a tiny page that uses `window.qorechain`:

- the hosted copy: <https://qorebit-demo.vercel.app>, or
- on your computer: `make demo-site` (the first run installs its packages), then <http://localhost:8080>. It is a `create-qorechain-dapp` app (`extension/demo`).

With the extension installed and the device running:

1. Click **Sign in with Qorebit**. The Qorebit window asks you to connect the site, then the **SIGN IN** screen appears on the device. Approve with your PIN. The result box shows the signature.
2. In step 2 enter a **To** address and an **Amount**, and click **Send with the wallet**. Review the Qorebit window, then approve on the device with your PIN. The result shows the transaction, with an **explorer** link
   under it.

After step 1 the result also has a **verification** block: the page checks the signature it got back, the way a site's server would. It uses `verifySiwqWithChain` from `@qorechain/qoresign` to check
both signatures (secp256k1 and ML-DSA-87) against the key the account has registered on the chain, and the site, the nonce, the chain and the expiry. `verified: true` means all of it passed; `verified: false`
shows why (for example the account's post-quantum key is not registered yet, or the chain is not one this page can reach).

**No wallet needed:** section 3 of the page, **Verify a sign-in**, runs the same check on a message and signature you paste. Press **Fill in an example** and then **Verify against the chain**: the page reads the account's registered post-quantum key from the testnet
and reports `verified: true`. The example was signed in software with QoreSign by a test account, not by the Qorebit device. The page reads the site and the nonce from the message; a real site compares them with the ones it issued. Change one letter of the message and it fails.

Without the extension the page says it cannot find the wallet.

## QoreX

The demo page can also use the **QoreX** wallet (a separate wallet, with its own extension, that you set to the testnet `qorechain-diana`): **Sign in with QoreX**, then **Send with QoreX**. QoreX adds
the secp256k1 and ML-DSA-87 signatures itself: the Qorebit device is not involved. If your QoreX build cannot sign messages for pages yet, the sign-in button only connects, and the send still works.

## For developers

```js
const [address] = await window.qorechain.request({ method: "qor_requestAccounts" });   // asks you to connect the site
const chainId   = await window.qorechain.request({ method: "qor_chainId" });
const signature = await window.qorechain.request({ method: "qor_signIn", params: [{ message }] });   // SIWQ, signed on the device
const { hash, height } = await window.qorechain.request({   // a transaction, signed on the device and sent by the wallet
  method: "qor_sendTransaction",
  params: [{ messages: [{ typeUrl: "/cosmos.bank.v1beta1.MsgSend", value: { toAddress: "qor1…", amount: [{ denom: "uqor", amount: "100000" }] } }], memo: "order 42" }],
});
```

A send can be `{ toAddress, amount }` (the wallet fills in your account) or any message as `{ typeUrl, value: "<base64 protobuf>" }`. The returned sign-in object is the SIWQ signature (`ml-dsa-87-hybrid`) that `verifySiwq` from
`@qorechain/qoresign` checks. The [walkthrough](../walkthrough.md) (section 6f) has more. `extension/demo` is a small QoreChain dApp (the demo site) that connects QoreX or Qorebit and sends a transaction.

Next: [8. Troubleshooting](08-troubleshooting.md)

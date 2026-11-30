# Qorebit user guide

Step-by-step guides for everything Qorebit can do, and its threat model (chapter 9). Start with chapter 1: it shows the one screen you will see all the time, the approval screen, and
how the two buttons and the PIN work. The other chapters then just say "approve on the device with your PIN" and do not repeat it.

| # | Chapter | What is in it |
|---|---|---|
| 1 | [The device, the two buttons and approving](01-the-device-and-approving.md) | The approval screen, left = 0 / reject and right = 1 / approve, the PIN, the countdown, what to check before you press |
| 2 | [Set it up](02-set-up.md) | Install, start the device (emulator, virtual display or board), the first start, set the PIN, back up the words, fund the account, register the post-quantum key, first send |
| 3 | [Accounts, networks, receiving and activity](03-accounts-networks-receive.md) | Switch account (change address), native and EVM accounts, the three networks, receive, the balance, the activity list and the explorer |
| 4 | [Send QOR and tokens](04-send-qor-and-tokens.md) | Send QOR, memo and fee, reject a send, add a token such as fUSD, fETH or fBTC, send a token |
| 5 | [Device settings](05-device-settings.md) | Change the PIN, forgot the PIN, lock after wrong tries, show the recovery words, passphrase, restore a wallet, erase, the wallet password |
| 6 | [Apps](06-apps.md) | Sign in with QoreChain, multisig, smart accounts, Cross-VM calls, BLIND screens |
| 7 | [The browser extension and websites](07-extension-and-websites.md) | Install the extension, connect a site, sign in, send from a site, the demo site, QoreX |
| 8 | [Troubleshooting](08-troubleshooting.md) | Symptom and fix |
| 9 | [Threat model](09-threat-model.md) | What Qorebit defends against, what it does not, and how far each claim is tested |

**Which screen are the pictures from?** The pictures in this guide are the device's own screen, drawn by the same code the **virtual display** (the window on
your computer) and the board use. The website is not pictured: it changes more often, and the guide names its buttons exactly as they are written on it.

**A prototype.** Qorebit is a research prototype and has not been audited. Use the testnet or the local devnet. If you try mainnet, use amounts you can lose.

Other documents: the [README](../README.md), the shorter [walkthrough](../walkthrough.md), [HARDWARE.md](../HARDWARE.md) (the board and its wiring) and
[PROOF.md](../PROOF.md) (every testnet transaction, with its explorer link).

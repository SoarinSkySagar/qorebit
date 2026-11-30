# 8. Troubleshooting

[Guide index](README.md) · previous: [7. The browser extension and websites](07-extension-and-websites.md) · next: [9. Threat model](09-threat-model.md)

Find the symptom, then the fix. Commands are for a terminal in the project folder.

## The website and the device

| Symptom | What it means and the fix |
|---|---|
| The dot in the header is **red**, or the website says **The bridge is not running** | nothing is running on your computer: start it with `make demo` or `make web-emu` (emulator), `make board-virtual` or `make board-panel` (board) |
| **No device answers** | the emulator is still compiling (wait a minute), or the board is not running Qorebit (`make boot`), or it is not plugged in |
| `port 7610`, `7620`, `7630` or `5173 is already in use` | an earlier run is still going: press `Ctrl+C` in its terminal, or find it with `ss -ltnp` |
| The device window does not open (no `DISPLAY`) | run on a desktop session; over SSH use `ssh -X`. `make test-emu` needs no window |
| **The device is waiting for you** | the website is waiting for your answer on the device: look at the device's screen |
| The **Send** button is off | the line next to it says why: set the PIN, fund the account, or register the post-quantum key |
| **This address has not received anything on this network yet** | the chain does not know the account until it receives something: use the faucet or send to it ([chapter 2](02-set-up.md), step 7). Check you are on the network you funded |
| **Register the post-quantum key first** | click **Register the post-quantum key** on Home ([chapter 2](02-set-up.md), step 8). Each account needs its own |
| **More than the balance.** | the amount is bigger than the account holds on this network. The fee is paid in QOR, so leave some |
| A form clears while you type | the page refreshed because a balance changed. Fill it in again |

## On the device

| Symptom | What it means and the fix |
|---|---|
| **TIMED OUT** | you did not press a button within 60 seconds. Nothing was signed. Send again |
| **REJECTED** | you pressed left (or the PIN was wrong). Nothing was signed |
| **WRONG PIN** | a wrong PIN counts as a try; the screen shows the tries left. After 5 in a row signing locks |
| **PIN LOCKED** | enter your 24 words with **Device → Forgot PIN** ([chapter 5](05-device-settings.md)) |
| **NO MATCH**, "Those words are another wallet's" | the 24 words you entered are valid, but not this wallet's. Check the paper; the PIN is unchanged |
| "These words don't check out" | at least one word is wrong. Use **START OVER** and enter them again carefully |
| A screen with **BLIND** | the device cannot show that message type ([chapter 6](06-apps.md)) |
| I typed a **passphrase** and my balance is 0 | a passphrase opens a different wallet. A typo opens an empty one. Run **Passphrase** again and enter it correctly, or pick **DONE** at once for the standard wallet |

## The board

| Symptom | Fix |
|---|---|
| `make flash-virtual` says the board is not in its bootloader | unplug it, **hold PROG**, plug it back in, then run it again |
| The board stays in its bootloader after a flash | `make boot`. (The PROG button only enters the bootloader) |
| The board never starts after a flash | the app image is over the board's 893,696-byte limit (`build.sh` fails above it), or the boot wait is on: `make boot` |
| `SemVer::from_git: no major version` while flashing | `make submodules` fetches the tags the image signer needs |
| Nothing at all on USB | try another cable and port; check `lsusb` for a Baochip or Dabao entry |

## The extension and websites

| Symptom | Fix |
|---|---|
| **The bridge does not know this wallet yet** or the bridge answers 403 (Firefox) | Firefox gives each install its own address: start the bridge with the command the wallet shows, `QOREBIT_EXTENSION_ORIGINS=moz-extension://<id> make board-panel` |
| The demo site says **nothing to approve** | reload the extension (it must be the current build: `make extension` or the latest release), then connect again |
| The extension asks for a password | the password you set in the extension. Closing the browser locks it again. If you forgot it, remove the extension and load it again: nothing is lost |
| **No Qorebit wallet found** on the demo page | the extension is not installed on this browser, or the page was open before you installed it: reload the page |
| **QoreX not found** | install the QoreX extension, set it to the testnet (`qorechain-diana`), and reload the page |
| QoreX says the chain does not match | the page asks for `qorechain-diana`; switch QoreX to the testnet |

## The local chain

| Symptom | Fix |
|---|---|
| `make devnet` fails | the node release is Linux x86-64 only. Use the **Testnet** tab; `devnet/node.log` has details |
| The local devnet has no explorer link | it has no explorer. Read the transaction in **Activity** |

## Still stuck?

- Run `make doctor` to check the tools, and `make info` to ask the device (through the bridge) for its version and settings.
- The [walkthrough](../walkthrough.md) has a shorter version of these steps, and section 12 shows how to stop and reset everything.
- Open an issue in the repository with the message and the command you ran. **Never paste your recovery words or your PIN.**

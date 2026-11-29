# 2. Set it up

[Guide index](README.md) · previous: [1. The device and approving](01-the-device-and-approving.md) · next: [3. Accounts, networks, receiving and activity](03-accounts-networks-receive.md)

By the end of this chapter you will have a running device, a signing PIN, your recovery words written down, an account with funds, and its post-quantum
key registered. Then you can send.

## 1. Choose how to run the device

| Way | What you need | How the screen and buttons work |
|---|---|---|
| **A. Emulator** (no hardware) | a computer | the device's screen is a window on your computer, with the two buttons in it |
| **B. Dabao board, virtual display** | a Baochip Dabao board and a USB-C cable | the board does the cryptography and holds the keys; the screen and buttons are the window on your computer. A development stand-in |
| **C. Dabao board with its own screen** | a Dabao with the ST7789 panel and two buttons wired (see [HARDWARE.md](../HARDWARE.md)) | the screen and the buttons are on the board; the computer only runs the bridge and the website |

If you only want to try Qorebit, use **A**. Details of each way are in the [walkthrough](../walkthrough.md), sections 3, 7 and 8.

## 2. Install and start

You need `git`, `curl`, Python 3 with `venv`, Node 22 or newer, and Rust. In a terminal:

```bash
git clone --recursive https://github.com/SoarinSkySagar/qorebit qorebit && cd qorebit
make install          # installs the tools; about 10 minutes the first time
make doctor           # checks that everything is there
```

Only want the emulator? `make setup-emu` is much faster (it skips the board toolchain).

Then start it:

| Way | Commands |
|---|---|
| **A. Emulator** | `make demo` (also starts a local one-node QoreChain). No Linux x86-64, or no local chain wanted: `make web-emu` and use the **Testnet** tab |
| **B. Board, virtual display** | `make flash-virtual` (when asked: unplug the board, **hold PROG**, plug it back in), then `make board-virtual` any time you want the window and the website |
| **C. Board with its own screen** | `make flash-panel`, then `make board-panel` (the bridge and the website only) |

An agent can do all of this for you: open the folder in Claude Code and run **`/setup`** (variants: `/setup emu`, `/setup board`, `/setup panel`).

The first run of the emulator compiles the firmware (a minute or two). The terminal then keeps running: **`Ctrl+C`** stops the window, the emulator and the
website (`make devnet-down` stops the local chain).

## 3. The first start of the device

The first time the device starts it **makes a new wallet by itself** from the chip's random number generator. You see these screens, and you do not have to do
anything yet:

| Screen | What it means |
|---|---|
| ![Starting, deriving the signing key](img/11-boot.png) | **Starting**: the device is deriving its signing key. Wait a few seconds |
| ![Waiting for the Qorebit app](img/13-idle-waiting.png) | **Waiting for Qorebit app**: the device is ready; nothing is connected to it yet |
| ![Idle: the account, its address and Qorebit app connected](img/1-idle.png) | **Qorebit app connected**: the website or bridge is talking to the device. It shows your account, the network and your address |

(In the emulator the wallet is kept in a plain file, `firmware/dabao-app-qorebit/target/qorebit-state.bin`. It is not secret. Test use only. `make emu-reset`
forgets it, and the next start is a new wallet.)

## 4. Open the website

Open <http://localhost:5173>. Along the top you have the **account menu** (Account 1 to 8 and EVM 1 to 8), the **network menu** and a small coloured dot:

- **green**: the bridge and the device answer;
- **red**: the bridge is not running, or no device answers. [Chapter 8](08-troubleshooting.md) has the fixes.

Choose a network from the network menu. For a first try use **Testnet** (`qorechain-diana`) or, if you started `make demo`, **Local devnet** (`qorechain-local`).
Never start with Mainnet.

## 5. Set your signing PIN

The website shows a card, **Set your signing PIN**, until you have one.

1. Click **Set the PIN on the device**. The website now waits for you.
2. **On the device**, press the buttons **eight times**: **left = 0, right = 1**. Pick a pattern you can remember, for example `0 1 1 0 1 0 0 1`.
3. The device asks you to **enter the same PIN again**. Press the same eight.
4. The screen shows **PIN SET**. If the two do not match, it says "The two PINs differ. Choose again." and starts over.

The PIN is asked after every approval. **Five wrong tries in a row lock signing**: to unlock it you need your 24 recovery words ([chapter 5](05-device-settings.md)).
Write the PIN down somewhere safe and separate from the recovery words.

## 6. Back up your 24 recovery words

The recovery words **are the wallet**: anyone with them can take the funds, and without them a lost device means lost funds. Do this now, before you put real
value on it.

1. In the website open the **Device** tab at the bottom and click **Show recovery words**.
2. On the device enter your PIN (**Your PIN, to show the recovery words**), then press **right** on the warning (**SHOW**; **left** cancels).
3. The device shows the words **six at a time**:

   ![Your recovery words, 1 to 6 of 24: abandon, ability, able, about, above, absent (example only)](img/22-words.png)

   Press **right** (NEXT) for the next six and **left** (BACK) to go back. Write each word **in order** on paper. After the last page press **right** (DONE).
4. Keep the paper offline. Do **not** type, photograph or store the words anywhere on a computer.

(The words in the picture are an example, not a real wallet's. Yours are different every time.)

**Which screen shows them?** On a board with its own screen (way C) the words appear only on the device. In the **emulator** and the **virtual display** the
screen is drawn on your computer, so the computer sees the words; the device warns you ("This build draws the screen on the laptop: the laptop sees the
words"). Use those two only for test wallets.

## 7. Get funds

A new address is unknown to the chain until it receives something. The home screen then says "This address has not received anything on this network yet".

| Network | What to do |
|---|---|
| **Local devnet** | click **Get 1,000 test QOR** (the local chain's faucet) |
| **Testnet** | click **Open the Testnet faucet**, which opens QoreChain's faucet page. Paste your address there (copy it from **Receive**, [chapter 3](03-accounts-networks-receive.md)). The faucet may ask you to sign in, and it may also give test tokens (fUSD, fETH, fBTC) |
| **Mainnet** | send QOR from another wallet to your address. Real funds: see the warning above |

The balance on the home screen updates when the chain has the transaction.

## 8. Register the post-quantum key

QoreChain refuses transfers from an account until its **post-quantum key** (ML-DSA-87) is registered. The device proves it holds the key and signs the
registration **with the classical key only** (it is the one transaction QoreChain accepts that way). It costs a small fee, so the account needs funds first.

1. On the home screen click **Register the post-quantum key**.
2. The device shows a **REGISTER** screen with your account, the key (ML-DSA-87), "Signed: classical only" and the network:

   ![The REGISTER screen: your account, the key ML-DSA-87, signed classical only, the network](img/5-register.png)

3. **Approve on the device with your PIN.** It may ask twice (the proof, then the transaction).
4. When the transaction is in a block the card disappears and **Send** works.

Every account needs its own registration, including each account you switch to ([chapter 3](03-accounts-networks-receive.md)). Each one needs its own funds for the fee.

## 9. Your first send

You are ready: go to [chapter 4](04-send-qor-and-tokens.md) and send a small amount to your second account.

## Checklist

- [ ] the device starts and shows **Qorebit app connected**
- [ ] the dot in the website header is green
- [ ] the PIN is set (**Device** tab: "Signing PIN: set · 5 tries left")
- [ ] the 24 words are on paper
- [ ] the account has funds and its post-quantum key is registered

Next: [3. Accounts, networks, receiving and activity](03-accounts-networks-receive.md)

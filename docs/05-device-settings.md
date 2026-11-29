# 5. Device settings

[Guide index](README.md) · previous: [4. Send QOR and tokens](04-send-qor-and-tokens.md) · next: [6. Apps](06-apps.md)

Everything about the PIN, the recovery words and the wallet itself is in the website's **Device** tab (the last icon in the bar at the bottom). Each button starts a
flow **on the device**: the website only waits, and tells you what to do on the device.

The **Device** card shows:

| Row | Meaning |
|---|---|
| **Signing PIN** | `not set`, or `set · 5 tries left` (the tries left before signing locks) |
| **Seed storage** | `wrapped by the chip` on a board; `host file (emulator)` in the emulator, where nothing is secret |
| **Chip** | `Secure boot.`, or a warning: `Developer-signed firmware: a reflash could read the seed.`, or the number of glitch/tamper alarms the chip recorded. In the emulator: `Emulator: nothing here is secret.` |
| **Firmware** | the firmware version the device runs |
| **Wallet** | appears as `passphrase wallet in use` while a passphrase is active (below) |

The buttons are **Change PIN** (or **Set PIN**), **Show recovery words**, **Forgot PIN**, **Passphrase**, **Restore** and **Erase**.

> **Which screen draws the words?** Showing the recovery words, entering them (Forgot PIN, Restore) and entering a passphrase put secrets on the device's
> screen. On a board with its own screen they stay on the device. In the **emulator** and the **virtual display** the computer draws the screen, so it sees them, and
> the device warns you with a red line ("This build draws the screen on the laptop: the laptop sees the words"). Use those only for test wallets.

## Change the PIN

1. **Device** tab → **Change PIN**. (If no PIN is set the button says **Set PIN** and does the first-time setup of [chapter 2](02-set-up.md).)
2. On the device enter your **current PIN** (eight presses: left = 0, right = 1). A wrong one counts as a try.
3. Enter the **new PIN**, then **the same PIN again**. If they differ it says "The two PINs differ. Choose again."
4. The device shows **PIN SET**.

## Wrong tries, and a locked PIN

Each wrong PIN shows **WRONG PIN** with the tries left, and "Nothing was done". The PIN screen then shows a yellow line, for example "4 tries left before signing locks".

After **5 wrong PINs in a row** the device shows **PIN LOCKED**: "5 wrong PINs in a row. Reset it with your 24 words". Signing, and showing the words, are refused until you reset it (next section).
A right PIN sets the count back to 5.

## Forgot the PIN

You can reset the PIN with this wallet's 24 recovery words. The wallet and its funds stay as they are.

1. **Device** tab → **Forgot PIN**.
2. On the device press **right** (**START**) on "Forgot your PIN?". (**Left** cancels.)
3. **Enter the 24 words, one by one** (below). You need your paper.
4. If the words match this wallet, choose a **new PIN** (twice). The device shows **PIN SET**.
   - If the words are valid but belong to another wallet: **NO MATCH**, "Those words are another wallet's. The PIN is unchanged."
   - If a word is wrong (the checksum fails): "These words don't check out". Press **right** (**START OVER**) to go again or **left** to cancel.

### How the device takes a word

The device has no keyboard, so you find each word by **halving**. It shows one word from the middle of the list and the range your word is in:

![Entering a word: "Word 3 of 24: where is yours?", between abandon and zoo, the word lab, left = my word comes earlier, right = it is this word or later](img/14-restore-pick.png)

- Press **left** if your word comes **earlier** in the alphabet than the word shown.
- Press **right** if your word **is the shown word or comes later**.
- The range halves each time, so after **about 11 presses** the device shows **"Is this your word?"**. Press **right** (**YES >**) if it is, or **left** (**REDO**) to find it again.
- Then the next word. All 24 words take roughly **12 presses each, about 300 in all**. Take your time: each press waits up to 2 minutes.

## Show the recovery words

Steps and the screen are in [chapter 2, step 6](02-set-up.md). In short: **Device** tab → **Show recovery words**, then on the device your **PIN**, **right** on the warning, and the words six at a time
with **NEXT >** and **< BACK**. It needs a PIN to be set, and it is refused while the PIN is locked.

![Recovery words 1 to 6 of 24 (example)](img/22-words.png)

## Passphrase (a second wallet from the same words)

A **passphrase** opens a **separate wallet** from the same 24 words: other addresses, other funds. It is useful for a hidden wallet: someone who finds your words and not your passphrase sees an empty wallet.

- It is **not stored**. The device forgets it when it restarts, and you enter it again after every start. Until you do, you are on the standard wallet.
- **There is no "wrong passphrase".** Any passphrase opens *a* wallet; a typo opens a different, empty one. Check the address.
- A passphrase wallet has **different addresses**, so it needs its **own funds** and its **own post-quantum key registration** for each account you use.

To use one:

1. **Device** tab → **Passphrase**.
2. On the device press **right** (**START**) on "Use a passphrase". (**Left** cancels.)
3. **Enter it one character at a time**, with the same halving as the words: the device shows a character from the middle of the range, and you press **left** (earlier) or **right** (this one or later).
   The order is: space, `!` and the other symbols, `0-9`, `A-Z`, `a-z`, then `~`. About **7 presses per character**. Pick **DONE** to finish; a passphrase is at most **32 characters**.
   The heading shows what you have so far, for example `Passphrase: ab_`.
4. **"Use this passphrase?"** shows it. Press **right** (**USE IT**) or **left** (**REDO**).
5. The device shows **PASSPHRASE** ("Passphrase wallet in use"). The website's Device card says **passphrase wallet in use**, and the device's idle screen shows an amber **Passphrase wallet** line.

To go back to the standard wallet, run **Passphrase** again and pick **DONE** at once (it shows **STANDARD**), or restart the device.

## Restore a wallet from 24 words

Use this to put a wallet you backed up onto a new or erased device. **It replaces the wallet on this device**: if the old wallet's words are not written down, its funds are lost.

1. **Device** tab → **Restore**.
2. On the device read the warning and press **right** (**START**). (**Left** cancels.)
3. **Enter the 24 words**, as in "How the device takes a word" above.
4. When the checksum passes the device says "The words check out" and asks "Replace this device's wallet with the restored one?". Press **right** (**RESTORE**).
5. The device shows **RESTORED** ("Your wallet is back"). Only 24-word phrases are accepted. Your accounts are the same ones as before (the same addresses), on whatever funds they hold.

Restoring does not change the signing PIN. Look at the **Signing PIN** row in the Device card afterwards: if it says **not set**, set one.

## Erase the wallet

**Erase** deletes the seed and the PIN and makes a **new, empty wallet**. Without your 24 words, the funds on the old wallet are lost.

1. **Device** tab → **Erase**.
2. The device asks **twice**:

   ![Erase this wallet? The seed and the PIN are deleted, and a new wallet is made. Without your 24 words, the funds on this wallet are lost. KEEP or ERASE](img/15-wipe.png)

   **Left** (**KEEP**) keeps it. **Right** (**ERASE**) goes on to "Really erase? This can't be undone.": **left** keeps, **right** (**ERASE NOW**) erases.
3. The device makes a new wallet from its random number generator, and the website asks you to **set a new PIN** ([chapter 2](02-set-up.md)). Back up the new words.

## The wallet password (extension only)

The browser extension can lock its own pages with a **password**: **Device → Wallet password** sets, changes or removes it, and the lock icon at the top locks the wallet now. It only locks the
wallet's pages in your browser: the keys are on the device, behind its PIN. See [chapter 7](07-extension-and-websites.md). The website has no password lock.

Next: [6. Apps](06-apps.md)

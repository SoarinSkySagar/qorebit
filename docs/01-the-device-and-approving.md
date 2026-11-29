# 1. The device, the two buttons and approving

[Guide index](README.md) · next: [2. Set it up](02-set-up.md)

Qorebit keeps your keys on a small device and signs only when you say so on the device itself. This chapter shows the one screen you will
meet over and over, the **approval screen**, and how to answer it. Every other chapter says "approve on the device with your PIN" and leaves
the details to this one.

## The two buttons

The device has **two buttons and nothing else**: no touchscreen, no keyboard.

| Button | Means | Where it is |
|---|---|---|
| **Left** | **0** and **no**: reject, go back, "my word comes earlier" | PB1 on the board; the REJECT button in the virtual display window |
| **Right** | **1** and **yes**: approve, continue, "this word or later" | PB2 on the board; the APPROVE button in the virtual display window |

One press is one answer. There is no tap-or-hold and no double click. In the virtual display window you can click the buttons, or press the **Left** and
**Right** arrow keys (**A** and **D** work too, and **Esc** rejects). The buttons stay dim until the device is actually asking you something.

Because nothing on your computer can press these buttons, nothing on your computer can approve for you: a website, a virus or this guide cannot
sign without your press.

## The approval screen

Every transaction stops at a screen like this one. It is a send of 1.234567 QOR:

![The approval screen of a send: the amount, the address to send to, the account, the maximum fee and the network, with a countdown](img/2-send.png)

Read it from top to bottom before you do anything:

| On the screen | What to check |
|---|---|
| The tag at the top right (**SEND**) | what kind of transaction it is. Other tags you will see: **STAKE**, **REGISTER**, **SIGN IN**, **MULTISIG**, **SMART ACCT**, **CROSS-VM**, **BLIND** |
| The big number (**1.234567 QOR**) | the amount. For a token it is the amount in the token's smallest unit (chapter 4) |
| **To** | the receiving address, in groups of four characters (alternate groups are tinted so you can compare them in pieces). Compare it with the address you meant, at least the start and the end |
| **From** | which of your accounts pays (**Account 1**, **Account 2**, **EVM 1** and so on) |
| **Max fee** | the most the network can take as a fee, in QOR |
| **Network** | `qorechain-diana` (testnet), `qorechain-local` (your own devnet) or `qorechain-vladi` (mainnet) |
| The green bar and the seconds (**47s**) | the time left to decide: **60 seconds** |

The device decodes the transaction itself, so **this screen is what it will sign**, whatever a website or this computer says. If the screen and the
website disagree, trust the screen and press **left**.

On **mainnet** the screen adds an amber **MAINNET: real funds** line, so you cannot mistake it:

![A send on mainnet, with the amber MAINNET real funds line](img/3-mainnet-send.png)

## Approve: press right, then enter your PIN

1. **Press the right button** (1) to approve. The screen shows **APPROVED**.

   ![The APPROVED screen: signing on the chip, ML-DSA-87 and secp256k1](img/7-approved.png)
2. The device asks for your **PIN**. It is **eight presses**: left for 0, right for 1. The boxes fill in as you press:

   ![The PIN screen: eight boxes, three filled, "left = 0, right = 1" and a warning that 4 tries are left](img/12-pin.png)

   If you have already typed a wrong PIN, a yellow line shows the tries left, as in the picture. You get **5 wrong tries in a row** before signing locks (see
   [chapter 5](05-device-settings.md) to unlock it).
3. After the eighth press the device signs. It makes the post-quantum signature (ML-DSA-87) first, then the classical one (secp256k1), and checks both
   before it lets either leave the device. The screen shows **SIGNED**:

   ![The SIGNED screen: signed, checked before release](img/8-signed.png)

4. The website (or the extension) then sends the transaction to the network and shows it in **Activity**.

The PIN is asked **after every approval**, not just once. It is not stored on your computer.

## Reject: press left

Press the **left** button (0) on the approval screen. The screen shows **REJECTED** and **nothing is signed**:

![The REJECTED screen: nothing was signed](img/9-rejected.png)

If you press nothing for 60 seconds the screen shows **TIMED OUT** and nothing is signed either:

![The TIMED OUT screen: no decision in 60 seconds, nothing was signed](img/10-timeout.png)

Anything that is not a clear right-button approval is a "no": a timeout, left, or a wrong PIN.

## Why two buttons, and the PIN, and a screen

- The **screen** shows the real transaction, decoded on the device.
- The **right button** is your consent to exactly that screen.
- The **PIN** protects against someone who has the device in their hands.
- The **two signatures** (secp256k1 and the post-quantum ML-DSA-87) are what QoreChain requires on every transaction; the device makes both and checks
  them before release.

## What the device will not sign

The device refuses, or marks, things it should not sign blindly:

- a transaction with **more than one message**, or from **another account**, or with fields it does not know: refused;
- a signature with only the classical key, except the one-off **key registration** that QoreChain allows that way;
- a message it cannot decode: it shows **BLIND** (chapter 6) so you know it cannot show you the details.

## From here on

The other chapters say **"approve on the device with your PIN"**. That always means: read the screen, press **right**, type the eight-press PIN.
Where a particular screen matters (the recovery words, entering words, erasing a wallet) the chapter shows it.

Next: [2. Set it up](02-set-up.md)

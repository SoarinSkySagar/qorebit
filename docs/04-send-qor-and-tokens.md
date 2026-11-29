# 4. Send QOR and tokens

[Guide index](README.md) · previous: [3. Accounts, networks, receiving and activity](03-accounts-networks-receive.md) · next: [5. Device settings](05-device-settings.md)

Before you start: the PIN is set, the account has funds, and its post-quantum key is registered ([chapter 2](02-set-up.md)). If one of these is missing, the **Send**
button stays off and a line next to it tells you which ("Set the signing PIN first.", "This account has no funds on this network yet." or "Register the
post-quantum key first.").

## Send QOR

1. On the home screen click **Send**.
2. **To**: paste the receiver's `qor1…` address. The website checks it: a wrong character, or spaces inside, shows "Not a valid qor1… address". (A tip: to try a send, pick
   **Account 2** in the account menu, copy its address from **Receive**, then switch back to Account 1.)
3. **Amount (QOR)**: a number with up to **6 decimals** (1 QOR is 1,000,000 uqor). It shows "More than the balance." if you ask for too much.
4. **Memo (optional)**: up to 120 characters, stored on the chain with the transaction. Do not put anything private in it.
5. Click **Review on the device**. The line next to it shows the expected network fee (about 0.02 QOR on the test networks; on mainnet it says "Mainnet: real funds.").
6. **The approval screen appears on the device** ([chapter 1](01-the-device-and-approving.md)). Check **the amount, the address and the network**. Then **approve on the device
   with your PIN**.
7. The website sends the signed transaction and waits for it to be in a block. A green notice shows the result, and the transaction is at the top of **Activity**
   with an **explorer ↗** link.

**To say no:** press the **left** button on the approval screen. The device shows **REJECTED** and nothing is signed; the website tells you it was rejected on the
device. You can also do nothing: after 60 seconds the device shows **TIMED OUT**.

What the device checks for you: it decodes the transaction itself, so what it shows is what it signs. It refuses a transaction from another account, with more than one
message, or with a message it does not know; a message it cannot decode is marked **BLIND** ([chapter 6](06-apps.md)).

## Tokens

A token on QoreChain is an ERC-20 contract. The chain lists it as a coin called `erc20:0x<the contract's address>`, and describes it (symbol, name, decimals), so the wallet
only needs the address. On the **Testnet** tab three test tokens are listed by default:

| Token | Name | Decimals | 1 token on the device is |
|---|---|---|---|
| **fUSD** | FestUSD | 6 | `1000000` |
| **fETH** | FestETH | 18 | `1000000000000000000` |
| **fBTC** | FestBTC | 8 | `100000000` |

The testnet faucet gives you some (at the time of writing: 1000 fUSD, 0.5 fETH, 0.02 fBTC and 100 QOR per request).

### See your tokens

Home → **Tokens**. The list shows each token with the balance you hold. A token you hold none of has its **Send** button off ("You hold none of this token.").

### Send a token

1. In **Tokens** click **Send** next to the token.
2. **To**: the receiver's `qor1…` address. **Amount**: in the token's own units (for example `100` for 100 fUSD). **All** fills in your whole balance.
3. Click **Send with the device**.
4. The device shows **two rows** for a token send, because a long coin name would not fit next to the amount:

   ![A token send on the device: Amount in the token's smallest unit, Token as a short coin name, then the recipient and the fee](img/18-send-token.png)

   - **Amount** is in the token's **smallest unit**. 100 fUSD is `100000000` (6 decimals), 0.1 fETH is `100000000000000000` (18 decimals), 0.005 fBTC is `500000` (8 decimals).
     The website tells you the number to expect before you approve: compare them.
   - **Token** is a short form of the coin name, for example `erc20:0x9714..63CA`: compare the start and the end with the token you chose.
5. **Approve on the device with your PIN.** The fee is paid in **QOR**, so keep a little QOR in the account.

### Add a token

1. In **Tokens** open **Add a token**.
2. Paste the token's **contract address** (`0x…`, any upper or lower case) or a **coin name** (for example an `ibc/…` coin) and click **Add**.
3. The chain is asked first, and **only a coin that exists is added**. If it does, the wallet shows its symbol, name and your balance.
4. The list is kept **in this browser, per network**.

Below the form, **Tokens this network lists** shows every token the chain describes. Click **Add** next to one to put it in your list (it then says **Listed**).
Tokens you added have a **✕** to take them off the list (the three defaults cannot be removed). Removing only hides it: you still hold the token.

### A few tips

- Always compare the `erc20:0x…` on the device with the token you meant; two tokens can have the same symbol.
- A token you receive does not appear until you add it, but it is in your account on the chain either way.
- Real examples of QOR and token sends signed on a board, with their hashes, are in [PROOF.md](../PROOF.md).

Next: [5. Device settings](05-device-settings.md)

# 3. Accounts, networks, receiving and activity

[Guide index](README.md) · previous: [2. Set it up](02-set-up.md) · next: [4. Send QOR and tokens](04-send-qor-and-tokens.md)

## One wallet, many accounts (changing your address)

Your 24 recovery words make **one wallet**, and the wallet has **16 accounts**, each with its own address:

| Lane | Accounts | Address types | Use |
|---|---|---|---|
| **Native** | **Account 1 to Account 8** | `qor1…` | everyday use: send, tokens, multisig, smart accounts, Sign In With QoreChain |
| **EVM** | **EVM 1 to EVM 8** | `qor1…` **and** `0x…` (the same account written two ways) | Cross-VM calls from an EVM account, and anything that expects a `0x` address |

To change your address, open the **account menu** at the top of the website (it shows the current account, for example **Account 1**), and pick another:

1. Click the account menu.
2. Under **Native accounts** pick Account 1 to 8, or under **EVM accounts (0x address too)** pick EVM 1 to 8.
3. The balance, the address and the activity change to that account. The device's own screen shows the account too (**Account 2**, **EVM 1** and so on).

Things to know:

- A **new account is unknown to the chain** until it receives something. Fund it first ([chapter 2](02-set-up.md), step 7).
- **Each account needs its own post-quantum key registration** ([chapter 2](02-set-up.md), step 8) and its own funds for the fee.
- Every account comes from the same 24 words, so one backup covers all of them.
- A transaction can only be sent **from the account you are on**: the device refuses a transaction for another account.
- Sign In With QoreChain uses native accounts.

## Receiving

1. On the home screen click **Receive**.
2. The address is shown in **groups of four characters**, with alternate groups tinted so you can compare it in pieces. Click **Copy address**.
3. On an EVM account the same screen also shows the **0x address** with **Copy 0x address**: it is the same account.
4. **Check the address on the device.** The device's idle screen shows your account and its address; the website's copy must match it. This protects you if the
   website is ever wrong.

   ![The device's idle screen: Account 1, the network, the balance, your address and "Qorebit app connected"](img/1-idle.png)

5. Give the address to the sender. Only send **QOR and QoreChain tokens**, on **the network shown at the top** of the Receive screen: an address works on all
   three networks, but the funds are separate on each.

## The three networks

Choose the network in the **network menu** at the top:

| Network | Chain id | Use | Funds |
|---|---|---|---|
| **Mainnet** | `qorechain-vladi` | **real funds**. An amber **Mainnet. Real funds.** banner shows, and **MAINNET** shows on every device screen | send from another wallet (no faucet) |
| **Testnet** | `qorechain-diana` | test QOR and tokens | **Open the Testnet faucet** (`dashboard.qorechain.io/faucet`; it may ask you to sign in) |
| **Local devnet** | `qorechain-local` | one node on your computer (`make demo` or `make devnet`) | **Get 1,000 test QOR** on the home screen |

Your accounts, PIN and recovery words are the same on all three; balances, tokens and activity are separate. The network is shown on every approval screen
(the **Network** row), so you can always see which chain you are about to sign for.

## The home screen

![The device's idle screen](img/1-idle.png)

The website's **Home** has, from top to bottom:

- the **balance** of the current account on the current network, and its address;
- four quick buttons: **Send**, **Receive**, **Tokens**, **Apps**;
- hints that appear when needed: **Get 1,000 test QOR** / **Open the Testnet faucet** (the address is unknown to the chain) and **Register the post-quantum key**;
- **Chain status**: the latest block, the fee floor in `uqor / gas`, whether this account's post-quantum key is **registered**, and a link to this account in the explorer;
- **Recent activity**, with **See all**.

The tab bar at the bottom has **Home**, **Activity**, **Apps** and **Device** ([chapter 5](05-device-settings.md)).

## Activity

The **Activity** tab lists the transactions of the current account on the current network, newest first:

- an arrow and **Sent** or **Received** (or **Transaction** for other kinds), with the other address ("to" or "from");
- the short **hash** and the **block** number, with **failed** if the chain rejected it;
- the **amount**;
- an **explorer ↗** link that opens the transaction at `explore.qore.network` (testnet and mainnet; the local devnet has no explorer).

If a transaction is missing, wait a few seconds: the list reads the chain, and a new transaction appears when it is in a block.

Next: [4. Send QOR and tokens](04-send-qor-and-tokens.md)

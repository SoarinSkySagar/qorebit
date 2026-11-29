# 6. Apps

[Guide index](README.md) · previous: [5. Device settings](05-device-settings.md) · next: [7. The browser extension and websites](07-extension-and-websites.md)

The **Apps** tab has four features: **Sign in with QoreChain**, **Multisig**, **Smart account** and **Cross-VM calls**. Each opens on its own screen with a **Back** arrow.
Each one ends in the same step you already know: **approve on the device with your PIN** ([chapter 1](01-the-device-and-approving.md)).

For these, the device often shows a **label** and not every detail. The website then shows the details, so **read them on the website first**, then approve on the device when
the label matches what you meant to do.

## Sign in with QoreChain

Log in to a website with your account instead of a password. The standard is called SIWQ (Sign In With QoreChain). The site gives you a **message** that starts
"example.com wants you to sign in with your QoreChain account:" followed by your address, a statement, the chain, a one-time nonce and times.

1. **Apps → Sign in with QoreChain.**
2. **Paste the site's message** into the box, or press **Make a test message** to try it. The card shows the same fields the device will.
3. Click **Sign in with the device**.
4. The device shows **SIGN IN**:

   ![The SIGN IN screen: the site, your account, the network, when it expires and the statement](img/19-sign-in.png)

   Compare the **site**, the **account**, the **network**, the **expiry** and the **statement** with what the site shows. If any is off, press **left**.
5. **Approve on the device with your PIN.**
6. The card checks the result itself (both signatures, the site, the nonce, the chain, the time) and gives you the **signature** as JSON. Click **Copy the signature** and paste it back
   into the site. Nothing is sent from here.

What the device **will not** sign: anything that is not exactly a sign-in message (not a transaction, not a hash, not free text); a sign-in for another account; one that lists *resources* (permissions its
screen cannot show); a statement longer than 75 characters or a site name longer than 44. It shows the whole message or refuses.

A sign-in signature is two signatures (secp256k1 and ML-DSA-87) over a message that begins `qorechain-siwq-v1|`, so it can never be mistaken for a transaction signature.

With the **browser extension** a website can ask for the sign-in directly and you do not paste anything: [chapter 7](07-extension-and-websites.md).

## Multisig (shared accounts)

A **multisig** is an account owned by several people, where moving its funds needs **N of M** of them to agree. It uses the chain's group module: the multisig has an **address of its own** (a long
`qor1…`, 62 characters), and each step is an ordinary transaction that **one member signs on their own device**: create it, **propose** a payment, **vote**, then **run**. The website holds nothing.

On the device each step shows **MULTISIG** and the action's name (create, propose, vote, run), with "Details: see website":

![The MULTISIG screen: the action Vote, "Details: see website", and the size of the message](img/17-multisig.png)

The device does not read the members or the amounts, so **check them on the website first**.

**1. Create it.**
1. **Apps → Multisig.** Open **Create a multisig** (click its title; it is collapsed).
2. **Name (optional)**, then **Other members**: paste the other members' `qor1…` addresses, one per line (you are added for you).
3. **Approvals needed**: for example **1 of 2**. **Voting time (hours)**: how long a proposal stays open (24 by default).
4. Click **Create with the device**, and approve on the device with your PIN.
5. The multisig appears with its **address** ("Multisig address (send funds here)"), the number of approvals needed and its members.

**2. Fund it.** Click **Copy address** and send QOR to it with the normal **Send** ([chapter 4](04-send-qor-and-tokens.md)). Its balance shows on the multisig page.

**3. Propose a payment.** Fill in **Pay to**, **Amount (QOR)** and a **Title**, click **Propose with the device**, and approve. The proposal appears under **Proposals** as **Voting**.

**4. Vote.** Each member opens this page with their own device and clicks **Vote yes**, **No** or **Abstain**, then approves on the device.

**5. Run it.** When enough members have voted yes the proposal says **Passed: ready to run**. Any member clicks **Run it (pays out)** and approves. The chain pays the amount from the multisig.

Tips:
- Everything works on the **testnet** and the **local devnet**.
- To try a whole cycle alone, make a **1 of 2** multisig with your own Account 2 as the other member: you can propose, vote and run with Account 1.
- If the form clears itself while you type, the page refreshed (a balance changed). Fill it in again.
- After you press a button the website says **Broadcasting** until the transaction is in a block. Wait for it to clear before the next step.
- The chain marks a proposal accepted only when it is run or its voting time ends; the page shows the live count meanwhile.

## Smart account (spending rules)

A **smart account** adds rules that the chain enforces: a limit per transaction, a limit per day, which coins may move. The rules govern what **linked keys and relayers** may spend
for this account. They do **not** limit what you send yourself with the device. The device shows **SMART ACCT** (and "Details: see website") for both steps.

**1. Create it.**
1. **Apps → Smart account.**
2. Pick the **Type**: **Session based** (temporary keys with limits), **Multisig** (several keys must agree) or **Social recovery** (guardians can restore access).
3. Click **Create smart account** and approve on the device with your PIN.
4. The smart account gets **its own address**, and it appears in the dropdown at the top of the card. **Create another** makes another one.

**2. Set its rules.** (up to **5** rules)
1. Click **Add rule**. Give it a **Name**, leave **On** ticked.
2. **Per transaction limit (QOR)** and **Daily limit (QOR)**: leave empty for no limit.
3. **Coins allowed**: comma separated, for example `uqor`. Empty means any.
4. Click **Save rules on the chain** and approve on the device with your PIN.

Mainnet has smart accounts switched off. Linking keys and the chain's `execute-cosmos` are not built into this wallet.

## Cross-VM calls

QoreChain runs several virtual machines on one chain. One transaction from your account can call a contract on another one. From an **EVM account** it is **EVM to Native**: the call starts on the EVM
side and runs a native (CosmWasm) contract. The device shows **CROSS-VM**.

1. Switch to an **EVM account** ([chapter 3](03-accounts-networks-receive.md)): **EVM 1** to **EVM 8** in the account menu.
2. The account needs **funds** and its **post-quantum key registered** (chapter 2). Until then the screen says "Register the post-quantum key first."
3. **Apps → Cross-VM calls.** The page shows the lane: "EVM account: EVM → target 0x…".
4. Pick the **Target**: **A native contract (CosmWasm)** or **An EVM contract (Solidity)**.
5. Fill in the **Contract** address, the **Execute message (JSON)** and, if you want, **Funds to attach (QOR)**.
   - To try it safely, press an example: **CW20: let your own account spend 1 unit (harmless)** fills a harmless native call; **ERC-20 approve: let your own account spend 1 unit (harmless)** does the EVM one.
6. Click **Call with the device** and approve with your PIN. The result shows what the chain recorded for the call.

Note: an ERC-20 `transfer` through a cross-VM call reverts, because the EVM caller is not the account that holds the balance. To send a token use the **Tokens** screen ([chapter 4](04-send-qor-and-tokens.md)).

## BLIND: a message the device can't show

The device decodes sends, token sends and staking itself. For a message type it does **not** know, it cannot show you the details. It then shows **BLIND** in amber, with the type name, its size and an id:

![The BLIND screen: "a message the device can't show", with the type MsgPostRollupData, its size and id](img/6-blind.png)

- **Approve a BLIND message only if you trust the site and have checked what it asks for elsewhere.** The device still refuses a message for another account and more than one message in a
  transaction. But it cannot tell you what this message does.
- If you are unsure, press **left**.

Multisig, smart-account and Cross-VM screens (labels with "Details: see website") are not BLIND: they are known types shown by name, and the website shows their details.

Next: [7. The browser extension and websites](07-extension-and-websites.md)

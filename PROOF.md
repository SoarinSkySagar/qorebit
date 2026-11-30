# Proof: transactions on the testnet

The fest checks features against the chain for the `qor1…` addresses listed on the project form, and jurors read this file. **Fill it from the
wallet's Activity screen and the explorer (<https://explore.qore.network>), one row per real transaction. Do not invent or round anything;
leave a row empty until it exists.** Network: `qorechain-diana` (testnet).

## Addresses on the project form

| Role | Account in the wallet | `qor1…` address |
|---|---|---|
| Sends, tokens, key registration | Account 1 | `qor1kzr7j3rg9j749e8x2g6kc2hyracvnhvxyh74pm` |
| Receiver | Account 2 | `qor12je2klx0qu7f3xx7mekcccj3gdnma3fauhkch4` |
| Smart account owner, multisig member, token sender | Account 1 | `qor1kzr7j3rg9j749e8x2g6kc2hyracvnhvxyh74pm` |
| Cross-VM caller (board, EVM lane) | EVM 1 | `qor1ejen6temwzh6m4mnlel34r6ulzpsddwqfv2fum` (`0xccb33d2f3b70afadd773fe7f1a8f5cf88306b5c0`) |
| Multisig second member | Account 2 | `qor12je2klx0qu7f3xx7mekcccj3gdnma3fauhkch4` |
| Funds Account 1 through QoreX | linked QoreX account (linked on the project page, so not in the list of testnet addresses) | `qor16qg03qnndz6zzgz02ezda5agyrjwcyh4m3eh77` |

## Transactions

| What | Signed by | Hash | Height |
|---|---|---|---|
| Register the post-quantum key (`MsgRegisterPQCKeyV2`, classical-only with the proof of possession) | Account 1 (Qorebit board) | [`AA825C37…5101A5`](https://explore.qore.network/tx/AA825C370AC815864C84843EEB3251E6DE6B26C19F033772984B3AF95C5101A5) | 10936613 |
| Send 10 QOR (hybrid secp256k1 + ML-DSA-87; the transaction carries `/qorechain.pqc.v1.PQCHybridSignature`) | Account 1 (Qorebit board) | [`ECF133DD…D1743`](https://explore.qore.network/tx/ECF133DD57D540CCDBB5DE58E74A10360ED35BAAE5F1BD35587CB9F7A95D1743) | 10936674 |
| Send 100 QOR to Account 1, sent through QoreX (hybrid; carries `PQCHybridSignature`) | QoreX account | [`17D7E853…DAC62`](https://explore.qore.network/tx/17D7E853085837B7AC4C201EFDAA68DFDF8DAB160CC5BDA0CEFB3881E0DDAC62) | 10936589 |
| Send 1 QOR from the QoreX account to itself, sent through QoreX (hybrid; carries `PQCHybridSignature`) | QoreX account | [`6E388064…412CE`](https://explore.qore.network/tx/6E388064FFC306A00D910F246A6FB9D3FEAB9D17111EF6D8F96CBE4D176412CE) | 11039779 |

Read from the testnet REST (`api-testnet.qore.host`, `/cosmos/tx/v1beta1/txs/<hash>`) on 30 Nov 2026: all four have code 0. The chain records the signer, not the
wallet brand, so that the 100 QOR send went through QoreX is shown in the demo video (the QoreX approval, then the explorer), not by the transaction itself.
The token, multisig, smart-account and Cross-VM transactions are in the sections below.

## Every other feature, signed on the board

All signed by the Qorebit board (Account 1 `qor1kzr7j3rg9j749e8x2g6kc2hyracvnhvxyh74pm`, EVM 1 `qor1ejen6temwzh6m4mnlel34r6ulzpsddwqfv2fum`, which is the same account as `0xccb33d2f3b70afadd773fe7f1a8f5cf88306b5c0`), on 30 Nov 2026. Each is code 0 on the testnet and carries `PQCHybridSignature`, except the key registration, which is classical-only by design.

| What | Signed by | Hash | Height |
|---|---|---|---|
| Create a smart account (`MsgCreateAbstractAccount`) | Account 1 (board) | [`1503DEA0…57B6380`](https://explore.qore.network/tx/1503DEA0C19DF2B246004E037A176D0B0E404746B5BA54571872E09E057B6380) | 10987956 |
| Set spending rules (`MsgUpdateSpendingRules`: 0.01 QOR per transaction, 0.05 QOR per day, `uqor` only) | Account 1 (board) | [`859E430C…A75708`](https://explore.qore.network/tx/859E430CC6AD3FCD00E32836074011B9C954A3014CBE36A7512CC30259A75708) | 10987988 |
| Multisig: create a 1 of 2 group with Account 2 (`MsgCreateGroupWithPolicy`) | Account 1 (board) | [`B70A739A…3121CD`](https://explore.qore.network/tx/B70A739A2D2CD3A546375E1AC631403043BDD4C42F79287AA20F63D3023121CD) | 10988030 |
| Multisig: fund the group account (0.05 QOR) | Account 1 (board) | [`ED1D5DAE…84ACF8`](https://explore.qore.network/tx/ED1D5DAE41EB9F0CC48E54CD68461B9F939E8D427FC2B0A5D6F6A9213D84ACF8) | 10988096 |
| Multisig: propose a payment of 0.01 QOR (`MsgSubmitProposal`) | Account 1 (board) | [`3A05C657…1768E`](https://explore.qore.network/tx/3A05C6570E5A39A45DC7A890804816644FC4821D09926ED6691792041EE1768E) | 10988117 |
| Multisig: vote yes on proposal 34 (`MsgVote`) | Account 1 (board) | [`C9AAC5F9…92FFC8`](https://explore.qore.network/tx/C9AAC5F973B78FECA6407B8CFDF05D3BC61F5631961AFCBA664605763192FFC8) | 10988142 |
| Multisig: run the proposal (`MsgExec`) | Account 1 (board) | [`9F3401BE…1A4A0E6`](https://explore.qore.network/tx/9F3401BE541F818B85B4C7953E251DE878648D0533335ED1142B5816E1A4A0E6) | 10988173 |
| Fund the EVM-lane account (5 QOR) | Account 1 (board) | [`9772A083…90036`](https://explore.qore.network/tx/9772A083722A1766CA37BEDE65EB14E515BCAB86513739307941F67A41A90036) | 10988199 |
| Register the post-quantum key of the EVM-lane account (classical-only with the proof of possession) | EVM 1 (board) | [`98DAE820…52967`](https://explore.qore.network/tx/98DAE82042AB74CDB36C562F04AC6DFAAB3CD6D2B890E91C39D67C2799B52967) | 10988238 |
| Cross-VM call, EVM to Native (`MsgCrossVMCall`, CW20 `increase_allowance` of 1 unit) | EVM 1 (board) | [`D627FD7A…93D45`](https://explore.qore.network/tx/D627FD7A9A7863637CF73706BF407D412D262823144D1354F943E806CA193D45) | 10988266 |
| Token send: 100 fUSD to Account 2 (`MsgSend`) | Account 1 (board) | [`2B2F0BF1…0A9D4A`](https://explore.qore.network/tx/2B2F0BF145C099786AC4765CDE9D5CAF2C0B8E0F0F7A4FAD08831024240A9D4A) | 10988351 |
| Token send: 0.1 fETH to Account 2 | Account 1 (board) | [`3021EF10…1780BD`](https://explore.qore.network/tx/3021EF10445F0A51FA36BCC6E242DB33DA46FBE42E191BEA2AC06148A21780BD) | 10988382 |
| Token send: 0.005 fBTC to Account 2 | Account 1 (board) | [`5738420E…C751B`](https://explore.qore.network/tx/5738420ED8DFE2EF46C3DF3F4C0C943BA67C2CD786CE5102275A91DA428C751B) | 10988425 |

The three tokens came from the testnet faucet (1000 fUSD, 0.5 fETH, 0.02 fBTC, 100 QOR).

## Earlier runs: signed by the firmware in the emulator (not on the board)

These were made earlier on the testnet with the same firmware running in the emulator (`make web-emu`, a software stand-in for the board, with the
same signing code, policy and both signatures; the approval was the emulator's buttons). Account 1 here is `qor1n88lzddw7w7nym6rfej3fcf7y802vc0we2vcj5` and the
EVM-lane account is `qor19gjupdf2z6x4fxk233jvj6g8htuwgkmsqp94pw`. Each below carries `PQCHybridSignature`. The board versions are still to be made.

| What | Signed by | Hash | Height |
|---|---|---|---|
| Register the post-quantum key | Account 1 (emulator) | [`0834124F…78865`](https://explore.qore.network/tx/0834124F04B132502BBFCD29FAF2F90D0CA31DE6D20B661F1CAB7BE1D4278865) | 10859539 |
| Token send, `erc20:0x97143B771D34ddb9130b807b135Ae675A5a963CA` (a plain `MsgSend`) | Account 1 (emulator) | [`9DB2A723…87BA5`](https://explore.qore.network/tx/9DB2A7239AA70B6E1C859109F2DEFB0A0191FD1B3E30EE773641628C57587BA5) | 10859590 |
| Multisig: create a group and policy (`MsgCreateGroupWithPolicy`) | Account 1 (emulator) | [`E125531C…EE7A`](https://explore.qore.network/tx/E125531C133572CD540D9838ED3E0766532DA5BB562BD5A6D55190F85690EE7A) | 10859762 |
| Multisig: submit a proposal (`MsgSubmitProposal`) | Account 1 (emulator) | [`6F578A40…F5E8D`](https://explore.qore.network/tx/6F578A40F1EE88A5BFAC401879AF931ACA6FD95AB03EBBD796AAC4E87BDF5E8D) | 10859817 |
| Multisig: vote yes on proposal 32 (`MsgVote`) | Account 1 (emulator) | [`663B3D88…E9EF6`](https://explore.qore.network/tx/663B3D8895F37EAA807259E19DAEEAEB32C897BC7BBDCE1B201B476D6D5E9EF6) | 10859828 |
| Cross-VM call (`MsgCrossVMCall`) | EVM-lane account (emulator) | [`ED3779AA…EC962`](https://explore.qore.network/tx/ED3779AA45393C863405221238F96AD343EB80EBC8B16BA942FE60CCFFECC962) | 10859678 |
| Create a smart account (`MsgCreateAbstractAccount`) | Account 1 (emulator) | [`81BE9D4B…ABA2E4`](https://explore.qore.network/tx/81BE9D4B909139132C06C7B4FB6B6950DABD8EBB9CE896886A2884756AABA2E4) | 10859889 |
| Set spending rules (`MsgUpdateSpendingRules`, smart account `qor1a64lj8q6kjjtpa796wv0h83pxhcl0t7uv825gc`) | Account 1 (emulator) | [`B2462634…C4F82`](https://explore.qore.network/tx/B24626347880C16973BC1981FD8997AB24E35D0CDDFA175F46909A26483C4F82) | 10859911 |

Not found on chain from the earlier runs: the second multisig vote and the proposal run.

## Off-chain

| What | Where to see it |
|---|---|
| Sign In With QoreChain | `crates/qorebit-signer/src/siwq.rs`, `tests/siwq.rs`; `make test-emu` verifies with `verifySiwq`; `extension/demo/` |
| Byte-for-byte match with QoreSign | `make test-rust`, `crates/qorebit-signer/tests/vectors.json` (`make vectors`) |
| The chain verifies the firmware's signatures | `make devnet && make test-emu` (58 checks) |

# 9. Threat model

[Guide index](README.md) · previous: [8. Troubleshooting](08-troubleshooting.md)

What Qorebit defends against, what it does not, and how far each claim is tested. Qorebit is a research prototype and has **not been audited**: read this
chapter as the author's own analysis, not as an assurance.

## What is being protected

1. **The keys.** The 24-word seed, and from it the secp256k1 keys and the ML-DSA-87 (post-quantum) keys of every account. They are made on the device from the chip's
   random number generator and are never sent to the computer.
2. **Your consent.** A transaction is signed only after you press the right button on a screen that shows what is being signed, and then type the PIN.

## Assumptions

- You compare what the device shows with what you meant to do. The device cannot know your intent.
- You wrote the 24 words on paper and keep them offline ([chapter 2](02-set-up.md)).
- For real protection you use the **panel build**, where the screen and the two buttons are on the board. The **virtual display** build draws the screen on the computer.
  It is a development stand-in, and the device itself warns about it when it shows secrets.

## Threats, what stops them, and what remains

| Threat | What stops it | What is left |
|---|---|---|
| **A website or app asks the device to sign something other than what it shows** | The device decodes the transaction itself and shows that. It refuses more than one message per transaction, a message from another account, unknown body fields, a classical-only signature (except the one key registration QoreChain allows that way), and anything that is not exactly a sign-in message. There is no command that signs a bare digest | A message type the device cannot decode is shown as **BLIND**: you approve it knowing only its type, size and id. Multisig, smart-account and Cross-VM screens show a label, and the details are on the website ([chapter 6](06-apps.md)) |
| **Malware on the computer** | It cannot press the buttons and cannot read the keys, which never leave the device. Every signature needs a button press and the PIN on the device | It can send requests and show you a misleading website. On the virtual display build the same malware draws the screen and the buttons too, so it could fake both: use the panel build |
| **Another web page or extension using the bridge** | The bridge accepts localhost origins and only the Qorebit extension, by its fixed id (Firefox: an origin you allow explicitly) | A local program that is not a browser can still talk to the bridge, with the limits of the first two rows |
| **A stolen device, nothing else** | The signing PIN is eight presses. **Five wrong PINs in a row lock signing**, counted in a **one-way counter** on the chip, so reflashing cannot roll the count back. Unlocking needs the 24 words | Eight presses is only 256 PINs. Five tries is about a 2% chance of a lucky guess (5 of 256). A longer PIN, or the planned fingerprint reader ([README, Future upgrades](../README.md#future-upgrades)), would help |
| **A stolen device and the ability to reflash it** | The seed is wrapped by a chip key, and the PIN attempt counter is one-way | **Today's images are developer-signed, and the chip is in developer mode: firmware signed with the public developer key can run and read what the app stores, including the wrapped seed.** The Device tab says so ("Developer-signed firmware: a reflash could read the seed"). Locking the boot chain (`make harden`) is irreversible and has not been done on this board. This is the weakest point |
| **Physical tampering (probing, bridging, cutting)** | The chip has glitch sensors, and the Device tab shows the alarms it recorded | No tamper-detection circuit of our own yet. The planned random-signal wire loop ([README, Future upgrades](../README.md#future-upgrades)) is not built |
| **A quantum attacker who breaks secp256k1** | QoreChain requires **both** signatures on every transaction, so the classical key alone cannot spend. The device always makes the ML-DSA-87 signature first and the classical one second, and checks both before release | **Before an account's post-quantum key is registered, it is exposed to the classical key alone**: the registration is the one transaction QoreChain accepts with only the classical signature. Register right after funding ([chapter 2](02-set-up.md), step 8) |
| **A wrong or faulty signature** | The signer is tested byte for byte against QoreChain's own `@qorechain/qoresign` (keys, addresses, both signatures, the whole transaction). ML-DSA-87 signs deterministically. Every signature is verified with its public key before it leaves the device, which also catches some fault injection. A real QoreChain node verified the firmware's signatures in `make test-emu` (58 checks) | The ML-DSA-87 code is the third-party `fips204` crate. We did not audit it |
| **Side channels (timing, power, electromagnetic)** | Nothing specific | **Not assessed.** We make no claim |
| **Someone watching you** | The PIN is typed with two buttons, the words are shown on the device's own screen (panel build) | Anyone who sees the screen or the buttons sees the PIN and the words. Cover them |
| **The recovery words are found** | A **passphrase** opens a separate wallet from the same words ([chapter 5](05-device-settings.md)) | Without a passphrase, the words are the wallet |
| **A tampered firmware or build** | The firmware is open source and rebuildable. `make audit` compares the chip's boot code hashes with the ones Baochip publishes (read-only) | We have not inspected the silicon, and the check covers the boot code, not your application image |
| **The extension's password lock** | It keeps casual users out of the wallet's pages in your browser | It is **not** a security boundary for the keys: those are on the device, behind the PIN |

## What has been tested

- **Unit tests** (`make test`): the signer against QoreChain's library, the firmware's screens and PIN flows, the website's amount and message code.
- **End to end** (`make test-emu`): the firmware in the emulator signs and a real local QoreChain node verifies and executes, with the transactions the device must refuse.
- **On a board:** the testnet transactions in [PROOF.md](../PROOF.md), signed on a Dabao.
- **The demo site's sign-in check:** `extension/demo` verifies the sign-in signature it gets back (both signatures, against the key registered on chain) with `@qorechain/qoresign`. Its tests use real signatures, and refuse
  a wrong nonce, a wrong site, a changed signature and an unregistered key (`npm test` in that folder).

## What has **not** been done

- An independent security audit.
- Hardware attack testing: fault injection equipment, side-channel measurements, probing.
- Locking the boot chain on the board.
- A review of the chip's silicon.

## Planned

The README's [Future upgrades](../README.md#future-upgrades) lists the next steps that bear on this chapter: a fingerprint reader instead of the PIN, and a tamper-detection wire, a random signal sent down a wire and checked at the other end,
so that physical tampering stops the wallet.

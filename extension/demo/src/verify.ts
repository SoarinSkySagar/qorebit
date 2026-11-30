import { parseSiwqMessage } from "@qorechain/qoresign";
import { verifySiwqWithChain } from "@qorechain/qoresign/network";

// Public REST endpoints that answer browsers (they send Access-Control-Allow-Origin: *). A local devnet is not listed: this page cannot reach it.
export const REST: Record<string, string> = {
  "qorechain-diana": "https://api-testnet.qore.host",
  "qorechain-vladi": "https://api.qore.host",
};

export interface Verification {
  verified: boolean;
  checked?: string;
  address?: string;
  possessionProven?: boolean;
  error?: string;
}

/**
 * What a real site does on its server after "Sign in with QoreChain": check the signature the wallet returned.
 * `verifySiwqWithChain` (from @qorechain/qoresign) checks BOTH signatures, the classical secp256k1 one (ADR-36) and the post-quantum ML-DSA-87 one,
 * against the ML-DSA-87 key the account has registered on chain, and checks the domain, the nonce, the chain and the expiry.
 * This page only shows the answer; the server's nonce is the one it put in the message.
 */
export async function verifySignIn(args: {
  message: string;
  signature: any;
  address: string;
  domain: string;
  nonce: string;
  chainId: string;
  rest?: string;
  fetch?: typeof fetch;
  /** Check as of this time (the example was signed a while ago and sign-ins expire after ten minutes). Default: now. */
  now?: Date;
}): Promise<Verification> {
  const rest = args.rest ?? REST[args.chainId];
  if (!rest) return { verified: false, error: `not checked: no public REST endpoint for ${args.chainId} in this page` };
  try {
    const v = await verifySiwqWithChain({
      message: args.message,
      signature: args.signature,
      address: args.address,
      domain: args.domain,
      nonce: args.nonce,
      chainId: args.chainId,
      rest,
      ...(args.fetch ? { fetch: args.fetch } : {}),
      ...(args.now ? { now: args.now } : {}),
    });
    return {
      verified: true,
      checked: "secp256k1 (ADR-36) and ML-DSA-87 against the key registered on chain; domain, nonce, chain and expiry",
      address: v.address,
      possessionProven: v.possessionProven,
    };
  } catch (e: any) {
    return { verified: false, error: e?.message ?? String(e) };
  }
}

/**
 * The "Verify a sign-in" box: a message and a signature pasted by hand. The site and nonce are read from the message itself, so this shows that the signatures are valid
 * for that message and that the account's registered key made them; a real site compares the site and the nonce with the ones it issued.
 */
export async function checkPasted(message: string, signatureJson: string, now?: Date, opts: { rest?: string; fetch?: typeof fetch } = {}): Promise<Verification> {
  let signature: unknown;
  try {
    signature = JSON.parse(signatureJson);
  } catch {
    return { verified: false, error: "the signature is not valid JSON" };
  }
  let f: ReturnType<typeof parseSiwqMessage>;
  try {
    f = parseSiwqMessage(message);
  } catch (e: any) {
    return { verified: false, error: `not a Sign In With QoreChain message: ${e?.message ?? e}` };
  }
  return verifySignIn({ message, signature, address: f.address, domain: f.domain, nonce: f.nonce, chainId: f.chainId, ...(now ? { now } : {}), ...opts });
}

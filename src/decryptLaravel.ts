import * as crypto from "crypto";
import { unserialize } from "php-serialize";
import { assertKey } from "./key.js";
import type { EncryptedPayload } from "./types.js";

const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;
const MAC_HEX = /^[0-9a-f]{64}$/;

/** Verify and decrypt a payload. Returns the raw plaintext bytes, or null. */
function open(key: Buffer | Uint8Array, blob: string): Buffer | null {
  assertKey(key);
  if (typeof blob !== "string" || !BASE64.test(blob)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(blob, "base64").toString("utf8"),
    ) as Partial<EncryptedPayload> | null;

    const iv = payload?.iv;
    const value = payload?.value;
    const mac = payload?.mac;
    if (typeof iv !== "string" || typeof value !== "string") return null;
    if (typeof mac !== "string" || !MAC_HEX.test(mac)) return null;
    // A tag belongs to AEAD ciphers only; Laravel rejects it for CBC.
    if (payload?.tag) return null;

    // Laravel signs the base64 *strings*, not the decoded bytes.
    const expected = crypto.createHmac("sha256", key).update(iv + value, "utf8").digest();
    if (!crypto.timingSafeEqual(expected, Buffer.from(mac, "hex"))) return null;

    const decipher = crypto.createDecipheriv("aes-256-cbc", key, Buffer.from(iv, "base64"));
    return Buffer.concat([decipher.update(Buffer.from(value, "base64")), decipher.final()]);
  } catch {
    return null;
  }
}

/**
 * Decrypt a `Crypt::encryptString()` payload, like `Crypt::decryptString()`.
 *
 * The MAC is checked in constant time before anything is decrypted, and the
 * plaintext is returned exactly as it was encrypted.
 *
 * @param key - 32-byte key, see {@link parseAppKey}
 * @param blob - the base64 payload produced by Laravel
 * @returns the plaintext, or `null` if the payload is malformed, tampered with
 *          or was encrypted with another key
 * @throws if the key is not 32 bytes
 *
 * @example
 * ```typescript
 * import { decryptLaravel, parseAppKey } from "cryptbridge";
 *
 * const plain = decryptLaravel(parseAppKey(process.env.APP_KEY), blob);
 * ```
 */
export function decryptLaravel(key: Buffer | Uint8Array, blob: string): string | null {
  return open(key, blob)?.toString("utf8") ?? null;
}

/**
 * Decrypt a `Crypt::encrypt()` / `encrypt()` payload, like `Crypt::decrypt()`:
 * the plaintext is PHP-serialized and gets unserialized here.
 *
 * The result is wrapped so that a stored `null` or `false` can be told apart
 * from a failed decryption.
 *
 * @returns `{ value }`, or `null` if decryption or unserialization fails
 * @throws if the key is not 32 bytes
 */
export function decryptLaravelSerialized(
  key: Buffer | Uint8Array,
  blob: string,
): { value: unknown } | null {
  const plain = open(key, blob);
  if (plain === null) return null;

  try {
    return { value: unserialize(plain.toString("utf8")) as unknown };
  } catch {
    return null;
  }
}

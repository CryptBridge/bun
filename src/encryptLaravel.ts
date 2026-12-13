import * as crypto from "crypto";
import { assertKey } from "./key.js";
import type { EncryptedPayload } from "./types.js";

/**
 * Encrypt a UTF-8 string so that Laravel's `Crypt::decryptString()` can read it.
 *
 * AES-256-CBC, HMAC-SHA256 over base64(iv) + base64(ciphertext), wrapped in
 * JSON and base64-encoded.
 *
 * @param key - 32-byte key, see {@link parseAppKey}
 * @param plaintext - the string to encrypt
 * @returns a base64 payload in the `Crypt::encryptString()` format
 * @throws if the key is not 32 bytes
 *
 * @example
 * ```typescript
 * import { encryptLaravel, parseAppKey } from "cryptbridge";
 *
 * const blob = encryptLaravel(parseAppKey(process.env.APP_KEY), "Secret message");
 * ```
 */
export function encryptLaravel(key: Buffer | Uint8Array, plaintext: string): string {
  assertKey(key);

  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
  const ivStr = iv.toString("base64");
  const valStr = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]).toString("base64");

  const payload: EncryptedPayload = {
    iv: ivStr,
    value: valStr,
    mac: crypto.createHmac("sha256", key).update(ivStr + valStr, "utf8").digest("hex"),
    tag: "", // unused by CBC, but Laravel always includes it
  };

  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64");
}

/**
 * Turn a Laravel `APP_KEY` into the 32 raw bytes used for AES-256-CBC.
 *
 * Accepts the value exactly as it appears in `.env`, with or without the
 * `base64:` prefix.
 *
 * @param appKey - e.g. `process.env.APP_KEY`
 * @throws if the key is missing or does not decode to 32 bytes
 */
export function parseAppKey(appKey: string | undefined): Buffer {
  if (!appKey) {
    throw new Error("APP_KEY is missing");
  }

  const key = Buffer.from(appKey.trim().replace(/^base64:/, ""), "base64");
  assertKey(key);
  return key;
}

export function assertKey(key: Buffer | Uint8Array): void {
  if (key.length !== 32) {
    throw new Error("Laravel encryption key must be exactly 32 bytes (256 bits)");
  }
}

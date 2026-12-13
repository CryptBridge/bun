import { describe, expect, it } from "bun:test";
import { decryptLaravel, decryptLaravelSerialized, parseAppKey } from "../src/index.js";
import vectors from "./laravel_vectors.json" with { type: "json" };

/**
 * Decrypts payloads produced by Laravel's `illuminate/encryption`. No PHP needed.
 * Regenerate the file with `php php-interop/test-vectors.php`.
 */
const key = parseAppKey(vectors.info.key_base64);

describe("Laravel encryptString() → Bun", () => {
  it.each(vectors.strings)("$name", ({ plaintext, encrypted }) => {
    expect(decryptLaravel(key, encrypted)).toBe(plaintext);
  });
});

describe("Laravel encrypt() → Bun", () => {
  it.each(vectors.serialized)("$name", ({ value, encrypted }) => {
    expect(decryptLaravelSerialized(key, encrypted)).toEqual({ value });
  });
});

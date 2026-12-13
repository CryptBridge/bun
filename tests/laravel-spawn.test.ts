import { describe, expect, test } from "bun:test";
import { spawnSync } from "child_process";
import * as crypto from "crypto";
import { existsSync } from "fs";
import { fileURLToPath } from "url";
import { decryptLaravel, decryptLaravelSerialized, encryptLaravel } from "../src/index.js";

/**
 * Live round trips through Laravel's Encrypter. Needs PHP and
 * `composer install --working-dir=php-interop`; skipped otherwise, unless
 * REQUIRE_PHP is set (as in CI), in which case a missing setup is a failure.
 */
const phpDir = fileURLToPath(new URL("../php-interop/", import.meta.url));
const php = Bun.which("php");
const ready = php !== null && existsSync(`${phpDir}vendor/autoload.php`);

test.if(Boolean(process.env.REQUIRE_PHP))("PHP interop is set up", () => {
  expect(ready).toBe(true);
});

function run(script: string, ...args: string[]): string {
  const res = spawnSync(php!, [`${phpDir}${script}`, ...args], { encoding: "utf8" });
  if (res.status !== 0) throw new Error(res.stderr || res.stdout || "PHP error");
  return res.stdout;
}

describe.skipIf(!ready)("Laravel PHP interoperability", () => {
  const key = crypto.randomBytes(32);
  const keyB64 = key.toString("base64");

  test.each([
    ["text", "hello from Bun ↔ PHP"],
    ["empty", ""],
    ["unicode", "¡Hola! こんにちは 😊 مرحبا"],
    ["PHP-looking text", "i:5;"],
    ["multi-line", "  padded\n\ttext  \n"],
  ])("%s, both directions", (_, plain) => {
    expect(run("decrypt.php", keyB64, encryptLaravel(key, plain))).toBe(plain);
    expect(decryptLaravel(key, run("encrypt.php", keyB64, plain))).toBe(plain);
  });

  test("encrypt() payloads are unserialized", () => {
    const value = { id: 7, tags: ["a", "b"], active: false, note: null };
    const blob = run("encrypt.php", keyB64, JSON.stringify(value), "--serialize");
    expect(decryptLaravelSerialized(key, blob)).toEqual({ value });
  });
});

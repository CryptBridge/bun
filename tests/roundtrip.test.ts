import { describe, expect, it } from "bun:test";
import * as crypto from "crypto";
import { decryptLaravel, decryptLaravelSerialized, encryptLaravel, parseAppKey } from "../src/index.js";

const key = crypto.randomBytes(32);

const open = (blob: string) => JSON.parse(Buffer.from(blob, "base64").toString("utf8"));
const seal = (payload: unknown) => Buffer.from(JSON.stringify(payload)).toString("base64");

describe("round trip", () => {
  it.each([
    ["text", "Hello, Laravel-Bun encryption!"],
    ["empty", ""],
    ["unicode", "¡Hola! こんにちは 😊 مرحبا"],
    ["NUL bytes", "a\0b"],
    ["1 MiB", "x".repeat(1 << 20)],
  ])("%s", (_, plain) => {
    expect(decryptLaravel(key, encryptLaravel(key, plain))).toBe(plain);
  });

  // Regression: 1.0.0 unserialized these and returned something else.
  it.each(["i:5;", "i:5;junk", "b:0;", "b:1;", "N;", "d:1.50;", 's:3:"abc";', 'a:1:{i:0;s:1:"x";}'])(
    "returns PHP-looking text %s unchanged",
    (plain) => {
      expect(decryptLaravel(key, encryptLaravel(key, plain))).toBe(plain);
    },
  );

  it("uses a fresh IV every time", () => {
    expect(open(encryptLaravel(key, "same")).iv).not.toBe(open(encryptLaravel(key, "same")).iv);
  });
});

describe("rejects bad payloads", () => {
  const good = open(encryptLaravel(key, "This data should be protected"));
  const flip = (s: string) => (s[0] === "A" ? "B" : "A") + s.slice(1);

  it.each([
    ["empty string", ""],
    ["not base64", "invalid-data"],
    ["junk before the base64", "!!" + seal(good)],
    ["not JSON", Buffer.from("nope").toString("base64")],
    ["JSON null", seal(null)],
    ["tampered iv", seal({ ...good, iv: flip(good.iv) })],
    ["tampered value", seal({ ...good, value: flip(good.value) })],
    ["tampered mac", seal({ ...good, mac: (good.mac[0] === "0" ? "1" : "0") + good.mac.slice(1) })],
    ["junk after the mac", seal({ ...good, mac: good.mac + "zz" })],
    ["upper-case mac", seal({ ...good, mac: good.mac.toUpperCase() })],
    ["missing mac", seal({ ...good, mac: undefined })],
    ["numeric iv", seal({ ...good, iv: 1 })],
    ["unexpected tag", seal({ ...good, tag: "AAAA" })],
  ])("%s", (_, blob) => {
    expect(decryptLaravel(key, blob)).toBeNull();
    expect(decryptLaravelSerialized(key, blob)).toBeNull();
  });

  it("payload from another key", () => {
    expect(decryptLaravel(crypto.randomBytes(32), seal(good))).toBeNull();
  });
});

describe("keys", () => {
  const b64 = key.toString("base64");

  it("parses APP_KEY with or without the prefix", () => {
    expect(parseAppKey(`base64:${b64}`)).toEqual(key);
    expect(parseAppKey(` ${b64}\n`)).toEqual(key);
  });

  it("refuses a missing or wrong-sized key", () => {
    const short = crypto.randomBytes(16);
    expect(() => parseAppKey(undefined)).toThrow("missing");
    expect(() => parseAppKey(short.toString("base64"))).toThrow("32 bytes");
    expect(() => encryptLaravel(short, "x")).toThrow("32 bytes");
    expect(() => decryptLaravel(short, "")).toThrow("32 bytes");
  });
});

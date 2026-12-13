/**
 * Run with: bun examples/basic-usage.ts
 *
 * Set APP_KEY to your Laravel key to exchange payloads with a real app;
 * without it a throwaway key is generated.
 */
import * as crypto from "crypto";
import { decryptLaravel, encryptLaravel, parseAppKey } from "../src/index.js";

const appKey = process.env.APP_KEY ?? `base64:${crypto.randomBytes(32).toString("base64")}`;
const key = parseAppKey(appKey);

const message = "Hello from Bun! Laravel can decrypt this.";
const blob = encryptLaravel(key, message);

console.log("Encrypted:", blob);
console.log("Decrypted:", decryptLaravel(key, blob));
console.log("Wrong key:", decryptLaravel(crypto.randomBytes(32), blob)); // null

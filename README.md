<div align="center">
  <img src="https://raw.githubusercontent.com/cryptbridge/bun/main/assets/cryptbridge_logo.jpg" alt="CryptBridge Logo" width="200"/>
</div>

# CryptBridge

[![npm](https://img.shields.io/npm/v/cryptbridge)](https://www.npmjs.com/package/cryptbridge)
[![Test](https://github.com/CryptBridge/bun/actions/workflows/test.yml/badge.svg)](https://github.com/CryptBridge/bun/actions/workflows/test.yml)
[![bundle size](https://img.shields.io/bundlephobia/minzip/cryptbridge)](https://bundlephobia.com/package/cryptbridge)
[![license](https://img.shields.io/npm/l/cryptbridge)](LICENSE)

**Two-way encryption interoperability between Laravel and Node/Bun.**

When your Laravel backend shares a database with Node workers, Bun edge functions or TypeScript microservices, encrypted data breaks the loop: your JS services can't read Laravel's encrypted columns, and can't write encrypted values Laravel will accept.

CryptBridge gives Node and Bun full read and write access to Laravel's encrypted payloads, using your existing `APP_KEY`. No PHP callbacks, no disabled encryption.

### Highlights

- **Two-way:** decrypt Laravel data in JS, and encrypt data in JS that Laravel decrypts with `Crypt::decryptString()` or an `encrypted` cast.
- **Polyglot stacks:** read and write `encrypted` model casts from Node or Bun workers, edge functions and WebSocket servers.
- **Strict parity:** tested in CI against Laravel's own `illuminate/encryption`, in both directions. If Laravel rejects a tampered payload, CryptBridge rejects it too.
- **Small:** built on Node's `crypto`, with a single dependency (`php-serialize`, for `Crypt::encrypt()` payloads).
- **Typed:** written in TypeScript, ships its own types.

```php
// Laravel: an `encrypted` cast
$user->ssn = '123-45-6789';
$user->save();
```

```ts
// Node or Bun: the same column, both ways
import { decryptLaravel, encryptLaravel, parseAppKey } from "cryptbridge";

const key = parseAppKey(process.env.APP_KEY);

// 🔓 read what Laravel wrote
const ssn = decryptLaravel(key, row.ssn); // "123-45-6789"

// 🔒 write a value Laravel reads back with $user->ssn
await db.update(users).set({ ssn: encryptLaravel(key, "987-65-4321") });
```

## Installation

```bash
npm install cryptbridge     # or: bun add cryptbridge
```

The package is ESM only and needs Node ≥ 18 or Bun ≥ 1.0.

## Quick usage

```ts
import { decryptLaravel, encryptLaravel, parseAppKey } from "cryptbridge";

// The APP_KEY from your Laravel .env, "base64:" prefix and all
const key = parseAppKey(process.env.APP_KEY);

// Node/Bun ➜ Laravel: Crypt::decryptString($blob)
const blob = encryptLaravel(key, "Hello from Node!");

// Laravel ➜ Node/Bun: $blob = Crypt::encryptString('...')
const plain = decryptLaravel(key, blob);
```

## `encryptString()` or `encrypt()`?

Laravel has two formats that look identical from outside. Use the matching function:

| Written in PHP with | Read in Node or Bun with |
|---|---|
| `Crypt::encryptString($s)` | `decryptLaravel(key, blob)` |
| `Crypt::encrypt($value)`, `encrypt($value)` | `decryptLaravelSerialized(key, blob)` |

`encryptLaravel` writes the `encryptString()` format. Eloquent `encrypted` casts use it too (`encrypted:array` and `encrypted:object` hold JSON, so `JSON.parse` the result).

```ts
const result = decryptLaravelSerialized(key, blob);
if (result) console.log(result.value); // string, number, boolean, null, array or object
```

## API

### `parseAppKey(appKey: string | undefined): Buffer`

Decodes `APP_KEY`, with or without `base64:`. Throws if it is missing or not 32 bytes.

### `encryptLaravel(key: Buffer, plaintext: string): string`

Returns a `Crypt::encryptString()` payload. A fresh random IV is used each time.

### `decryptLaravel(key: Buffer, blob: string): string | null`

Returns the plaintext exactly as encrypted, or `null` if the payload is malformed, tampered with or encrypted with another key.

### `decryptLaravelSerialized(key: Buffer, blob: string): { value: unknown } | null`

Like `decryptLaravel`, then PHP-unserializes. The wrapper keeps a stored `null` distinct from failure.

All four throw on a key of the wrong size; a bad payload never throws.

## Security

* AES-256-CBC with HMAC-SHA256 over `base64(iv) + base64(ciphertext)`, as Laravel does it.
* The MAC is compared in constant time and checked before decryption.
* Keep `APP_KEY` on the server. Do not ship it to a browser.

## Limits

* AES-256-CBC only: no AES-128-CBC and no GCM.
* One key per call: to read data written with `APP_PREVIOUS_KEYS`, try each key in turn.

## Development

```bash
bun install
composer install --working-dir=php-interop   # for the live PHP tests
bun test                                     # PHP tests are skipped without PHP
bun run typecheck
php php-interop/test-vectors.php             # regenerate tests/laravel_vectors.json
```

## License

MIT, see `LICENSE`.

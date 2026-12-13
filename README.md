<div align="center">
  <img src="https://raw.githubusercontent.com/cryptbridge/bun/main/assets/cryptbridge_logo.jpg" alt="CryptBridge Logo" width="200"/>
</div>

# CryptBridge

**The AES-256-CBC bridge for Laravel ⇄ Bun**

Read and write, from Bun or Node, the same encrypted strings as Laravel's `Crypt` facade, with no change to your PHP code.

## Installation

```bash
bun add cryptbridge     # or: npm install cryptbridge
```

The package is ESM only and needs Bun ≥ 1.0 or Node ≥ 18.

## Quick usage

```ts
import { decryptLaravel, encryptLaravel, parseAppKey } from "cryptbridge";

// The APP_KEY from your Laravel .env, "base64:" prefix and all
const key = parseAppKey(process.env.APP_KEY);

// Bun ➜ Laravel: Crypt::decryptString($blob)
const blob = encryptLaravel(key, "Hello from Bun!");

// Laravel ➜ Bun: $blob = Crypt::encryptString('...')
const plain = decryptLaravel(key, blob);
```

## `encryptString()` or `encrypt()`?

Laravel has two formats that look identical from outside. Use the matching function:

| Written in PHP with | Read in Bun with |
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

<div align="center">
  <img src="https://raw.githubusercontent.com/cryptbridge/bun/main/assets/cryptbridge_logo.jpg" alt="CryptBridge Logo" width="160"/>
</div>

# CryptBridge

[![npm](https://img.shields.io/npm/v/cryptbridge)](https://www.npmjs.com/package/cryptbridge)
[![Test](https://github.com/CryptBridge/bun/actions/workflows/test.yml/badge.svg)](https://github.com/CryptBridge/bun/actions/workflows/test.yml)
[![license](https://img.shields.io/npm/l/cryptbridge)](LICENSE)

Read and write Laravel's encrypted data from Node and Bun, using your existing `APP_KEY`. No PHP needed.

- **Read:** decrypt Laravel's `encrypted` casts and `Crypt` payloads.
- **Write:** encrypt data in Laravel's exact format.
- **Tested:** checked in CI against Laravel's own `illuminate/encryption`, both ways.

## Install

```bash
npm install cryptbridge
```

## Usage

```php
$user->ssn = '123-45-6789'; // encrypted cast
$user->save();
```

```ts
import { decryptLaravel, encryptLaravel, parseAppKey } from "cryptbridge";

const key = parseAppKey(process.env.APP_KEY);

const ssn = decryptLaravel(key, row.ssn);        // "123-45-6789", or null if invalid
const blob = encryptLaravel(key, "987-65-4321"); // Laravel can read this back
```

Values stored with `Crypt::encrypt()` instead of `encryptString()` are read with `decryptLaravelSerialized(key, blob)`, which returns `{ value }`.

## Limits

AES-256-CBC only, one key per call. Keep `APP_KEY` on the server.

## License

MIT

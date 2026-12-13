<div align="center">
  <img src="https://raw.githubusercontent.com/cryptbridge/bun/main/assets/cryptbridge_logo.jpg" alt="CryptBridge Logo" width="160"/>
</div>

# CryptBridge

CryptBridge lets Node and Bun services natively read and write Laravel's encrypted data. 

By using your existing `APP_KEY`, it provides full encryption interoperability between JavaScript and PHP. You can decrypt Laravel's database casts and queues in Node/Bun, and encrypt new payloads that Laravel can natively read, without relying on PHP callbacks.

- **Read:** Decrypt Laravel payloads natively in Node/Bun.
- **Write:** Encrypt JavaScript data into Laravel's exact format.
- **Strict Parity:** 100% tested against Laravel's native `illuminate/encryption`.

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

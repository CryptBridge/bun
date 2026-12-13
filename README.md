<div align="center">
  <img src="https://raw.githubusercontent.com/cryptbridge/bun/main/assets/cryptbridge_logo.jpg" alt="CryptBridge Logo" width="200"/>
</div>

# CryptBridge

CryptBridge allows encrypted data interoperatbility between Node/Bun and Laravel natively.

🔓 Read Laravel’s encrypted database casts natively in JS.  
🔒 Write encrypted payloads from JS that Laravel can decrypt.  
⚡ Strict Parity: 100% tested against Laravel’s native encryption.

It uses your existing Laravel's `APP_KEY` to provide full encryption interoperability between JavaScript and PHP. You can decrypt Laravel's database casts and queues in Node/Bun, and encrypt new payloads that Laravel can natively read, without relying on PHP callbacks.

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

# PHP interoperability tools

Test helpers built on Laravel's `illuminate/encryption`. They are not part of the npm package.

```bash
composer install
php test-vectors.php                                   # writes ../tests/laravel_vectors.json
php encrypt.php <base64_key> <plaintext>               # Crypt::encryptString()
php encrypt.php <base64_key> '<json>' --serialize      # Crypt::encrypt()
php decrypt.php <base64_key> <encrypted_blob>          # Crypt::decryptString()
```

`tests/laravel-compat.test.ts` reads the vectors; `tests/laravel-spawn.test.ts` calls the encrypt and decrypt scripts.

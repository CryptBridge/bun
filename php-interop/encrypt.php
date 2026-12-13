#!/usr/bin/env php
<?php
require __DIR__.'/vendor/autoload.php';

// Usage: php encrypt.php <base64_key> <plaintext> [--serialize]
// With --serialize, <plaintext> is JSON and is passed to encrypt() instead of encryptString().
if ($argc < 3) {
  fwrite(STDERR, "Usage: php encrypt.php <base64_key> <plaintext> [--serialize]\n");
  exit(1);
}

$enc = new Illuminate\Encryption\Encrypter(base64_decode($argv[1], true), 'AES-256-CBC');

echo ($argv[3] ?? '') === '--serialize'
  ? $enc->encrypt(json_decode($argv[2], true, 512, JSON_THROW_ON_ERROR))
  : $enc->encryptString($argv[2]);

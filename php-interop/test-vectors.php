#!/usr/bin/env php
<?php
/**
 * Writes tests/laravel_vectors.json using Laravel's illuminate/encryption.
 * A new random key is generated on every run; it is a test key only.
 */

require_once __DIR__.'/vendor/autoload.php';

use Illuminate\Encryption\Encrypter;

$key = random_bytes(32);
$encrypter = new Encrypter($key, 'AES-256-CBC');

$strings = [
    'empty' => '',
    'simple' => 'Hello, Laravel encryption!',
    'unicode' => '¡Hola! こんにちは 😊 مرحبا',
    'long' => str_repeat('0123456789', 100),
    'special_chars' => "<script>alert('XSS');</script>\n\t\r\"'",
    'php_looking_int' => 'i:5;',
    'php_looking_false' => 'b:0;',
];

$values = [
    'string' => 'stored with encrypt()',
    'int' => 42,
    'float' => 1.5,
    'false' => false,
    'null' => null,
    'list' => ['a', 'b'],
    'map' => ['id' => 7, 'nested' => ['ok' => true]],
];

$output = [
    'info' => [
        'created_at' => date('c'),
        'cipher' => 'AES-256-CBC',
        'key_base64' => base64_encode($key),
    ],
    'strings' => [],
    'serialized' => [],
];

foreach ($strings as $name => $plaintext) {
    $output['strings'][] = [
        'name' => $name,
        'plaintext' => $plaintext,
        'encrypted' => $encrypter->encryptString($plaintext),
    ];
}

foreach ($values as $name => $value) {
    $output['serialized'][] = [
        'name' => $name,
        'value' => $value,
        'encrypted' => $encrypter->encrypt($value),
    ];
}

$file = __DIR__.'/../tests/laravel_vectors.json';
file_put_contents($file, json_encode($output, JSON_PRETTY_PRINT | JSON_PRESERVE_ZERO_FRACTION)."\n");
echo "Test vectors saved to: $file\n";

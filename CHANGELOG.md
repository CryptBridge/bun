# Changelog

All notable changes to CryptBridge will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.2] - 2026-12-13

### Changed
- README rewritten; npm now shows the same README as GitHub.

## [2.0.1] - 2026-12-13

### Changed
- npm listing: new description and keywords (Node.js, decrypt, encrypted casts).
- README examples name Node and Bun, not Bun only.

## [2.0.0] - 2026-12-13

### Breaking
- `decryptLaravel` no longer PHP-unserializes the plaintext; it now matches `Crypt::decryptString()`.
  In 1.0.0, text such as `i:5;`, `N;` or `s:3:"abc";` came back altered.
  If you decrypt values written with `Crypt::encrypt()` / `encrypt()`, switch to `decryptLaravelSerialized`.

### Added
- `decryptLaravelSerialized`, the counterpart of `Crypt::decrypt()`.
- `parseAppKey` for reading Laravel's `APP_KEY`.

### Security
- Malformed payloads that Laravel rejects are now rejected too: MAC with trailing characters or
  upper-case hex, junk in the base64, or a non-empty `tag`.

### Fixed
- The `types` export condition now comes first.
- TypeScript is no longer a peer dependency; `js-base64` is no longer a dependency.
- `bun.lock` matches `package.json`.
- CI fails instead of silently skipping when the PHP tests cannot run.

## [1.0.0] - 2025-04-26

### Added
- Initial release of CryptBridge
- AES-256-CBC encryption compatible with Laravel's Crypt::encryptString()
- Timing-safe HMAC-SHA256 verification
- PHP interoperability testing with two methods:
  - JSON vector testing
  - Direct PHP process testing
- TypeScript type definitions
- Comprehensive test suite
- CI/CD integration with GitHub Actions

### Security
- Implements the same security as Laravel's encryption:
  - AES-256-CBC encryption
  - HMAC-SHA256 message authentication code
  - 16-byte random IV for each encryption
  - Timing-safe MAC verification

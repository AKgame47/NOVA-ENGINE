# Native 4 release preparation

**Status: unpublished.** This directory contains the release notes, the recorded SHA-256 checksum of the unsigned Linux installer, and the maintainer tool. It contains no binaries or core engine source. The notes in RELEASE.md are for the eventual release.

## Maintainer procedure

Obtain the matching Linux installer and both source archives. Review the core and studio sources, build files, license notices and third-party dependencies for redistribution. Check for private keys, credentials, personal data, unrelated projects and generated binaries. The tool checks filenames and gzip headers for the two source archives. The maintainer must verify that the contents really correspond to this build.

Use Node.js 22 and a recent GitHub CLI signed in to github.com with release permissions on AKgame47/NOVA-ENGINE. In this directory run the fixture checks and local preflight. Replace the archive paths with the reviewed files.

```sh
node test-publish.cjs
node publish.cjs /path/Nova-Setup-linux-0.7-native4-x64.run /path/Nova-core-4.7.2-dev3.tar.gz /path/Nova-studio-native4.tar.gz
```

The preflight runs locally without uploading. The installer must match the 97,833,112-byte build recorded in SHA256SUMS. Review the hashes before proceeding. Run the same command with `--publish` immediately after `publish.cjs` to create a draft for the current main commit, upload four assets, verify each reported size and SHA-256 digest, and publish the draft as a prerelease. The tool refuses an existing tag or release. It never replaces assets. If a transfer fails, inspect the draft on GitHub before retrying. The release tool has been tested with fixtures only.

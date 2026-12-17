# @astrnode/astrui

## 0.1.3

### Patch Changes

- 39d7faf: Verify the exact npm version and its tarball integrity before recording each
  automated GitHub release. Retry verification while the registry makes the
  published version available.

## 0.1.2

### Patch Changes

- baf137d: Support native Node ESM imports of Astrui and TreeView, and server rendering of
  Select when Node loads the CommonJS entry point of React Select.

# @astrnode/astrui

## 0.2.0

### Minor Changes

- 74292d7: Add a Slider component. FileDropzone now supports custom browse actions, external drag feedback, and rejected-file callbacks. Select now preserves the disabled state and focus styling of its options.

### Patch Changes

- 27be359: Fix the sorted tree builder so it orders roots and nested children without throwing.

## 0.1.3

### Patch Changes

- 39d7faf: Verify the exact npm version and its tarball integrity before recording each
  automated GitHub release. Retry verification while the registry makes the
  published version available.

## 0.1.2

### Patch Changes

- baf137d: Support native Node ESM imports of Astrui and TreeView, and server rendering of
  Select when Node loads the CommonJS entry point of React Select.

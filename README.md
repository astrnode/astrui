# Astrui

[![npm version](https://img.shields.io/npm/v/@astrnode/astrui)](https://www.npmjs.com/package/@astrnode/astrui)
[![CI](https://github.com/astrnode/astrui/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/astrnode/astrui/actions/workflows/ci.yml?query=branch%3Adevelop)
[![Codecov](https://codecov.io/gh/astrnode/astrui/branch/develop/graph/badge.svg)](https://app.codecov.io/gh/astrnode/astrui)
[![Dependabot](https://img.shields.io/badge/Dependabot-enabled-025E8C?logo=dependabot&logoColor=white)](.github/dependabot.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Astrui is a React 19 component library with TypeScript types and light and dark theme tokens.

Astrui is built for Astrnode’s products. Its components, themes, and API follow Astrnode’s design and application needs. Other projects are welcome to use it where those choices fit.

[Browse the live component catalog](https://astrui.astrnode.com/) to try components and explore their options.

This workspace contains the [library](packages/astrui) and the [catalog source](apps/ui-preview).

## Development

Use Node.js 24 LTS and [pnpm 12.29.0](https://pnpm.io/installation/). NVM selects the version from `.nvmrc`.

```sh
nvm install
pnpm install --frozen-lockfile
pnpm dev
```

Open [the component catalog](http://127.0.0.1:5180) to browse the components and edit live examples. Copy `.env.example` to `.env.local` to customize the local server.

```sh
pnpm check-types
pnpm test
pnpm build
```

Run `pnpm test -- --coverage` to generate the library coverage report at `packages/astrui/coverage/lcov.info`. Pull requests into `develop` require 98% Codecov coverage on changed library lines.

## Contribution workflow

Collaborators open feature and fix pull requests against `develop`, the default branch. Add a changeset with `pnpm changeset` when a change affects the published library. CI runs type checks, tests, builds, and a smoke test against the packed npm package.

Dependabot can automatically merge single-package patch updates to `@testing-library/jest-dom`, `@testing-library/react`, and `@types/node` after all checks pass.

For a release:

1. Start from the latest `develop` and run `pnpm changeset version`. Review the version and changelog, then open a PR from `release/<version>` to `main`, using the version in `packages/astrui/package.json` for the branch name. For a production hotfix, start from `main`.
2. Merge the release PR with a merge commit after `validate` and `release-source` pass. The [npm release workflow](.github/workflows/publish.yml) builds and checks a tarball from the merge commit. When trusted publishing is enabled, it publishes that tarball and records the version as a Git tag and GitHub Release.
3. Open a PR from `main` back to `develop` to sync the release commit and consumed changesets. Use a merge commit to keep the branch history shared.

## Preview container

Pull and run the published catalog on port 8080.

```sh
docker run --rm -p 8080:8080 ghcr.io/astrnode/astrui-preview:latest
```

Build from the repository root to test a local change.

```sh
docker build -f apps/ui-preview/Dockerfile -t astrui-preview .
bash scripts/smoke-preview-image.sh astrui-preview
```

The [UI preview image workflow](.github/workflows/ui-preview-image.yml) builds and tests a Linux AMD64 image. On `develop`, it pushes the tested image to GitHub Container Registry with a `sha-<commit SHA>` tag and updates `latest` when that commit is still the branch tip. The workflow uses GitHub's built-in token to publish. Set the package visibility to **Public** in GitHub after the first push so anyone can pull the image.

## Using the library

Install the [published package](https://www.npmjs.com/package/@astrnode/astrui) in your React 19 project.

```sh
pnpm add @astrnode/astrui
```

```tsx
import "@astrnode/astrui/styles.css";
import { Button } from "@astrnode/astrui";

export function SaveButton({ onSave }: { onSave: () => void }) {
  return <Button onClick={onSave}>Save changes</Button>;
}
```

Components also have individual entry points such as `@astrnode/astrui/Button`. See the [package guide](packages/astrui/README.md) for theme tokens and usage examples.

## License

Astrui is available under the [MIT License](LICENSE). See the [third-party notices](packages/astrui/THIRD_PARTY_NOTICES.md) for styles included in the package.

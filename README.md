# Astrui

Astrui is a React 19 component library with TypeScript types and light and dark theme tokens. This workspace contains the [library](packages/astrui) and an [interactive component catalog](apps/ui-preview).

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

## Contribution workflow

Collaborators open feature and fix pull requests against `develop`, the default branch. Release pull requests promote changes from `develop` to `main`. Start urgent production fixes from `main` and merge them back into `develop` after release.

## Using the library

Build the package tarball from this workspace.

```sh
pnpm --dir packages/astrui pack
```

In another React 19 project, install the tarball using the path printed by `pnpm pack`.

```sh
pnpm add /path/to/astrui-package.tgz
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

FROM node:24.24.0-bookworm-slim@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8 AS build

WORKDIR /workspace
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/astrui/package.json packages/astrui/package.json
COPY apps/ui-preview/package.json apps/ui-preview/package.json

RUN npm install --global "$(node -p 'require("./package.json").packageManager')" \
    && pnpm install --frozen-lockfile

COPY tsconfig.json ./
COPY packages/astrui/ packages/astrui/
COPY apps/ui-preview/ apps/ui-preview/

RUN pnpm --dir packages/astrui build \
    && pnpm --dir apps/ui-preview build

FROM nginx/nginx-unprivileged:stable-alpine@sha256:b21a4fb0c5ab736b3f6f6f268d1b99880a1e5b3d45bab58791280ec317aaa25d

LABEL org.opencontainers.image.source="https://github.com/astrnode/astrui" \
      org.opencontainers.image.description="Astrui interactive component catalog"

COPY apps/ui-preview/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/apps/ui-preview/dist/ /usr/share/nginx/html/

EXPOSE 8080

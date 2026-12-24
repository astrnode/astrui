FROM node:24.24.0-bookworm-slim@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202 AS build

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

FROM nginx/nginx-unprivileged:stable-alpine@sha256:4d4a6da0f8f556d28219a23cf9560936a6c340575989adb5446e56847bf74829

LABEL org.opencontainers.image.source="https://github.com/astrnode/astrui" \
      org.opencontainers.image.description="Astrui interactive component catalog"

COPY apps/ui-preview/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/apps/ui-preview/dist/ /usr/share/nginx/html/

EXPOSE 8080

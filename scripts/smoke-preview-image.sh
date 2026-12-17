#!/usr/bin/env bash
set -euo pipefail

image=${1:?Pass the UI preview image tag to test}
temp_dir=$(mktemp -d)
container=

cleanup() {
  if [[ -n "$container" ]]; then
    docker rm -f "$container" >/dev/null
  fi
  rm -rf "$temp_dir"
}
trap cleanup EXIT

container=$(docker run --detach --publish 127.0.0.1::8080 "$image")
address=$(docker port "$container" 8080/tcp)
origin="http://$address"
test "$(docker exec "$container" id -u)" != 0

curl --fail --silent --show-error --retry 8 --retry-connrefused --max-time 5 \
  "$origin/" --output "$temp_dir/index.html"
grep -q 'id="root"' "$temp_dir/index.html"
curl --fail --silent --show-error "$origin/components/button" --output "$temp_dir/deep-link.html"
cmp "$temp_dir/index.html" "$temp_dir/deep-link.html"

script_path=$(sed -nE 's/.*src="(\/assets\/[^"]+\.js)".*/\1/p' "$temp_dir/index.html")
style_path=$(sed -nE 's/.*href="(\/assets\/[^"]+\.css)".*/\1/p' "$temp_dir/index.html")
test -n "$script_path"
test -n "$style_path"
curl --fail --silent --show-error "$origin$script_path" --output /dev/null
curl --fail --silent --show-error "$origin$style_path" --output /dev/null
test "$(curl --silent --show-error --output /dev/null --write-out '%{http_code}' "$origin/assets/missing.js")" = 404
printf '%s\n' "Preview container serves the catalog, deep links, and assets as a non-root user."

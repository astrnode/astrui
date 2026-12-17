import { hostname } from "node:os";
import { fileURLToPath } from "node:url";
import tailwind from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import { defineConfig, loadEnv } from "vite";

const workspaceRoot = fileURLToPath(new URL("../../", import.meta.url));
const library = fileURLToPath(
  new URL("../../packages/astrui/src/", import.meta.url),
);

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, workspaceRoot, [
    "DEV_BIND_HOST",
    "DEV_PUBLIC_HOST",
    "VITE_PORT",
  ]);
  const port = Number(env.VITE_PORT ?? 5180);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("VITE_PORT must be an integer between 1 and 65535.");
  }

  const publicHost = env.DEV_PUBLIC_HOST || hostname();
  if (!/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/i.test(publicHost)) {
    throw new Error(
      "DEV_PUBLIC_HOST must be a hostname without a protocol, port, or path.",
    );
  }

  const listener = {
    host: env.DEV_BIND_HOST || "127.0.0.1",
    port,
    strictPort: true,
    allowedHosts: [hostname(), publicHost],
  };

  return {
    plugins: [react(), ...(command === "serve" ? [tailwind()] : [])],
    resolve: {
      dedupe: ["react", "react-dom"],
      alias:
        command === "serve"
          ? [
              { find: /^@astrnode\/astrui$/, replacement: `${library}index.ts` },
              {
                find: /^@astrnode\/astrui\/styles\.css$/,
                replacement: `${library}styles.css`,
              },
              {
                find: /^@astrnode\/astrui\/([A-Z]\w*)$/,
                replacement: `${library}$1/index.ts`,
              },
            ]
          : [],
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (/node_modules\/(react-datepicker|date-fns)\//.test(id))
              return "calendar";
            if (id.includes("/node_modules/prism-react-renderer/"))
              return "syntax";
          },
        },
      },
    },
    server: listener,
    preview: listener,
  };
});

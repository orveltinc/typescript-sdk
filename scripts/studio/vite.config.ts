import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

// The widget studio's dev server (`moon run business-sdk:studio`): the opinions widget the SDK
// embeds, with demo data. The widget and the studio's pages are storefront code, served from here.
const workspace = (path: string) => fileURLToPath(new URL(`../../../../${path}`, import.meta.url));
const studioRoot = workspace('apps/storefront/src/studio');
const storefrontRpcClient = workspace('apps/storefront/src/lib/rpc-client.ts');
const offlineRpcClientPath = workspace('apps/storefront/src/studio/rpc-client.ts');

/** Every import of the storefront's API client gets the studio's offline one instead. */
function offlineRpcClient(): Plugin {
  return {
    name: 'widget-studio-offline-rpc-client',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      if (!source.endsWith('rpc-client')) return null;
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
      return resolved?.id === storefrontRpcClient ? offlineRpcClientPath : null;
    },
  };
}

export default defineConfig({
  root: studioRoot,
  cacheDir: fileURLToPath(new URL('../../node_modules/.vite/widget-studio', import.meta.url)),
  plugins: [offlineRpcClient(), tailwindcss(), react({ compiler: true })],
  resolve: {
    // Storefront files use its `@/` paths.
    tsconfigPaths: true,
    // The studio and the widget must share one React and one query client context.
    dedupe: ['react', 'react-dom', '@tanstack/react-query'],
  },
  server: { port: 3040, strictPort: true, host: 'localhost' },
});

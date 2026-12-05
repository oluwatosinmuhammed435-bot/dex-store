import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  let supabaseOrigin = '';
  try {
    if (env.VITE_SUPABASE_URL && !env.VITE_SUPABASE_URL.includes('your-project')) {
      supabaseOrigin = new URL(env.VITE_SUPABASE_URL).origin;
    }
  } catch {
    supabaseOrigin = '';
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'inject-supabase-preconnect',
        transformIndexHtml() {
          if (!supabaseOrigin) return [];
          return [
            {
              tag: 'link',
              attrs: {rel: 'preconnect', href: supabaseOrigin, crossorigin: ''},
              injectTo: 'head-prepend',
            },
          ];
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            minSize: 4000,
            groups: [
              {
                name: 'react-vendor',
                test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 30,
              },
              {
                name: 'router-vendor',
                test: /node_modules[\\/]react-router/,
                priority: 25,
              },
              {
                name: 'supabase-vendor',
                test: /node_modules[\\/]@supabase/,
                priority: 20,
              },
              {
                name: 'icons-vendor',
                test: /node_modules[\\/]lucide-react/,
                priority: 15,
              },
            ],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

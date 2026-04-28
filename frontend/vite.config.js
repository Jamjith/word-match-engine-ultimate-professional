import { defineConfig } from 'vite';

export default defineConfig({
  base: '/word-match-engine-ultimate-professional/',
  esbuild: {
    jsxFactory: 'React.createElement',
    jsxFragment: 'React.Fragment',
    loader: 'jsx',
    include: /\.jsx?$/,
  },
  server: {
    port: 3000,
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});

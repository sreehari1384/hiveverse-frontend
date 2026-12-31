import {defineConfig} from 'vite';
export default defineConfig(({mode})=>({
 build: {
  assetsInlineLimit: mode==='offline' ? file=>file.endsWith('bee-360.webp')?true:undefined : 4096,
  rollupOptions:{output:{inlineDynamicImports:mode==='offline'}}
 }
}));

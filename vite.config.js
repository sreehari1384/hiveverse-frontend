import {defineConfig} from 'vite';
export default defineConfig(({mode})=>({
 build: {rollupOptions:{output:{inlineDynamicImports:mode==='offline'}}}
}));

import {readFile,writeFile} from 'node:fs/promises';
const template=await readFile(new URL('./404.html',import.meta.url),'utf8');
const bee=await readFile(new URL('./ErrorBee.js',import.meta.url),'utf8');
await writeFile(new URL('./dist/404.html',import.meta.url),template.replace('<script type="module" src="/hiveverse-frontend/ErrorBee.js"></script>',()=>'<script type="module">'+bee.replace(/<\/script/gi,'<\\/script')+'</script>'));

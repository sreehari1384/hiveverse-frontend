import {readFile,writeFile,copyFile} from 'node:fs/promises';
const template=await readFile(new URL('./404.html',import.meta.url),'utf8');
const bee=(await readFile(new URL('./ErrorBee.js',import.meta.url),'utf8')).replace("new URL('./bee-360.webp', import.meta.url).href","'/hiveverse-frontend/bee-360.webp'").replace("new URL('./bee-mesh.bin.gz', import.meta.url).href","'/hiveverse-frontend/bee-mesh.bin.gz'").replace("new URL('./bee-flight.webp', import.meta.url).href","'/hiveverse-frontend/bee-flight.webp'");
await copyFile(new URL('./bee-360.webp',import.meta.url),new URL('./dist/bee-360.webp',import.meta.url));
await copyFile(new URL('./bee-mesh.bin.gz',import.meta.url),new URL('./dist/bee-mesh.bin.gz',import.meta.url));
await copyFile(new URL('./bee-flight.webp',import.meta.url),new URL('./dist/bee-flight.webp',import.meta.url));
await writeFile(new URL('./dist/404.html',import.meta.url),template.replace('<script type="module" src="/hiveverse-frontend/ErrorBee.js"></script>',()=>'<script type="module">'+bee.replace(/<\/script/gi,'<\\/script')+'</script>'));

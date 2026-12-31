import fs from 'fs';import {build} from 'esbuild';
const r=await build({entryPoints:['src/game.js'],bundle:true,minify:true,format:'iife',write:false,legalComments:'inline'});
const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');
const page=fs.readFileSync('src/page.html','utf8');
const art=page+'<script>'+js+'</script>\n';
fs.writeFileSync('dist/vrum.html',art);
fs.mkdirSync('dist/app',{recursive:true});
const head=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Vrum"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="apple-touch-icon" href="icon-180.png"><link rel="manifest" href="manifest.webmanifest">`;
const i=art.indexOf('<canvas');
fs.writeFileSync('dist/app/index.html',head+art.slice(0,i)+'</head><body>'+art.slice(i)+`<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js')</script></body></html>`);
fs.writeFileSync('dist/app/manifest.webmanifest',JSON.stringify({name:'Vrum das Cores',short_name:'Vrum',start_url:'./',display:'standalone',background_color:'#8cc8ff',theme_color:'#8cc8ff',icons:[{src:'icon-180.png',sizes:'180x180',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png'}]}));
fs.writeFileSync('dist/app/sw.js',`const C='vrum-${Date.now()}',F=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))));`);
console.log(art.length);

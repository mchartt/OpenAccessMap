// Rende le immagini della mappa "gesso" con Playwright + MapLibre (WebGL software).
// Uso: node asset/script/render.js <cartella uscita> <modo:larghezza:altezza> ...
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const out=process.argv[2]; const jobs=process.argv.slice(3).map(j=>j.split(':'));
(async()=>{const root=__dirname;const s=http.createServer((q,r)=>{const u=q.url.split('?')[0];const f=path.join(root,u==='/'?'/render-gesso.html':decodeURIComponent(u));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':/\.m?js$/.test(f)?'text/javascript':f.endsWith('.css')?'text/css':f.endsWith('.json')?'application/json':'text/html'});r.end(d)})}).listen(8767);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [mode,w,h] of jobs){const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:2});
await p.goto(`http://localhost:8767/?mode=${mode}`);await p.waitForFunction(()=>window.idle,null,{timeout:120000}).catch(()=>console.log('no idle',mode));await p.waitForTimeout(2500);
await p.screenshot({path:path.join(out,`${mode}-${w}.png`)});console.log('ok',mode,w);await p.close();}
await b.close();s.close();})();

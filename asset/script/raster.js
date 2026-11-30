// Favicon PNG e immagine di condivisione dai sorgenti SVG/render. Uso: node asset/script/raster.js
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'..');const O=path.join(R,'originali');
const b64=f=>fs.readFileSync(f).toString('base64');
(async()=>{const b=await chromium.launch();
 const fav=fs.readFileSync(path.join(O,'logo/favicon.svg'),'utf8');
 for(const s of [32,180,192,512]){const p=await b.newPage({viewport:{width:s,height:s}});
  await p.setContent(`<html><body style="margin:0;background:transparent">${fav.replace('width="64" height="64"',`width="${s}" height="${s}"`)}</body></html>`);
  await p.screenshot({path:path.join(O,`logo/favicon-${s}.png`),omitBackground:true});await p.close();}
 const logo=fs.readFileSync(path.join(O,'logo/logo-orizzontale.svg'),'utf8').replace(/width="\d+" height="72"/,'width="380" height="56"');
 const p=await b.newPage({viewport:{width:1200,height:630}});
 await p.setContent(`<html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,800&family=Atkinson+Hyperlegible+Next:wght@400&display=swap"></head>
 <body style="margin:0;width:1200px;height:630px;position:relative;background:#F3F4F2;overflow:hidden">
 <img src="data:image/jpeg;base64,${b64(path.join(O,'render/cover-1600.jpg'))}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 100%">
 <div style="position:absolute;left:48px;bottom:48px;width:540px;background:#fff;border:3px solid #1C2125;padding:36px 36px 30px;display:grid;gap:18px">
  ${logo}
  <div style="font:800 46px/1.06 Archivo,sans-serif;font-stretch:125%;color:#1C2125">Vedi prima di uscire il percorso che puoi fare davvero.</div>
  <div style="font:400 22px/1.4 'Atkinson Hyperlegible Next',sans-serif;color:#5B6368">Percorsi accessibili a Milano: ostacoli, mezzi e fermate accessibili, orari sulla tua velocità.</div>
 </div></body></html>`,{waitUntil:'networkidle'});await p.waitForTimeout(800);
 await p.screenshot({path:path.join(O,'condivisione-1200x630.png')});await b.close();console.log('ok');})();

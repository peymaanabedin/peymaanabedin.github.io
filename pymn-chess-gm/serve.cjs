/* PYMN 7.1 | Copyright (c) 2026 Peymaan Abedinpour. All rights reserved. No use or copying without prior written authorization. See LICENSES.txt. */
// developed by peymaan abedinpour peymaanabedinpour.ir
// Optional local-only launcher. The web application also works from index.html.
const http=require('node:http'), fs=require('node:fs'),path=require('node:path');
const types={'.jpg':'image/jpeg','.pgn':'application/x-chess-pgn','.csv':'text/csv; charset=utf-8','.wav':'audio/wav','.js':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.txt':'text/plain; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.webmanifest':'application/manifest+json'};
const items=new Set(['masters.html','masters.css','index.html','palettes.css','studio.css','storage.js','review-core.js','studio.js','app.css','app.js','engine.js','app.webmanifest','sw.js','LICENSES.txt',...fs.readdirSync(path.join(__dirname,'assets')).map(x=>'assets/'+x)]);
const port=18771,base='http://127.0.0.1:'+port+'/';
function launch(){console.log('pymn 7.1    '+base+'\nCtrl+C to stop.');
 if(process.argv.includes('--open')&&process.platform==='win32') require('child_process').spawn('explorer.exe',[base],{windowsHide:true,stdio:'ignore'}).unref()}
const srv=http.createServer((req,res)=>{
 if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)||!['GET','HEAD'].includes(req.method)){res.writeHead(403);res.end();return}
 const name=req.url.split('?')[0].slice(1)||'index.html';
 if(!items.has(name)){res.writeHead(404);res.end();return}
 const p=path.join(__dirname,name);
 fs.stat(p,(err,info)=>{
  if(err||!info.isFile()){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Content-Length':info.size,'X-Pymn':'7.1'});
  if(req.method==='HEAD')res.end();else fs.createReadStream(p).on('error',()=>res.destroy()).pipe(res);
 })
});
srv.on('error',e=>{
 if(e.code==='EADDRINUSE')http.get(base,r=>{r.resume();if(r.headers['x-pymn']==='7.1')launch();else console.error('Port 18771 is already in use')}).on('error',console.error);
 else console.error(e);
});
srv.listen(port,'127.0.0.1',launch);


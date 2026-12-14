// Tiny local web server for testing this site on your own computer. Needs Node.js. No installs.
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=__dirname,PORT=process.env.PORT||8000;
const MIME={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',json:'application/json',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',pdf:'application/pdf',mp4:'video/mp4',webm:'video/webm',ico:'image/x-icon'};
const s=http.createServer((req,res)=>{
  let p;try{p=decodeURIComponent(new URL(req.url,'http://x').pathname)}catch(e){res.writeHead(400);return res.end()}
  if(p.endsWith('/'))p+='index.html';
  const f=path.resolve(ROOT,'.'+p);
  if(!f.startsWith(ROOT+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end('Not found')}
  res.writeHead(200,{'Content-Type':MIME[path.extname(f).slice(1).toLowerCase()]||'application/octet-stream','Cache-Control':'no-cache'});
  fs.createReadStream(f).pipe(res);
});
s.on('error',e=>console.log(e.code==='EADDRINUSE'?'Port '+PORT+' is already in use. Close any other black window running this site, then try again.':e.message));
s.listen(PORT,()=>console.log('\nYour website is running at http://localhost:'+PORT+'\nAdmin panel:           http://localhost:'+PORT+'/admin.html\nKeep this window open. Press Ctrl+C to stop.\n'));

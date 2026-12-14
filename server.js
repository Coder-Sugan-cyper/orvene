import http from 'node:http'
import fs from 'node:fs'
import checkout from './api/checkout.js'
http.createServer(async(req,res)=>{
 const path=req.url.split('?')[0].slice(1)||'index.html'
 if(path==='api/checkout'){
  let body=''
  for await(const chunk of req){body+=chunk;if(body.length>4096)return res.writeHead(413).end()}
  try{req.body=JSON.parse(body)}catch{}
  res.status=n=>({json:data=>res.writeHead(n,{'Content-Type':'application/json'}).end(JSON.stringify(data))})
  return checkout(req,res)
 }
 if(!['index.html','app.js','catalog.js','style.css','viewer.js','hero.jpg','grid.jpg','studio.jpg','scents.png'].includes(path))return res.writeHead(404).end()
 res.setHeader('Content-Type',({html:'text/html',css:'text/css',js:'text/javascript',png:'image/png',jpg:'image/jpeg'})[path.split('.')[1]])
 fs.createReadStream(path).on('error',()=>res.end()).pipe(res)
}).listen(4173,'127.0.0.1')

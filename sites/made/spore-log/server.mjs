import http from 'node:http'
import fs from 'node:fs'
import {extname} from 'node:path'
const db=process.env.SPORE_DB||new URL('./finds.json',import.meta.url)
const entries=fs.existsSync(db)?JSON.parse(fs.readFileSync(db,'utf8')):[]
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf'}
http.createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname
 const fail=status=>{res.writeHead(status);res.end()}
 if(path==='/api/finds'){
  if(req.method==='POST'){
   if(!req.headers['content-type']?.startsWith('application/json'))return fail(415)
   let body=''
   for await(const chunk of req){body+=chunk;if(body.length>8192)return fail(413)}
   let entry
   try{
    const data=JSON.parse(body)
    entry=Object.fromEntries(['what','where','who','date','note'].map(k=>[k,data[k].trim()]))
    if(Object.entries(entry).some(([k,v])=>k==='note'?v.length>600:!v||v.length>80)||!/^\d{4}-\d\d-\d\d$/.test(entry.date)||!Number.isFinite(Date.parse(entry.date)))return fail(400)
   }catch{return fail(400)}
   try{fs.writeFileSync(db,JSON.stringify([entry,...entries]));entries.unshift(entry)}catch{return fail(500)}
  }else if(req.method!=='GET')return fail(405)
  res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(entries));return
 }
 const file=path==='/'?'/index.html':path
 const type=types[extname(file)]
 if(!type||!/^\/(fonts\/)?[\w.-]+$/.test(file))return fail(404)
 fs.readFile(new URL('.'+file,import.meta.url),(err,data)=>{
  if(err)return fail(404)
  res.writeHead(200,{'Content-Type':type});res.end(data)
 })
}).listen(process.env.PORT||3000)

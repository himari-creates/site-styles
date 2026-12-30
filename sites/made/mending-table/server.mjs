import {createServer} from 'node:http';
import {readFile,appendFile} from 'node:fs/promises';
import {extname} from 'node:path';
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.woff2':'font/woff2'};
createServer(async(req,res)=>{
 const finish=status=>{res.writeHead(status);res.end()};
 try{
 if(req.method==='POST'&&req.url==='/api/items'){
 if(req.headers['content-type']!=='application/json')return finish(415);
 let raw='';
 req.setEncoding('utf8');
 for await(const chunk of req){raw+=chunk;if(raw.length>10000)return finish(413)}
 let data;
 try{data=JSON.parse(raw)}catch{return finish(400)}
 const {item,name,fault,date}=data||{};
 if(!['lamps','toasters','zips','radios','chairs','other'].includes(item)||![name,fault,date].every(v=>typeof v==='string'&&v.trim())||name.length>60||fault.length>1200||date.length>60)return finish(400);
 await appendFile(process.env.INBOX||new URL('items.jsonl',import.meta.url),JSON.stringify({received:new Date(),date,item,name,fault})+'\n',{mode:0o600});
 return finish(201);
 }
 let path=req.url.split('?')[0];if(path==='/')path='/index.html';
 if(req.method!=='GET'||!/^\/(?:[\w-]+\.(?:html|css|js|svg)|fonts\/[\w-]+\.woff2)$/.test(path))return finish(404);
 const body=await readFile(new URL('.'+path,import.meta.url));
 res.writeHead(200,{'Content-Type':types[extname(path)]});res.end(body)
 }catch(e){finish(e.code==='ENOENT'?404:500)}
}).listen(process.env.PORT||3000);

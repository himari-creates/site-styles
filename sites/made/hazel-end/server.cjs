const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),season=require('./season.js')
const {DatabaseSync}=require('node:sqlite')
const db=new DatabaseSync(process.env.BOOKINGS_DB||path.join(__dirname,'visits.sqlite'))
db.exec('CREATE TABLE IF NOT EXISTS visits(id TEXT PRIMARY KEY,date TEXT,time TEXT,size INTEGER,visitor TEXT,email TEXT, UNIQUE(date,time,email))')
const usage=()=>Object.fromEntries(db.prepare('SELECT date||time slot,sum(size) n FROM visits GROUP BY date,time').all().map(r=>[r.slot,r.n]))
http.createServer(async(req,res)=>{
const url=req.url.split('?')[0]
const json=(data,status=200)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
if(url==='/api/slots'){
const s=season()
if(req.method==='GET')return json({...s,used:usage()})
if(req.method!=='POST'||req.headers['content-type']!=='application/json')return json({error:'Invalid request.'},400)
try{
let body=''
req.setEncoding('utf8')
for await(const chunk of req){body+=chunk;if(body.length>4096)return json({error:'Please shorten your details.'},400)}
let {date,time,size,visitor,email}=JSON.parse(body)
size=Number(size);visitor=visitor.trim();email=email.trim().toLowerCase()
if(!s.dates.includes(date)||!s.times.includes(time)||!Number.isInteger(size)||size<1||size>6||!visitor||visitor.length>100||email.length>254||!/^\S+@[^\s@]+$/.test(email))throw Error()
db.exec('BEGIN IMMEDIATE')
const used=usage()
if((used[date+time]||0)+size>s.capacity){db.exec('ROLLBACK');return json({error:'There are too few places left. Please choose a different time.',used},409)}
if(db.prepare('SELECT id FROM visits WHERE date=? AND time=? AND email=?').get(date,time,email)){db.exec('ROLLBACK');return json({error:'This email already has a booking at that time.'},409)}
const id=crypto.randomUUID().slice(0,8).toUpperCase()
db.prepare('INSERT INTO visits VALUES(?,?,?,?,?,?)').run(id,date,time,size,visitor,email)
db.exec('COMMIT');return json({id},201)
}catch{if(db.isTransaction)db.exec('ROLLBACK');return json({error:'Could not book. Check the date and your details.'},400)}
}
const file=url==='/'?'index.html':url.slice(1)
if(!/^(?:[\w.-]+\.(?:html|css|js)|(?:textures|fonts)\/[\w.-]+\.(?:webp|woff2))$/.test(file)||!fs.existsSync(path.join(__dirname,file))){res.writeHead(404);return res.end()}
res.setHeader('Content-Type',({js:'text/javascript',html:'text/html',css:'text/css',woff2:'font/woff2',webp:'image/webp'})[file.split('.').pop()])
fs.createReadStream(path.join(__dirname,file)).pipe(res)
}).listen(process.env.PORT||3000)

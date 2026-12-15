'use strict';
const http=require('node:http'), fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto'), makeMatch=require('./game.cjs');
const rooms=new Map(), files=Object.fromEntries(['index.html','solo.html'].map(n=>[n,fs.readFileSync(path.join(__dirname,'public',n))]));
const err=(status,message)=>Object.assign(new Error(message),{status});
function json(res,status,body){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(body))}
async function read(req){if(!String(req.headers['content-type']).startsWith('application/json'))throw err(415,'JSON gerekli.');let n=0,buf=[];for await(const chunk of req){n+=chunk.length;if(n>4096)throw err(413,'İstek çok büyük.');buf.push(chunk)}try{const data=JSON.parse(Buffer.concat(buf));if(!data||typeof data!=='object'||Array.isArray(data))throw Error();return data}catch{throw err(400,'Geçersiz istek.')}}
const cleanName=v=>String(v??'').trim().replace(/[\x00-\x1f\x7f]/g,'').slice(0,16)||'Oyuncu';
function add(room,name){const i=room.players.findIndex(x=>!x);if(i<0)throw err(409,'Oda dolu.');const token=crypto.randomBytes(24).toString('hex');room.players[i]={name:cleanName(name),token,seen:Date.now(),seq:0,last:0};if(!room.host)room.host=token;return {code:room.code,token,i}}
function view(room,p,i){return {i,host:p.token===room.host,code:room.code,players:room.players.map(x=>x?.name??null),state:room.match?.state()??null,round:room.round,ack:p.seq}}
const cap=v=>typeof v==='number'&&Number.isFinite(v)?Math.max(-1,Math.min(1,v)):0;
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost'),route=url.pathname;
if(req.method==='GET'&&(route==='/'||route==='/index.html'||route==='/solo.html')){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});res.end(files[route==='/solo.html'?'solo.html':'index.html']);return}
if(req.method==='GET'&&route==='/health')return json(res,200,{ok:true});
if(req.method!=='POST'||!['/api/create','/api/join','/api/sync','/api/start','/api/leave'].includes(route))return json(res,404,{error:'Sayfa bulunamadı.'});
const data=await read(req);if(route==='/api/create'){if(rooms.size>=80)throw err(503,'Sunucu dolu. Biraz sonra tekrar dene.');let code;do{code=crypto.randomBytes(3).toString('hex').toUpperCase()}while(rooms.has(code));const room={code,players:Array(5).fill(null),host:null,match:null,round:0,target:data.target===3?3:9};rooms.set(code,room);return json(res,201,add(room,data.name))}
const room=rooms.get(String(data.code??'').toUpperCase());if(!room)throw err(404,'Oda bulunamadı veya kapandı.');
if(route==='/api/join'){if(room.match?.state().mode==='play')throw err(409,'Maç başladı. Sonraki maçı bekle.');return json(res,200,add(room,data.name))}
const i=room.players.findIndex(p=>p&&p.token===data.token),p=room.players[i];if(!p)throw err(401,'Oda oturumu geçersiz. Yeniden katıl.');const now=Date.now();p.seen=now;
if(route==='/api/leave'){remove(room,i);return json(res,200,{ok:true})}
if(route==='/api/start'){if(room.host!==p.token)throw err(403,'Maçı oda sahibi başlatır.');if(room.match?.state().mode==='play')throw err(409,'Maç zaten oynanıyor.');if(room.players.filter(Boolean).length<2)throw err(409,'Başlamak için en az iki oyuncu gerekli.');room.roster=room.players.map(p=>p?.name??null);room.match=makeMatch(room.roster,room.target);room.round++;return json(res,200,view(room,p,i))}
if(now-p.last<22)throw err(429,'Çok sık istek.');p.last=now;
if(room.match&&room.match.state().mode==='play'&&data.round===room.round){const u=room.match.controls[i];u.x=cap(data.x);u.y=cap(data.y);u.holding=data.holding===true;
for(const e of (Array.isArray(data.events)?data.events.slice(0,8):[])){if(e&&Number.isSafeInteger(e.seq)&&e.seq>p.seq&&e.seq<=p.seq+16&&['shot','pass','save'].includes(e.k)){p.seq=e.seq;if(u.events.length<8)u.events.push({k:e.k,p:Math.max(0,cap(e.p))})}}}
return json(res,200,view(room,p,i));
}catch(e){if(!res.headersSent)json(res,e.status||500,{error:e.status?e.message:'Sunucu hatası.'});if(!e.status)console.error(e)}});
function remove(room,i){const p=room.players[i];if(!p)return;room.players[i]=null;if(room.roster)room.roster[i]=null;if(room.match){const u=room.match.controls[i];Object.assign(u,{x:0,y:0,holding:false,events:[],queued:null,ask:0});}if(room.host===p.token)room.host=room.players.find(Boolean)?.token;if(!room.host)rooms.delete(room.code)}
setInterval(()=>{const now=Date.now();for(const room of rooms.values()){room.players.forEach((p,i)=>{if(!p)return;if(now-p.seen>90000){remove(room,i);return}if(room.match&&now-p.seen>450){const u=room.match.controls[i];u.x=u.y=0;u.holding=false;}});if(room.match)for(let i=0;i<2;i++)room.match.step(.01)}},20).unref();
server.listen(Number(process.env.PORT)||8080,process.env.HOST||'0.0.0.0',()=>console.log('9 Aylik listening on',server.address().port));

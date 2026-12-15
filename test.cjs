'use strict';
const assert=require('node:assert/strict'), {spawn}=require('node:child_process'), {once}=require('node:events'), {setTimeout:wait}=require('node:timers/promises');
const port=18743, root=`http://127.0.0.1:${port}`;
const child=spawn(process.execPath,['server.cjs'],{cwd:__dirname,env:{...process.env,PORT:String(port),HOST:'127.0.0.1'}});
child.stderr.pipe(process.stderr);
async function post(k,data,expected=200){const r=await fetch(root+'/api/'+k,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const out=await r.json();assert.equal(r.status,expected,JSON.stringify(out));return out}
(async()=>{try{await Promise.race([once(child.stdout,'data'),wait(3000).then(()=>{throw Error('Sunucu açılmadı')})]);
assert.match(await (await fetch(root)).text(),/Arkadaş maçı/);assert.equal((await fetch(root+'/solo.html')).status,200);
const a=await post('create',{name:'Ali',target:3},201);await post('start',a,409);const b=await post('join',{code:a.code,name:'Deniz'});assert.notEqual(a.i,b.i);await post('start',b,403);const s=await post('start',a);assert.equal(s.state.target,3);assert.equal(s.players.filter(Boolean).length,2);await post('join',{code:a.code,name:'Geç'},409);
await wait(140);await post('sync',{...a,round:s.round,events:[{seq:1,k:'shot',p:.8}]});await post('sync',{...b,round:s.round,x:1});await wait(130);const u=await post('sync',{...a,round:s.round});const v=await post('sync',{...b,round:s.round});assert.equal(u.ack,1);assert.equal(v.state.ball.by,0);assert.equal(v.state.ball.kind,'shot');assert(v.state.ps[b.i].x>s.state.ps[b.i].x+8);assert(Math.abs(u.state.ps[b.i].x-v.state.ps[b.i].x)<20);assert.deepEqual(u.state.ps.map(p=>p.score),v.state.ps.map(p=>p.score));
await post('leave',a);await wait(30);assert.equal((await post('sync',b)).host,true);await post('leave',b);await post('sync',b,404);
const make=require('./game.cjs');const game=make(['A','B',null,null,null],3);const st=game.state();Object.assign(st.ball,{x:404,y:523,vx:400,vy:400,last:0,by:0,kind:'pass'});game.step(.01);assert(st.ball.vx<0&&st.ball.vy<0);assert.equal(st.ball.last,0);Object.assign(st.ball,{x:180,y:68,vx:0,vy:-600,by:0,last:0,kind:'shot'});game.step(.01);assert.equal(st.ps[st.goalie].score,1);console.log('PASS: two clients, room permissions, shared shot/movement/score, host transfer, rebounds and keeper scoring');
}finally{child.kill()}})().catch(e=>{console.error(e);process.exitCode=1});

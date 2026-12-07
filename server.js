'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const G=require('./public/game.js');
const rooms=new Map();const TTL=24*60*60*1000, MAX=2000;
const token=()=>crypto.randomBytes(24).toString('hex');
const code=()=>crypto.randomBytes(8).toString('hex').toUpperCase();
const error=(status,message)=>Object.assign(new Error(message),{status});
function respond(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));}
async function body(req){let data='';for await(const chunk of req){data+=chunk;if(data.length>8192)throw error(413,'Request too large.');}try{return JSON.parse(data||'{}');}catch{throw error(400,'Invalid request.');}}
function getRoom(id){const r=rooms.get(id);if(!r)throw error(404,'Room not found or expired. Create a new room.');return r;}
function authenticate(r,req){const key=req.headers.authorization?.replace(/^Bearer /,'');const p=['X','O'].find(p=>r.tokens[p]&&r.tokens[p]===key);if(!p)throw error(403,'Invalid player session.');r.seen[p]=Date.now();r.touched=Date.now();return p;}
function snapshot(r,p){return {roomId:r.id,me:p,state:r.state,rev:r.rev,joined:!!r.tokens.O,opponentOnline:!!r.tokens[G.other(p)]&&Date.now()-r.seen[G.other(p)]<12000,rematch:[...r.rematch]};}
function cleanup(){for(const [id,r] of rooms)if(Date.now()-r.touched>TTL)rooms.delete(id);}
const rate=new Map();function limit(req){const ip=req.socket.remoteAddress;const now=Date.now();let entry=rate.get(ip);if(!entry||now-entry.start>60000){entry={start:now,n:0};rate.set(ip,entry);}if(++entry.n>120)throw error(429,'Too many room requests. Try again in a minute.');}
setInterval(()=>{cleanup();for(const [k,v] of rate)if(Date.now()-v.start>60000)rate.delete(k);},60000).unref();
const files={'/':['index.html','text/html; charset=utf-8'],'/game.js':['game.js','application/javascript; charset=utf-8'],'/client.js':['client.js','application/javascript; charset=utf-8']};
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');const route=url.pathname;
if(req.method==='GET'&&route==='/health'){return respond(res,200,{ok:true});}
if(req.method==='GET'&&files[route]){const [f,type]=files[route];res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});return res.end(fs.readFileSync(path.join(__dirname,'public',f)));}
if(req.method==='POST'&&route==='/api/rooms'){limit(req);cleanup();if(rooms.size>=MAX)throw error(503,'Server is busy. Try again later.');let id;do{id=code();}while(rooms.has(id));const r={id,tokens:{X:token(),O:null},seen:{X:Date.now(),O:0},state:G.newState(),rev:0,touched:Date.now(),rematch:new Set()};rooms.set(id,r);return respond(res,201,{...snapshot(r,'X'),token:r.tokens.X});}
const m=route.match(/^\/api\/rooms\/([A-F0-9]{16})\/(join|state|move|rematch)$/);if(!m)throw error(404,'Not found.');const [,id,action]=m;const r=getRoom(id);
if(action==='join'&&req.method==='POST'){limit(req);if(r.tokens.O)throw error(409,'This room already has two players.');r.tokens.O=token();r.seen.O=Date.now();r.touched=Date.now();r.rev++;return respond(res,200,{...snapshot(r,'O'),token:r.tokens.O});}
const p=authenticate(r,req);
if(action==='state'&&req.method==='GET')return respond(res,200,snapshot(r,p));
if(req.method!=='POST')throw error(405,'Method not allowed.');const data=await body(req);if(!data||typeof data!=='object'||Array.isArray(data))throw error(400,'Invalid request.');if(!r.tokens.O)throw error(409,'Wait for your opponent to join.');if(data.rev!==r.rev)throw error(409,'Game updated. Please try again.');
if(action==='move'){if(r.state.player!==p||!G.allowed(r.state,data.b,data.c))throw error(409,'That move is not allowed.');G.play(r.state,data.b,data.c);r.rev++;return respond(res,200,snapshot(r,p));}
if(action==='rematch'){r.rematch.add(p);if(r.rematch.size===2){r.state=G.newState();r.rematch.clear();}r.rev++;return respond(res,200,snapshot(r,p));}
throw error(404,'Not found.');}catch(e){if(!res.headersSent)respond(res,e.status||500,{error:e.status?e.message:'Server error.'});else res.end();if(!e.status)console.error(e);}});
server.listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log('Territory Online listening on '+server.address().port));

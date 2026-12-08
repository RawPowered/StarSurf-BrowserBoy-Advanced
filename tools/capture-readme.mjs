import {spawn} from 'node:child_process';
import {mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const root=resolve(import.meta.dirname,'..'),out=resolve(root,'dist/readme-captures'),profile=await mkdtemp(join(tmpdir(),'starsurf-capture-'));
await mkdir(out,{recursive:true});
const server=spawn(process.execPath,[join(root,'tools/serve.mjs')],{stdio:'inherit',env:{...process.env,PORT:'4173'}});
const chrome=spawn(process.env.CHROME_BIN||'google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--no-first-run','--no-default-browser-check','--window-size=1280,720','--remote-debugging-port=9222','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','inherit']});
let ws;
async function until(fn,ms=30000){const end=Date.now()+ms;while(Date.now()<end){try{const v=await fn();if(v)return v;}catch{}await sleep(250);}throw Error('Timed out waiting for browser state');}
try{
 const target=await until(async()=>{const pages=await (await fetch('http://127.0.0.1:9222/json/list')).json();return pages.find(p=>p.type==='page');});
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((res,rej)=>{ws.addEventListener('open',res,{once:true});ws.addEventListener('error',rej,{once:true});});let seq=0;const pending=new Map();
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}});
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const evaluate=async expression=>(await cdp('Runtime.evaluate',{expression,returnByValue:true})).result.value;
 const click=async id=>{const r=await evaluate("(()=>{const r=document.getElementById("+JSON.stringify(id)+").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");await cdp('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...r});await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...r});};
 const key=async (code,key,kc,down)=>cdp('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code,key,windowsVirtualKeyCode:kc,nativeVirtualKeyCode:kc});
 const snap=async(name,expected)=>{const hud=await evaluate("({playing:document.body.classList.contains('playing'),garage:!document.getElementById('garage').hidden,score:document.getElementById('score').textContent,speed:document.getElementById('speed').textContent,hostiles:document.getElementById('hostiles').textContent,notice:document.getElementById('notice').textContent})");assert.ok(hud[expected],JSON.stringify(hud));const {data}=await cdp('Page.captureScreenshot',{format:'jpeg',quality:85,fromSurface:true,captureBeyondViewport:false});const bytes=Buffer.from(data,'base64');assert.ok(bytes.length>20000&&bytes[0]===255&&bytes[1]===216);await writeFile(join(out,name+'.jpg'),bytes);console.log('CAPTURE '+name+' '+JSON.stringify(hud)+' '+bytes.length+' bytes');for(let i=0;i<data.length;i+=3000)console.log('READ_ME_JPG '+name+' '+data.slice(i,i+3000));};
 await cdp('Page.enable');await cdp('Page.bringToFront');await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await cdp('Page.navigate',{url:'http://127.0.0.1:4173/'});
 await until(()=>evaluate("!!document.getElementById('play')&&document.getElementById('bankBalance').textContent==='100'"));
 await click('play');await until(()=>evaluate("document.body.classList.contains('playing')&&!!document.querySelector('#canvas canvas')"),60000);
 await key('Space',' ',32,true);await key('KeyX','x',88,true);await sleep(3200);await snap('flight-and-fire','playing');
 await key('KeyX','x',88,false);await key('KeyD','d',68,true);await sleep(900);await key('KeyD','d',68,false);await key('ShiftLeft','Shift',16,true);await sleep(2500);await snap('boost-and-combat','playing');await key('ShiftLeft','Shift',16,false);await key('Space',' ',32,false);
 await key('KeyU','u',85,true);await key('KeyU','u',85,false);await until(()=>evaluate("!document.getElementById('garage').hidden"));await sleep(400);await snap('starship-garage','garage');
}finally{ws?.close();chrome.kill();server.kill();await sleep(500);await rm(profile,{recursive:true,force:true}).catch(()=>{});}

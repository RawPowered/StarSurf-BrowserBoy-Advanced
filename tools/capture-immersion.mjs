import {spawn} from 'node:child_process';
import {mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const root=resolve(import.meta.dirname,'..'),out=resolve(root,'dist/immersion-captures'),profile=await mkdtemp(join(tmpdir(),'starsurf-capture-'));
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
 const snap=async(name,view)=>{const hud=await evaluate("({playing:document.body.classList.contains('playing'),cockpit:document.body.classList.contains('cockpit-view'),view:document.getElementById('viewStatus').textContent,speed:document.getElementById('speed').textContent,score:document.getElementById('score').textContent,quality:document.getElementById('graphicsStatus').textContent})");assert.equal(hud.playing,true);assert.equal(hud.cockpit,view==='COCKPIT');assert.equal(hud.view,view);const {data}=await cdp('Page.captureScreenshot',{format:'jpeg',quality:88,fromSurface:true,captureBeyondViewport:false});const bytes=Buffer.from(data,'base64');assert.ok(bytes.length>20000&&bytes[0]===255&&bytes[1]===216);await writeFile(join(out,name+'.jpg'),bytes);console.log('IMMERSION_CAPTURE '+name+' '+JSON.stringify(hud));for(let i=0;i<data.length;i+=3000)console.log('READ_ME_JPG '+name+' '+data.slice(i,i+3000));};
 await cdp('Page.enable');await cdp('Page.bringToFront');await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await cdp('Page.navigate',{url:'http://127.0.0.1:4173/'});
 await until(()=>evaluate("!!document.getElementById('play')&&document.getElementById('bankBalance').textContent==='100'"));
 await click('play');await until(()=>evaluate("document.body.classList.contains('playing')&&!!document.querySelector('#canvas canvas')"),60000);
 await key('KeyB','b',66,true);await key('KeyB','b',66,false);await until(()=>evaluate("document.body.classList.contains('cockpit-view')&&document.getElementById('viewStatus').textContent==='COCKPIT'"));await key('Space',' ',32,true);await sleep(1800);await key('Space',' ',32,false);await snap('cockpit-live','COCKPIT');
 await click('viewToggle');await until(()=>evaluate("!document.body.classList.contains('cockpit-view')&&document.getElementById('viewStatus').textContent==='CHASE'"));await snap('chase-live','CHASE');
 await cdp('Page.navigate',{url:'http://127.0.0.1:4173/?visual=cockpit'});await until(()=>evaluate("document.documentElement.dataset.visual==='ready'&&!!document.getElementById('visualFrame')"),65000);await sleep(500);await snap('cockpit-fleet-showcase','COCKPIT');console.log('IMMERSION_UI_PASS');
}finally{ws?.close();chrome.kill();server.kill();await sleep(500);await rm(profile,{recursive:true,force:true}).catch(()=>{});}

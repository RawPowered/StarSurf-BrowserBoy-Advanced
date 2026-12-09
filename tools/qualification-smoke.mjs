import {spawn,spawnSync,execFileSync} from 'node:child_process';import assert from 'node:assert/strict';import {resolve} from 'node:path';import {mkdir,writeFile} from 'node:fs/promises';
const root=resolve(import.meta.dirname,'..'),server=spawn(process.execPath,[resolve(root,'tools/serve.mjs')],{stdio:['ignore','pipe','inherit'],env:{...process.env,PORT:'4173'}});
try{
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('Server did not start')),5000);server.stdout.once('data',()=>{clearTimeout(t);res();});server.once('error',rej);});
 const chrome=process.env.CHROME_BIN||'google-chrome',args=['--headless','--enable-logging=stderr','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--window-size=1280,720','--virtual-time-budget=95000','--dump-dom','http://127.0.0.1:4173/?qualify=1'];
 const result=spawnSync(chrome,args,{encoding:'utf8',timeout:150000,maxBuffer:8*1024*1024});
 if(result.error)throw result.error;assert.equal(result.status,0);const html=result.stdout;console.log(html.slice(0,6500));
 assert.ok(html.includes('data-qualification="pass"'),'Integrated runtime qualification failed: '+html.slice(0,2000));
 assert.ok(!/THREE\.WebGLProgram: Shader Error|VALIDATE_STATUS false|GL_INVALID_OPERATION.*draw/i.test(result.stderr||''),'WebGL shader/program error: '+(result.stderr||'').slice(-3000));
 const match=html.match(/data-qualification-evidence="([^"]*)"/);assert.ok(match,'Missing runtime evidence');
 const evidence=JSON.parse(match[1].replaceAll('&quot;','"').replaceAll('&amp;','&'));
 assert.equal(evidence.passed,true);assert.equal(evidence.rounds,12);assert.equal(evidence.scriptedKills,288);assert.equal(evidence.forcedRebases,4);
 const commit=process.env.GITHUB_SHA||execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),browser=execFileSync(chrome,['--version'],{encoding:'utf8'}).trim();
 const out=resolve(root,'dist/qualification');await mkdir(out,{recursive:true});await writeFile(resolve(out,'runtime.json'),JSON.stringify({commit,browser,renderer:'SwiftShader headless',...evidence},null,2)+'\n');
 console.log('Integrated qualification receipt: '+JSON.stringify({steps:evidence.steps,frames:evidence.frames,peaks:evidence.peaks,sceneNodes:evidence.sceneNodes,peakDrawCalls:evidence.peakDrawCalls,peakTriangles:evidence.peakTriangles}));
}finally{server.kill();}

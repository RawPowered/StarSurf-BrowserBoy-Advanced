import {deadzone,clamp} from '../engine/core.js';
export class Actions {
 constructor(){this.keys=new Set();this.usedPad=false;this.enabled=false;this.pad=null;this.onDown=e=>{if(!this.enabled||e.ctrlKey||e.metaKey||e.altKey||['INPUT','SELECT','TEXTAREA','BUTTON'].includes(e.target?.tagName))return;if(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','KeyR','KeyF','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)){e.preventDefault();this.keys.add(e.code);this.usedPad=false;}};this.onUp=e=>this.keys.delete(e.code);window.addEventListener('keydown',this.onDown);window.addEventListener('keyup',this.onUp);}
 clear(){this.keys.clear();this.usedPad=false;}
 dispose(){window.removeEventListener('keydown',this.onDown);window.removeEventListener('keyup',this.onUp);this.clear();}
 getPad(){return Array.from(navigator.getGamepads?.()??[]).find(p=>p?.connected&&p.mapping==='standard')??null;}
 read(){const k=(...codes)=>codes.some(c=>this.keys.has(c))?1:0;const p=this.getPad();this.pad=p;const a=p?.axes??[];const b=p?.buttons??[];const ax=i=>deadzone(a[i]??0);const padActive=Array.from(a).some(v=>Math.abs(v)>.2)||Boolean(b[0]?.pressed);if(padActive)this.usedPad=true;return {pitch:clamp(k('KeyW','ArrowUp')-k('KeyS','ArrowDown')-ax(1),-1,1),yaw:clamp(k('KeyA','ArrowLeft')-k('KeyD','ArrowRight')-ax(0),-1,1),roll:clamp(k('KeyQ')-k('KeyE')-ax(2),-1,1),throttle:clamp(k('KeyR')-k('KeyF')-ax(3),-1,1),boost:Boolean(k('ShiftLeft','ShiftRight')||b[0]?.pressed),controller:this.usedPad&&Boolean(p)};}
}

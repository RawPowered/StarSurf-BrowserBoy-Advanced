import {clamp} from '../engine/core.js';
import {mapPad,padActivity} from './mapping.js';
const flightKeys=new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','KeyR','KeyF','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyX','KeyC','KeyZ','KeyV']);
export class Actions {
 constructor(settings={}){this.settings=settings;this.keys=new Set();this.usedPad=false;this.enabled=false;this.pad=null;this.onDown=e=>{if(!this.enabled||e.ctrlKey||e.metaKey||e.altKey||['INPUT','SELECT','TEXTAREA','BUTTON'].includes(e.target?.tagName))return;if(flightKeys.has(e.code)){e.preventDefault();this.keys.add(e.code);this.usedPad=false;}};this.onUp=e=>this.keys.delete(e.code);window.addEventListener('keydown',this.onDown);window.addEventListener('keyup',this.onUp);}
 clear(){this.keys.clear();this.usedPad=false;}
 dispose(){window.removeEventListener('keydown',this.onDown);window.removeEventListener('keyup',this.onUp);this.clear();}
 getPad(){return Array.from(navigator.getGamepads?.()??[]).find(p=>p?.connected&&p.mapping==='standard')??null;}
 read(){const k=(...codes)=>codes.some(c=>this.keys.has(c))?1:0;const p=this.getPad();this.pad=p;if(this.keys.size)this.usedPad=false;else if(padActivity(p))this.usedPad=true;const a=mapPad(this.usedPad?p:null,this.settings);return {pitch:clamp(k('KeyW','ArrowUp')-k('KeyS','ArrowDown')+a.pitch,-1,1),yaw:clamp(k('KeyA','ArrowLeft')-k('KeyD','ArrowRight')+a.yaw,-1,1),roll:clamp(k('KeyQ')-k('KeyE')+a.roll,-1,1),throttle:clamp(k('KeyR')-k('KeyF')+a.throttle,-1,1),precision:Boolean(k('KeyZ')||a.precision),cycleWeapon:Boolean(k('KeyV')||a.cycleWeapon),boost:Boolean(k('ShiftLeft','ShiftRight')||a.boost),primary:Boolean(k('Space')||a.primary),secondary:Boolean(k('KeyX')||a.secondary),evade:Boolean(k('KeyC')||a.evade),controller:this.usedPad&&Boolean(p)};}
}

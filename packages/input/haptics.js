const EFFECTS=Object.freeze({pulse:[1,45,.06,.20],hit:[2,65,.16,.36],boost:[3,130,.30,.14],missile:[4,125,.44,.32],heavy:[5,175,.63,.42],pickup:[2,75,.12,.45],shield:[6,120,.42,.66],hull:[7,210,.76,.48],collision:[8,240,.90,.52],defeat:[9,300,.92,.85]});
const clamp=v=>Math.max(0,Math.min(1,Number.isFinite(v)?v:0));
export class Haptics {
 constructor(){this.pending=null;this.actuator=null;this.remaining=0;this.priority=0;this.played=0;}
 emit(name){const e=EFFECTS[name];if(e&&(!this.pending||e[0]>=this.pending[0]))this.pending=e;}
 stop(){const a=this.actuator;this.actuator=null;this.pending=null;this.remaining=0;this.priority=0;try{if(a?.reset)Promise.resolve(a.reset()).catch(()=>{});}catch{}}
 update(pad,dt,enabled=true,strength=1){const a=enabled&&strength>0?pad?.vibrationActuator:null;if(!a||typeof a.playEffect!=='function'||(Array.isArray(a.effects)&&a.effects.length&&!a.effects.includes('dual-rumble'))){if(this.actuator)this.stop();else this.pending=null;return false;}if(this.actuator&&this.actuator!==a)this.stop();this.actuator=a;this.remaining=Math.max(0,this.remaining-dt*1000);const e=this.pending;this.pending=null;if(!e||this.remaining>0&&e[0]<=this.priority)return false;this.priority=e[0];this.remaining=Math.max(75,e[1]);try{Promise.resolve(a.playEffect('dual-rumble',{startDelay:0,duration:e[1],strongMagnitude:clamp(e[2]*strength),weakMagnitude:clamp(e[3]*strength)})).catch(()=>{});this.played++;return true;}catch{return false;}}
}

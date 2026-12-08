import {deadzone,clamp} from '../engine/core.js';
export const button=(p,i)=>Boolean(p?.buttons?.[i]?.pressed||(p?.buttons?.[i]?.value??0)>.35);
export function radialStick(x,y,d=.16){x=Number.isFinite(x)?x:0;y=Number.isFinite(y)?y:0;const l=Math.hypot(x,y);if(l<=d)return [0,0];const t=clamp((l-d)/(1-d),0,1),v=.38*t+.62*Math.pow(t,1.8);return [x/l*v,y/l*v];}
export function mapPad(p){const a=p?.axes??[],ax=i=>deadzone(Number.isFinite(a[i])?a[i]:0,.16),[x,y]=radialStick(a[0],a[1]);return {pitch:-y,yaw:-x,roll:clamp(-ax(2)+Number(button(p,4))-Number(button(p,5)),-1,1),throttle:-ax(3),precision:button(p,10),cycleWeapon:button(p,15),boost:button(p,0),primary:button(p,7)||button(p,2),secondary:button(p,6),evade:button(p,1),settings:button(p,3),pause:button(p,9),diagnostics:button(p,8)};}
export function padActivity(p){return Boolean(p&&((p.axes??[]).some(v=>Math.abs(v)>.19)||(p.buttons??[]).some(b=>b.pressed||b.value>.35)));}

import {deadzone,clamp} from '../engine/core.js';
export const button=(p,i)=>Boolean(p?.buttons?.[i]?.pressed||(p?.buttons?.[i]?.value??0)>.35);
export function mapPad(p){const a=p?.axes??[],ax=i=>deadzone(Number.isFinite(a[i])?a[i]:0,.19);return {pitch:-ax(1),yaw:-ax(0),roll:clamp(-ax(2)+Number(button(p,4))-Number(button(p,5)),-1,1),throttle:-ax(3),boost:button(p,0),primary:button(p,7)||button(p,2),secondary:button(p,6),evade:button(p,1),settings:button(p,3),pause:button(p,9),diagnostics:button(p,8)};}
export function padActivity(p){return Boolean(p&&((p.axes??[]).some(v=>Math.abs(v)>.19)||(p.buttons??[]).some(b=>b.pressed||b.value>.35)));}

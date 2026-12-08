import {SHIPS,ownsShip} from './ships.js';
import {COMPONENTS,COMPONENT_KEYS,FINISHES} from './components.js';
export const WINGS=Object.freeze([
 {id:'stock',name:'Factory wings',cost:0,desc:'Original hull-specific wing assembly.'},
 {id:'delta',name:'Delta Strike',cost:220,desc:'Swept triangular armor and inset luminous strips.'},
 {id:'talon',name:'Talon-X',cost:380,desc:'Forward-swept split wings with armored outer pods.'},
 {id:'razor',name:'Razor Stealth',cost:520,desc:'Compact clipped diamond wings and vertical fins.'}
].map(Object.freeze));
export const PAINT_CHANNELS=Object.freeze(['hull','wings','trim','engine','mount','exhaust']);
export const PAINTS=Object.freeze([null,'#c9d4dd','#232a36','#d14448','#2887c9','#2f9b82','#e0a13d','#955fbe','#e9e0cf']);
export const validPaint=v=>v===null||typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v);
const paints=()=>Object.fromEntries(PAINT_CHANNELS.map(k=>[k,null]));
export const defaultBuild=()=>({wing:'stock',...Object.fromEntries(COMPONENT_KEYS.map(k=>[k,'stock'])),paint:paints(),finish:'factory'});
export const freshWorkshop=()=>({owned:['stock'],parts:Object.fromEntries(COMPONENT_KEYS.map(k=>[k,['stock']])),builds:Object.fromEntries(SHIPS.map(s=>[s.id,defaultBuild()])),presets:Object.fromEntries(SHIPS.map(s=>[s.id,[null,null,null]]))});
function ownedList(list,catalog){if(!Array.isArray(list)||!list.includes('stock')||new Set(list).size!==list.length||list.some(id=>!catalog.some(p=>p.id===id)))throw Error('Invalid workshop ownership');return catalog.filter(p=>list.includes(p.id)).map(p=>p.id);}
function normalizeBuild(b,out){if(!b||!out.owned.includes(b.wing)||!b.paint||['hull','wings','trim'].some(k=>!validPaint(b.paint[k])))throw Error('Invalid workshop loadout');const result=defaultBuild();result.wing=b.wing;for(const k of COMPONENT_KEYS){const v=b[k]===undefined?'stock':b[k];if(!out.parts[k].includes(v))throw Error('Unowned component');result[k]=v;}for(const k of PAINT_CHANNELS){const v=b.paint[k]===undefined?null:b.paint[k];if(!validPaint(v))throw Error('Invalid paint');result.paint[k]=v===null?null:v.toLowerCase();}const f=b.finish===undefined?'factory':b.finish;if(!FINISHES.some(x=>x.id===f))throw Error('Invalid finish');result.finish=f;return result;}
export function decodeWorkshop(value){if(value===undefined)return freshWorkshop();if(!value||!value.builds)throw Error('Invalid workshop');const out=freshWorkshop();out.owned=ownedList(value.owned,WINGS);if(value.parts!==undefined){if(!value.parts)throw Error('Invalid component ownership');for(const k of COMPONENT_KEYS)out.parts[k]=ownedList(value.parts[k],COMPONENTS[k]);}for(const s of SHIPS){out.builds[s.id]=normalizeBuild(value.builds[s.id],out);if(value.presets!==undefined){const slots=value.presets?.[s.id];if(!Array.isArray(slots)||slots.length!==3)throw Error('Invalid build presets');out.presets[s.id]=slots.map(b=>b===null?null:normalizeBuild(b,out));}}return out;}
export function buildFor(profile,id){return profile?.workshop?.builds?.[id]??defaultBuild();}
export const buildSignature=b=>JSON.stringify(b??defaultBuild());
export function customize(profile,id,action){if(!ownsShip(profile,id))return {ok:false,reason:'HULL LOCKED',profile};const workshop=decodeWorkshop(profile.workshop),b=workshop.builds[id];let cost=0;const bad=reason=>({ok:false,reason,profile});
 if(action.kind==='wing'||action.kind==='part'){const key=action.kind==='wing'?'wing':action.channel;const catalog=key==='wing'?WINGS:COMPONENTS[key],owned=key==='wing'?workshop.owned:workshop.parts[key];if(!Array.isArray(catalog)||!Array.isArray(owned))return bad('UNKNOWN COMPONENT');const part=catalog.find(w=>w.id===action.value);if(!part)return bad('UNKNOWN COMPONENT');if(!owned.includes(part.id)){cost=part.cost;if(profile.credits<cost)return bad('NOT ENOUGH CREDITS');owned.push(part.id);const sorted=catalog.filter(p=>owned.includes(p.id)).map(p=>p.id);if(key==='wing')workshop.owned=sorted;else workshop.parts[key]=sorted;}b[key]=part.id;
 }else if(action.kind==='paint'&&PAINT_CHANNELS.includes(action.channel)&&validPaint(action.value))b.paint[action.channel]=action.value===null?null:action.value.toLowerCase();else if(action.kind==='finish'&&FINISHES.some(f=>f.id===action.value))b.finish=action.value;else if(action.kind==='reset'){b.paint=paints();b.finish='factory';}
 else if(['savePreset','loadPreset'].includes(action.kind)&&Number.isInteger(action.value)&&action.value>=0&&action.value<3){const slots=workshop.presets[id];if(action.kind==='savePreset')slots[action.value]=normalizeBuild(b,workshop);else{if(!slots[action.value])return bad('PRESET EMPTY');workshop.builds[id]=normalizeBuild(slots[action.value],workshop);}}
 else return bad('INVALID CUSTOMIZATION');
 if(cost===0&&JSON.stringify(workshop)===JSON.stringify(profile.workshop))return {ok:true,cost,profile};return {ok:true,cost,profile:{...profile,revision:profile.revision+1,credits:profile.credits-cost,workshop}};}

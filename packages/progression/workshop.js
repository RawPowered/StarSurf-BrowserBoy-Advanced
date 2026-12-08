import {SHIPS,ownsShip} from './ships.js';
export const WINGS=Object.freeze([
 {id:'stock',name:'Factory wings',cost:0,desc:'Original hull-specific wing assembly.'},
 {id:'delta',name:'Delta Strike',cost:220,desc:'Swept triangular armor and inset luminous strips.'},
 {id:'talon',name:'Talon-X',cost:380,desc:'Forward-swept split wings with armored outer pods.'},
 {id:'razor',name:'Razor Stealth',cost:520,desc:'Compact clipped diamond wings and vertical fins.'}
].map(Object.freeze));
export const PAINT_CHANNELS=Object.freeze(['hull','wings','trim']);
export const PAINTS=Object.freeze([null,'#c9d4dd','#232a36','#d14448','#2887c9','#2f9b82','#e0a13d','#955fbe','#e9e0cf']);
export const defaultBuild=()=>({wing:'stock',paint:{hull:null,wings:null,trim:null}});
export const freshWorkshop=()=>({owned:['stock'],builds:Object.fromEntries(SHIPS.map(s=>[s.id,defaultBuild()]))});
export function decodeWorkshop(value){if(value===undefined)return freshWorkshop();if(!value||!Array.isArray(value.owned)||!value.owned.includes('stock')||new Set(value.owned).size!==value.owned.length||value.owned.some(id=>!WINGS.some(w=>w.id===id))||!value.builds)throw Error('Invalid workshop ownership');const out=freshWorkshop();out.owned=WINGS.filter(w=>value.owned.includes(w.id)).map(w=>w.id);for(const s of SHIPS){const b=value.builds[s.id];if(!b||!out.owned.includes(b.wing)||!b.paint||PAINT_CHANNELS.some(k=>!PAINTS.includes(b.paint[k])))throw Error('Invalid workshop loadout');out.builds[s.id]={wing:b.wing,paint:Object.fromEntries(PAINT_CHANNELS.map(k=>[k,b.paint[k]]))};}return out;}
export function buildFor(profile,id){return profile?.workshop?.builds?.[id]??defaultBuild();}
export const buildSignature=b=>JSON.stringify(b??defaultBuild());
export function customize(profile,id,action){if(!ownsShip(profile,id))return {ok:false,reason:'HULL LOCKED',profile};const workshop=decodeWorkshop(profile.workshop),b=workshop.builds[id];let cost=0;if(action.kind==='wing'){const part=WINGS.find(w=>w.id===action.value);if(!part)return {ok:false,reason:'UNKNOWN WING',profile};if(!workshop.owned.includes(part.id)){cost=part.cost;if(profile.credits<cost)return {ok:false,reason:'NOT ENOUGH CREDITS',profile};workshop.owned=WINGS.filter(w=>w.id===part.id||workshop.owned.includes(w.id)).map(w=>w.id);}b.wing=part.id;}else if(action.kind==='paint'&&PAINT_CHANNELS.includes(action.channel)&&PAINTS.includes(action.value))b.paint[action.channel]=action.value;else if(action.kind==='reset')b.paint=defaultBuild().paint;else return {ok:false,reason:'INVALID CUSTOMIZATION',profile};if(cost===0&&JSON.stringify(workshop)===JSON.stringify(profile.workshop))return {ok:true,cost,profile};return {ok:true,cost,profile:{...profile,revision:profile.revision+1,credits:profile.credits-cost,workshop}};}

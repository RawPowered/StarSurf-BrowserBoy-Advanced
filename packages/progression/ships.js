export const SHIPS=Object.freeze([
 {id:'vanguard',name:'Vanguard-X',role:'MULTIROLE FIGHTER',cost:0,shield:100,hull:100,speed:1,steer:1,damage:1,radius:3.8,description:'Balanced starter fighter.'},
 {id:'spectre',name:'Spectre-R',role:'LIGHT INTERCEPTOR',cost:650,shield:80,hull:80,speed:1.24,steer:1.25,damage:.90,radius:3.4,description:'High acceleration and precision agility; lighter protection.'},
 {id:'bastion',name:'Bastion-M',role:'HEAVY ASSAULT',cost:1400,shield:145,hull:160,speed:.78,steer:.74,damage:1.18,radius:4.4,description:'Reinforced armor and stronger weapons; slower handling.'}
].map(Object.freeze));
export const shipSpec=id=>SHIPS.find(s=>s.id===id)??SHIPS[0];
export const ownsShip=(profile,id)=>id==='vanguard'||SHIPS.some(s=>s.id===id&&s.cost>0&&profile?.levels?.['ship_'+id]===1);
export function selectShip(profile,id){if(!ownsShip(profile,id))return {ok:false,reason:'SHIP LOCKED',profile};if(profile.selectedShip===id)return {ok:true,profile};return {ok:true,profile:{...profile,revision:profile.revision+1,selectedShip:id}};}

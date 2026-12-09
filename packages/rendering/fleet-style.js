// Legacy Corsair class indices remain stable; Aegis geometry is visual-only.
export const FLEET_MODEL_COUNT=9,MAX_FLEET_BATCHES=6,MAX_FLEET_TRIANGLES=16000;
export function fleetIndex(kind,faction,neutral=false){
 if(neutral)return 3;
 const k=Number.isInteger(kind)&&kind>=0&&kind<4?kind:0;
 return faction==='aegis'?5+k:(k===3?4:k);
}

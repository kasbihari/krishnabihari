import type { MindItem } from './content';
export const MAX_PLACEMENT_DISTANCE = .3;
export const MIN_ANCHOR_SEPARATION = .25;
export function computeAnchorMapping(items: readonly MindItem[], positions: Float32Array, bounds: number[]) {
 const particleToAnchor = new Map<number,number>(), anchorToParticle = new Map<number,number>(), anchorToItem = new Map<number,string>(), itemToAnchor = new Map<string,number>(), unmapped: string[] = [];
 const used = new Set<number>(), ids = new Set<string>();
 // IDs survive array reorder/addition. Sorting makes collision resolution deterministic.
 const ordered = [...items].sort((a,b)=>a.anchorId-b.anchorId);
 const spanX = (bounds[2]-bounds[0])*4.4/(bounds[2]-bounds[0]+1), spanY = (bounds[3]-bounds[1])*4.4/(bounds[2]-bounds[0]+1);
 for(const item of ordered) {
  if(!Number.isSafeInteger(item.anchorId)||item.anchorId<1||used.has(item.anchorId)||ids.has(item.id)) throw new Error('Duplicate or invalid published anchor identity');
  used.add(item.anchorId); ids.add(item.id); anchorToItem.set(item.anchorId,item.id); itemToAnchor.set(item.id,item.anchorId);
  const tx=(item.particleAnchor[0]-.5)*spanX, ty=(.5-item.particleAnchor[1])*spanY;
  let best=-1, distance=MAX_PLACEMENT_DISTANCE**2;
  for(let i=0;i<positions.length/3;i++) {
   if(particleToAnchor.has(i)) continue;
   const x=positions[i*3], y=positions[i*3+1], d=(x-tx)**2+(y-ty)**2;
   if(d>distance) continue;
   let crowded=false;
   for(const j of particleToAnchor.keys()) if((x-positions[j*3])**2+(y-positions[j*3+1])**2<MIN_ANCHOR_SEPARATION**2) {crowded=true;break;}
   if(!crowded) {best=i;distance=d;}
  }
  if(best<0) unmapped.push(item.id); else {particleToAnchor.set(best,item.anchorId);anchorToParticle.set(item.anchorId,best);}
 }
 return {particleToAnchor,anchorToParticle,anchorToItem,itemToAnchor,unmapped};
}
export type AnchorMapping = ReturnType<typeof computeAnchorMapping>;
export function hitTestAnchors(x:number,y:number,positions:Float32Array,ids:readonly number[],radius:number):number|null {
 let hit:number|null=null, best=radius*radius;
 for(let i=0;i<ids.length;i++) { const d=(positions[i*2]-x)**2+(positions[i*2+1]-y)**2; if(d<best){best=d;hit=ids[i];} }
 return hit;
}

import { useEffect, useRef, useState } from 'react';
import type { Lang } from '../../i18n';
import { mindCopy } from '../../i18n/mind';
import { MIND_ITEMS, itemCopy } from '../../lib/mind/content';
import type { MindStore } from '../../lib/mind/state';
import { computeAnchorMapping, hitTestAnchors, type AnchorMapping } from '../../lib/mind/anchors';
import { createParticleLogo, type ParticleReview, type AnchorFrame } from '../../lib/particle-logo/engine';
import { subscribeTheme } from '../../lib/client/theme';
import { createPentagonNetwork } from './PentagonNetwork';
export interface MindSceneHandle { positions:Map<number,{x:number;y:number}>; controller?:ParticleReview; mapping?:AnchorMapping; }
export default function MindCanvas({store,lang,scene}:{store:MindStore;lang:Lang;scene:MindSceneHandle}) {
 const host=useRef<HTMLDivElement>(null),stage=useRef<HTMLDivElement>(null),network=useRef<HTMLCanvasElement>(null),debugCanvas=useRef<HTMLCanvasElement>(null),label=useRef<HTMLDivElement>(null);
 const buttons=useRef(new Map<number,HTMLButtonElement>()), langRef=useRef(lang);langRef.current=lang;
 const [mapped,setMapped]=useState<number[]>([]),[error,setError]=useState(false);
 useEffect(()=>{
  let dead=false,destroy:(()=>void)|undefined,controller:ParticleReview|undefined,mapping:AnchorMapping|undefined,ids:readonly number[]=[],positions:Float32Array=new Float32Array(0);
  const pointer={x:-10000,y:-10000,dirty:false},lastDOM=new Map<number,{x:number;y:number}>();
  const lines=createPentagonNetwork(network.current!);const target=host.current!,root=stage.current!;
  const isDebug=new URLSearchParams(location.search).get('anchorDebug')==='1';
  const debug=debugCanvas.current!.getContext('2d')!;
  function updateTheme(){const color=getComputedStyle(root).getPropertyValue('--text').trim()||'#f3ece6';lines.setInk(color);controller?.setInk(color);}
  const untheme=subscribeTheme(updateTheme);
  function sync(){if(!controller||!mapping)return;const s=store.getSnapshot();const select=mapping.itemToAnchor.get(s.selectedItem||'')??-1,hover=mapping.itemToAnchor.get(s.hoveredItem||'')??-1;controller.setActiveAnchor(ids.includes(select)?select:-1);controller.setHoverAnchor(ids.includes(hover)?hover:-1);lines.setSelected(!!s.selectedItem);}
  const unsub=store.subscribe(sync);
  function hover(){const hit=hitTestAnchors(pointer.x,pointer.y,positions,ids,innerWidth<600?36:innerWidth<1024?30:24);const id=hit===null?null:mapping?.anchorToItem.get(hit)||null;const item=id?MIND_ITEMS.find(i=>i.id===id):null;store.hover(item&&(!store.getSnapshot().activeFilter||item.category===store.getSnapshot().activeFilter)?id:null);}
  function move(e:PointerEvent){const rect=root.getBoundingClientRect();pointer.x=e.clientX-rect.left;pointer.y=e.clientY-rect.top;pointer.dirty=true;if(matchMedia('(prefers-reduced-motion: reduce)').matches||controller?.getState().frozen)hover();}
  function leave(){pointer.x=pointer.y=-10000;pointer.dirty=false;store.hover(null);}
  function click(e:MouseEvent){if((e.target as HTMLElement).closest('button'))return;move(e as unknown as PointerEvent);hover();const id=store.getSnapshot().hoveredItem;if(id)store.select(id);else if(store.getSnapshot().overlay!=='none')store.close();}
  root.addEventListener('pointermove',move,{passive:true});root.addEventListener('pointerleave',leave);root.addEventListener('click',click);
  function ready(){if(dead||!controller)return;mapping=computeAnchorMapping(MIND_ITEMS,controller.getPositions(),controller.getState().sourceBounds as number[]);scene.mapping=mapping;ids=[...mapping.anchorToParticle.keys()].sort((a,b)=>a-b);const targetPositions=controller.getPositions();lastDOM.clear();setMapped([...ids].sort((a,b)=>{const i=mapping!.anchorToParticle.get(a)!*3,j=mapping!.anchorToParticle.get(b)!*3;return targetPositions[j+1]-targetPositions[i+1]||targetPositions[i]-targetPositions[j];}));controller.setAnchors(mapping.particleToAnchor);setError(false);root.classList.add('is-ready');updateTheme();sync();document.getElementById('kb-preloader')?.setAttribute('data-done','true');}
  createParticleLogo(target,{source:'/images/particle-logo/source.png',responsiveViewport:true,monochrome:true,formationDuration:2.8,
   onController(value){if(dead)return;controller=value;scene.controller=value;},onReady:ready,
   onError(){if(dead)return;setError(true);setMapped([]);root.classList.remove('is-ready');if(root.contains(document.activeElement))document.querySelector<HTMLButtonElement>('[data-explore-trigger]')?.focus();},
   onTick(frame:AnchorFrame){
    if(dead)return;positions=frame.positions;ids=frame.ids;
    lines.draw(frame.elapsed,frame.width,frame.height,frame.motion,pointer);
    const rect=root.getBoundingClientRect();
    for(let i=0;i<ids.length;i++) {
     const id=ids[i],x=positions[i*2],y=positions[i*2+1];scene.positions.set(id,{x:x+rect.left,y:y+rect.top});
     const button=buttons.current.get(id),last=lastDOM.get(id);const valid=x>=0&&x<=frame.width&&y>=0&&y<=frame.height;
     if(button&&valid&&(!last||Math.abs(x-last.x)>2||Math.abs(y-last.y)>2)){button.style.transform=`translate(${x}px,${y}px)`;lastDOM.set(id,{x,y});}
    }
    if(pointer.dirty||(pointer.x>-1000&&store.getSnapshot().hoveredItem)){pointer.dirty=false;hover();}
    const hovered=store.getSnapshot().hoveredItem;
    if(label.current){const item=MIND_ITEMS.find(i=>i.id===hovered),id=item?.anchorId,index=id===undefined?-1:ids.indexOf(id);label.current.hidden=!item||store.getSnapshot().overlay!=='none';if(item&&index>=0){const text=itemCopy(item,langRef.current).title;if(label.current.textContent!==text)label.current.textContent=text;label.current.style.left=`${Math.max(130,Math.min(frame.width-130,positions[index*2]))}px`;label.current.style.top=`${Math.max(8,positions[index*2+1]-42)}px`;}}
    if(isDebug){const c=debugCanvas.current!;if(c.width!==frame.width||c.height!==frame.height){c.width=frame.width;c.height=frame.height;}debug.clearRect(0,0,c.width,c.height);debug.lineWidth=1;
     for(let i=0;i<ids.length;i++){const x=positions[i*2],y=positions[i*2+1];debug.strokeStyle='#f49378';debug.strokeRect(x-7,y-7,14,14);debug.strokeStyle='#86d8e3';debug.beginPath();debug.arc(frame.gpuPositions[i*2],frame.gpuPositions[i*2+1],4,0,Math.PI*2);debug.stroke();}
     debug.fillStyle=getComputedStyle(root).color;debug.font='13px serif';debug.fillText(`CPU square / GPU circle · Δ ${frame.parityError.toFixed(4)} px`,12,24);
    }
   }
  }).then(fn=>{if(dead)fn();else destroy=fn;}).catch(()=>{if(!dead){setError(true);document.getElementById('kb-preloader')?.setAttribute('data-done','true');}});
  return ()=>{dead=true;unsub();untheme();root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',leave);root.removeEventListener('click',click);destroy?.();lines.dispose();scene.positions.clear();scene.controller=undefined;};
 },[store,scene]);
 // React mounts the accessible targets after onReady. A still scene has no
 // next animation frame, so project once after mount (also after restoration).
 useEffect(()=>{
  if(!mapped.length||!scene.controller)return;
  scene.controller.seek(Number(scene.controller.getState().elapsed));
 },[mapped,scene]);
 function key(e:React.KeyboardEvent<HTMLButtonElement>,id:number) {
  const direction:Record<string,[number,number]>={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]};const d=direction[e.key];if(!d)return;e.preventDefault();
  const here=scene.positions.get(id);if(!here)return;let best=Infinity,next:number|undefined;
  for(const [other,p] of scene.positions){const dx=p.x-here.x,dy=p.y-here.y,dot=dx*d[0]+dy*d[1];if(other!==id&&dot>1){const cost=Math.hypot(dx,dy)+(Math.abs(dx*d[1]-dy*d[0]))*.5;if(cost<best){best=cost;next=other;}}}
  if(next!==undefined)buttons.current.get(next)?.focus();
 }
 return <div ref={stage} className="mind-stage" aria-label={mindCopy[lang].inside}>
  <canvas ref={network} className="mind-network" aria-hidden="true"/>
  <img className="mind-fallback" src="/images/logo-mark.svg" alt="" aria-hidden="true"/>
  <div ref={host} className="mind-particles"/>
  <div className="mind-anchor-layer">{mapped.map(id=>{const item=MIND_ITEMS.find(i=>i.anchorId===id)!;return <button key={id} data-anchor={id} ref={el=>{if(el)buttons.current.set(id,el);else buttons.current.delete(id);}} aria-label={itemCopy(item,lang).title} onFocus={()=>store.hover(item.id)} onBlur={()=>store.hover(null)} onKeyDown={e=>key(e,id)} onClick={()=>store.select(item.id)} className="mind-anchor"/>;})}</div>
  <div ref={label} className="mind-anchor-label" hidden/>
  <canvas ref={debugCanvas} className="mind-debug" aria-hidden="true"/>
  {error&&<p className="mind-fallback-note" role="status">{mindCopy[lang].fallback}</p>}
 </div>;
}

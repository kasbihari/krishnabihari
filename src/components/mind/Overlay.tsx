import { useEffect, useRef, type ReactNode, type CSSProperties } from 'react';
export default function Overlay({title,closeLabel,onClose,children,kind,position}:{title:string;closeLabel:string;onClose:()=>void;children:ReactNode;kind:string;position?:{x:number;y:number}}){
 const ref=useRef<HTMLDivElement>(null),close=useRef(onClose);close.current=onClose;
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;const dialog=ref.current!;
  const focusable=()=>Array.from(dialog.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input,textarea,select,[tabindex="0"]')).filter(e=>e.offsetParent!==null);
  dialog.focus();
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close.current();}if(e.key==='Tab'){const all=focusable();const first=all[0],last=all[all.length-1];if(!first){e.preventDefault();return;}if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialog)){e.preventDefault();last.focus();}else if(!e.shiftKey&&(document.activeElement===last||document.activeElement===dialog)){e.preventDefault();first.focus();}}};
  const outside=(e:PointerEvent)=>{const target=e.target as HTMLElement;if(!dialog.contains(target)&&!target.closest('.mind-stage, .v2-nav, .mind-chat-trigger, [data-explore-trigger]'))close.current();};
  document.addEventListener('keydown',key);document.addEventListener('pointerdown',outside);
  return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside);if(previous?.isConnected&&!previous.closest('[role="dialog"]'))previous.focus({preventScroll:true});else document.querySelector<HTMLButtonElement>('[data-explore-trigger]')?.focus({preventScroll:true});};
 },[]);
 let startY=0;
 const style:CSSProperties|undefined=position?{'--popup-x':`${position.x}px`,'--popup-y':`${position.y}px`} as CSSProperties:undefined;
 return <div className={`mind-overlay mind-overlay--${kind}`}><div ref={ref} style={style} className="mind-dialog" role="dialog" aria-modal="true" aria-labelledby="mind-dialog-title" tabIndex={-1}>
  <div className="mind-dialog-heading" onTouchStart={e=>{startY=e.touches[0].clientY;}} onTouchEnd={e=>{if(e.changedTouches[0].clientY-startY>80)onClose();}}><h2 id="mind-dialog-title">{title}</h2><button className="mind-close" onClick={onClose} aria-label={closeLabel}>×</button></div>
  <div className="mind-dialog-body">{children}</div>
 </div></div>;
}

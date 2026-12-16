import { ITEM_BY_ID } from './content';
export type OverlayKind = 'none' | 'explore' | 'contact' | 'popup' | 'chat' | 'identity';
export interface MindSnapshot { readonly state: 'idle' | 'exploration' | 'selection' | 'conversation'; readonly selectedItem: string | null; readonly hoveredItem: string | null; readonly activeFilter: string | null; readonly overlay: OverlayKind; }
export function createMindStore() {
 let snapshot: MindSnapshot = Object.freeze({state:'idle',selectedItem:null,hoveredItem:null,activeFilter:null,overlay:'none'});
 const listeners = new Set<() => void>();
 function change(patch: Partial<MindSnapshot>) { const next = {...snapshot,...patch}; if (Object.keys(next).every(k => next[k as keyof MindSnapshot] === snapshot[k as keyof MindSnapshot])) return; snapshot = Object.freeze(next); listeners.forEach(fn=>fn()); }
 const store = {
  getSnapshot: () => snapshot,
  subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; },
  hover(id: string | null) { if(id && !ITEM_BY_ID.has(id)) return; change({hoveredItem:id,state:snapshot.overlay==='none' ? (id ? 'exploration':'idle'):snapshot.state}); },
  select(id: string | null) { if(id && !ITEM_BY_ID.has(id)) return; change({selectedItem:id,hoveredItem:null,overlay:id?'popup':'none',state:id?'selection':'idle'}); },
  open(overlay: Exclude<OverlayKind,'popup'>) { change({overlay,selectedItem:null,hoveredItem:null,state:overlay==='chat'?'conversation':'idle'}); },
  close() { change({overlay:'none',selectedItem:null,hoveredItem:null,state:'idle'}); },
  setFilter(activeFilter: string | null) { change({activeFilter}); },
  home() { change({overlay:'none',selectedItem:null,hoveredItem:null,activeFilter:null,state:'idle'}); },
 };
 return store;
}
export type MindStore = ReturnType<typeof createMindStore>;

import {useEffect,useState,useSyncExternalStore} from 'react';
import {createMindStore} from '../../lib/mind/state';
import {ITEM_BY_ID} from '../../lib/mind/content';
import {useI18n} from '../../lib/client/i18n-store';
import {mindCopy} from '../../i18n/mind';
import {portfolioCopy} from '../../i18n/portfolio';
import type {ChatMessage} from '../../lib/mind/chat-adapter';
import MindCanvas,{type MindSceneHandle} from './MindCanvas';
import MindNav from './MindNav';
import ContentPopup from './ContentPopup';
import ExplorePanel from './ExplorePanel';
import ContactOverlay from './ContactOverlay';
import MindChat,{chatAdapter} from './MindChat';
import Overlay from './Overlay';
export default function MindApp(){
 const [store]=useState(createMindStore),snapshot=useSyncExternalStore(store.subscribe,store.getSnapshot,store.getSnapshot),{lang}=useI18n(),c=mindCopy[lang];
 const [scene]=useState<MindSceneHandle>(()=>({positions:new Map()}));const [paused,setPaused]=useState(false),[history,setHistory]=useState<ChatMessage[]>([]),[mounted,setMounted]=useState(true);
 const item=snapshot.selectedItem?ITEM_BY_ID.get(snapshot.selectedItem):undefined;
 useEffect(()=>{if(new URLSearchParams(location.search).get('inspect')!=='1')return;
  const api={getState:()=>({...store.getSnapshot(),mapped:scene.mapping?[...scene.mapping.anchorToParticle.keys()]:[],unmapped:scene.mapping?.unmapped||[],positions:[...scene.positions],chatAvailable:chatAdapter.isAvailable()}),store,unmount:()=>setMounted(false),remount:()=>setMounted(true)};
  (window as unknown as {__MIND__:typeof api}).__MIND__=api;return()=>{delete (window as unknown as {__MIND__?:typeof api}).__MIND__;};
 },[store,scene]);
 return <div className="mind-v2" id="home" data-overlay={snapshot.overlay}>
  <MindNav store={store}/>
  <div className="mind-heading"><h1>{c.inside}</h1><p>{c.intro}</p></div>
  {mounted&&<MindCanvas store={store} lang={lang} scene={scene}/>}
  <div className="mind-invitation"><p>{c.hint}</p><span>{c.keyboard}</span></div>
  <footer className="mind-bottom"><button onClick={()=>store.open('contact')}>{c.contact} ↗</button><button className="mind-motion" aria-pressed={paused} onClick={()=>{scene.controller?.freeze(!paused);setPaused(!paused);}}>{paused?c.resume:c.pause}</button><button className="mind-chat-trigger" onClick={()=>store.open('chat')}>{c.chat}<span aria-hidden="true"> ↗</span>{!chatAdapter.isAvailable()&&<span className="mind-offline-dot" aria-label={c.offline}/>}</button></footer>
  {snapshot.overlay==='popup'&&item&&<ContentPopup item={item} lang={lang} store={store} position={scene.positions.get(item.anchorId)}/>}
  {snapshot.overlay==='explore'&&<ExplorePanel lang={lang} store={store} snapshot={snapshot}/>}
  {snapshot.overlay==='contact'&&<ContactOverlay lang={lang} store={store}/>}
  {snapshot.overlay==='chat'&&<MindChat lang={lang} store={store} history={history} setHistory={setHistory}/>}
  {snapshot.overlay==='identity'&&<Overlay title={c.identity} kind="identity" closeLabel={c.close} onClose={store.close}><p className="mind-identity-name">Krishna Bihari</p>{portfolioCopy[lang].intro.map(p=><p key={p}>{p}</p>)}</Overlay>}
 </div>;
}

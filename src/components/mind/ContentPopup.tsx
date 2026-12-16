import type { Lang } from '../../i18n';
import { mindCopy } from '../../i18n/mind';
import { itemCopy, type MindItem } from '../../lib/mind/content';
import type { MindStore } from '../../lib/mind/state';
import Overlay from './Overlay';
export default function ContentPopup({item,lang,store,position}:{item:MindItem;lang:Lang;store:MindStore;position?:{x:number;y:number}}){
 const c=mindCopy[lang],copy=itemCopy(item,lang);
 return <Overlay title={copy.title} kind="popup" closeLabel={c.close} onClose={store.close} position={position}>
  <p className="mind-overline">{c[item.category]}{item.category==='projects'&&` / ${item.id==='ai-callbot'?c.private:item.id==='blackout'?c.progress:c.school}`}</p>
  <p className="mind-lead">{copy.description}</p>
  {copy.role&&<p className="mind-role">{copy.role}</p>}<p>{copy.detail}</p>
  {item.technologies.length>0&&<div className="mind-tech"><h3>{c.technology}</h3><p>{item.technologies.join(' · ')}</p></div>}
  <div className="mind-popup-actions">{item.link&&<a href={item.link} target="_blank" rel="noopener noreferrer">{c.source} ↗</a>}<button onClick={()=>store.open('explore')}>{c.more} ↗</button></div>
 </Overlay>;
}

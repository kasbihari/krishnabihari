import type {Lang} from '../../i18n';
import {mindCopy} from '../../i18n/mind';
import {CATEGORIES,MIND_ITEMS,itemCopy} from '../../lib/mind/content';
import type {MindStore,MindSnapshot} from '../../lib/mind/state';
import Overlay from './Overlay';
export default function ExplorePanel({lang,store,snapshot}:{lang:Lang;store:MindStore;snapshot:MindSnapshot}){const c=mindCopy[lang];return <Overlay title={c.explore} kind="explore" closeLabel={c.close} onClose={store.close}>
 <div className="mind-filters"><button aria-pressed={!snapshot.activeFilter} onClick={()=>store.setFilter(null)}>{c.all}</button>{CATEGORIES.map(category=><button key={category} aria-pressed={snapshot.activeFilter===category} onClick={()=>store.setFilter(category)}>{c[category]}</button>)}</div>
 {CATEGORIES.filter(category=>!snapshot.activeFilter||snapshot.activeFilter===category).map(category=><section className="mind-explore-group" key={category}><h3>{c[category]}</h3>{MIND_ITEMS.filter(i=>i.category===category).map(item=><button data-item={item.id} key={item.id} onClick={()=>store.select(item.id)}><span>{itemCopy(item,lang).title}</span><span aria-hidden="true">↗</span></button>)}</section>)}
 </Overlay>;}

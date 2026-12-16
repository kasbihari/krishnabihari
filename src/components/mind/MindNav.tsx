import {useEffect,useRef,useState} from 'react';
import {useI18n} from '../../lib/client/i18n-store';
import {mindCopy} from '../../i18n/mind';
import type {MindStore} from '../../lib/mind/state';
import ThemeSwitcher from '../ThemeSwitcher';
import LangSwitcher from '../LangSwitcher';
export default function MindNav({store}:{store:MindStore}){
 const {lang,t}=useI18n(),c=mindCopy[lang],[open,setOpen]=useState(false);const ref=useRef<HTMLDivElement>(null),mark=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(!open)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);mark.current?.focus();}};const outside=(e:PointerEvent)=>{if(!ref.current?.contains(e.target as Node))setOpen(false);};document.addEventListener('keydown',key);document.addEventListener('pointerdown',outside);return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside);};},[open]);
 const action=(fn:()=>void)=>{fn();setOpen(false);};
 return <header className="v2-nav">
  <div className="v2-menu" ref={ref} data-open={open}>
   <button className="v2-mark" ref={mark} onClick={()=>{store.close();setOpen(v=>!v);}} aria-label={c.menu} aria-expanded={open} aria-controls="mind-navigation"><img src="/images/logo-mark.svg" alt="" className="kb-logo-mark"/></button>
   <div id="mind-navigation" hidden={!open} className="v2-menu-panel"><nav aria-label={c.menu}>
    <button onClick={()=>action(store.home)}>{c.home}</button><button onClick={()=>action(()=>store.open('identity'))}>{c.identity}</button><button onClick={()=>action(()=>{store.setFilter('projects');store.open('explore');})}>{c.projects}</button><button onClick={()=>action(()=>{store.setFilter(null);store.open('explore');})}>{c.explore}</button><button onClick={()=>action(()=>store.open('contact'))}>{c.contact}</button>
   </nav><div className="v2-pickers"><ThemeSwitcher ariaLabel={t.nav.switchTheme} labels={{light:t.nav.themeLight,dark:t.nav.themeDark,system:t.nav.themeSystem}}/><LangSwitcher lang={lang} ariaLabel={t.nav.switchLanguage}/></div></div>
  </div>
  <button className="v2-name" onClick={store.home}>Krishna Bihari</button>
  <button className="v2-explore" data-explore-trigger onClick={()=>{setOpen(false);store.setFilter(null);store.open('explore');}}>{c.explore} <span aria-hidden="true">↗</span></button>
 </header>;
}

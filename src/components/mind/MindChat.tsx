import { useEffect,useState } from 'react';
import type { Lang } from '../../i18n';
import { mindCopy } from '../../i18n/mind';
import { sessionQuestions, type CuratedQuestion } from '../../lib/mind/questions';
import { createChatAdapter,type ChatMessage } from '../../lib/mind/chat-adapter';
import type { MindStore } from '../../lib/mind/state';
import Overlay from './Overlay';
export const chatAdapter=createChatAdapter();
export default function MindChat({store,lang,history,setHistory}:{store:MindStore;lang:Lang;history:ChatMessage[];setHistory:(m:ChatMessage[])=>void}){
 const c=mindCopy[lang],[questions,setQuestions]=useState<CuratedQuestion[]>([]),[input,setInput]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(false);
 const [abort]=useState(()=>new AbortController());
 useEffect(()=>{setQuestions(sessionQuestions());return()=>abort.abort();},[abort]);
 async function send(text:string){if(!text.trim()||busy)return;setError(false);if(!chatAdapter.isAvailable()){setError(true);return;}
  const messages=[...history,{role:'user' as const,content:text.trim().slice(0,2000)}];setHistory(messages);setBusy(true);setInput('');
  try{const answer=await chatAdapter.sendMessage(messages,abort.signal);if(!abort.signal.aborted)setHistory([...messages,{role:'assistant',content:answer}]);}catch{if(!abort.signal.aborted)setError(true);}finally{if(!abort.signal.aborted)setBusy(false);}
 }
 return <Overlay title={c.chat} kind="chat" closeLabel={c.close} onClose={store.close}>
  <p className="mind-overline">{chatAdapter.isAvailable()?c.live:c.offline}</p>
  {history.length>0&&<div className="mind-chat-history" aria-live="polite">{history.map((m,i)=><p key={i} data-role={m.role}>{m.content}</p>)}</div>}
  <h3>{c.questions}</h3><div className="mind-questions">{questions.map(q=><button key={q.index} data-question-item={q.relatedItemId} disabled={busy} onClick={()=>chatAdapter.isAvailable()?void send(c.question[q.index]):store.select(q.relatedItemId)}>{c.question[q.index]} <span aria-hidden="true">↗</span></button>)}</div>
  <form className="mind-chat-form" onSubmit={e=>{e.preventDefault();void send(input);}}><label htmlFor="mind-chat-input">{c.ask}</label><textarea id="mind-chat-input" maxLength={2000} rows={2} value={input} onChange={e=>setInput(e.target.value)} required/><button type="submit" disabled={busy}>{busy?c.thinking:c.send} ↗</button></form>
  {error&&<p role="status" className="mind-chat-feedback">{chatAdapter.isAvailable()?c.failure:c.unavailable}</p>}
  {chatAdapter.isAvailable()&&<p className="mind-note">{c.privacy}</p>}
 </Overlay>;
}

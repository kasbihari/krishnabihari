export interface ChatMessage {role:'user'|'assistant';content:string;}
/** External endpoint contract: POST {messages:[{role,content}]} -> {response:string}.
 * Configure PUBLIC_CHAT_ENDPOINT at build time (HTTPS or same-origin /path).
 * API credentials NEVER belong here. The endpoint operator must configure CORS
 * allowed origins, enforce real per-session/IP limits (e.g. 10/min), use only
 * verified public content as context, bound body size and avoid persistence/PII.
 * This client throttle is UX only, NOT security. No server is provisioned here.
 */
export function createChatAdapter(endpoint=import.meta.env.PUBLIC_CHAT_ENDPOINT||''){
 const valid=endpoint.startsWith('/')&&!endpoint.startsWith('//')||/^https:\/\//.test(endpoint)&&!new URL(endpoint).username&&!new URL(endpoint).password;
 let last=-Infinity;
 return {isAvailable:()=>!!endpoint&&valid,async sendMessage(messages:ChatMessage[],signal?:AbortSignal):Promise<string>{
  if(!endpoint||!valid)throw new Error('unavailable');
  if(Date.now()-last<3000)throw new Error('throttled');last=Date.now();
  const controller=new AbortController(),abort=()=>controller.abort();signal?.addEventListener('abort',abort,{once:true});const timer=setTimeout(abort,10000);
  try{const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:messages.slice(-20)}),signal:controller.signal,credentials:'omit'});if(!response.ok)throw new Error('unavailable');const data=await response.json();if(typeof data.response!=='string'||!data.response.trim())throw new Error('invalid-response');return data.response.slice(0,12000);}
  finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
 }};
}

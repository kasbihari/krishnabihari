import { MIND_ITEMS } from './content';
import { randomGenerator } from '../particle-logo/sample';
export interface CuratedQuestion { index:number; relatedItemId:string; }
const ids=['ai-callbot','blackout','budget-buddy','sdg-dashboard','ai-engineering','software-engineering','backend-architecture','automation'];
export function sessionQuestions():CuratedQuestion[]{
 let seed=1747;
 try {const saved=sessionStorage.getItem('mind-question-seed-v2');seed=saved?Number(saved):crypto.getRandomValues(new Uint32Array(1))[0];sessionStorage.setItem('mind-question-seed-v2',String(seed));}catch{/* Session-local fallback, no tracking. */}
 const random=randomGenerator(seed),published=new Set(MIND_ITEMS.map(i=>i.id));
 const questions=ids.filter(id=>published.has(id)).map(id=>({relatedItemId:id,index:ids.indexOf(id)+(random()>.5?8:0)}));
 for(let i=questions.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[questions[i],questions[j]]=[questions[j],questions[i]];}
 return questions;
}

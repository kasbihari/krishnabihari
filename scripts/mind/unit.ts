import assert from 'node:assert/strict';
import fs from 'node:fs';
import {MIND_ITEMS,itemCopy} from '../../src/lib/mind/content';
import {createMindStore} from '../../src/lib/mind/state';
import {computeAnchorMapping,MIN_ANCHOR_SEPARATION,hitTestAnchors} from '../../src/lib/mind/anchors';
import {sampleLogo} from '../../src/lib/particle-logo/sample';
import {equationBuffer,evaluatePosition} from '../../src/lib/particle-logo/position-equations';
import {sessionQuestions} from '../../src/lib/mind/questions';
const checks:{name:string;pass:boolean}[]=[];
function check(name:string,fn:()=>void){fn();checks.push({name,pass:true});console.log('PASS',name);}
const data=new Uint8ClampedArray(fs.readFileSync('/tmp/mind-source.rgba'));
check('Permanent numeric IDs and localized published content',()=>{assert.equal(new Set(MIND_ITEMS.map(i=>i.anchorId)).size,8);for(const i of MIND_ITEMS)for(const lang of ['en','nl','es'] as const)assert.ok(itemCopy(i,lang).title);});
for(const tier of [4800,6500,12000]){
 const s=sampleLogo(data,800,800,tier),m=computeAnchorMapping(MIND_ITEMS,s.positions,s.bounds);
 check(`All eight map uniquely at ${tier} tier within actual K bounds`,()=>{assert.deepEqual(m.unmapped,[]);assert.equal(m.particleToAnchor.size,8);for(const i of m.particleToAnchor.keys())for(const j of m.particleToAnchor.keys())if(i!==j)assert.ok(Math.hypot(s.positions[i*3]-s.positions[j*3],s.positions[i*3+1]-s.positions[j*3+1])>=MIN_ANCHOR_SEPARATION);});
 check(`Array reorder preserves full mapping at ${tier}`,()=>assert.deepEqual(computeAnchorMapping([...MIND_ITEMS].reverse(),s.positions,s.bounds),m));
 check(`Added unmappable item keeps IDs and Explore fallback at ${tier}`,()=>{const extra={...MIND_ITEMS[0],id:'test-unmapped',anchorId:999,particleAnchor:[20,20] as const};const next=computeAnchorMapping([extra,...MIND_ITEMS],s.positions,s.bounds);assert.deepEqual(next.particleToAnchor,m.particleToAnchor);assert.deepEqual(next.unmapped,['test-unmapped']);assert.equal(next.itemToAnchor.get('test-unmapped'),999);});
 check(`Duplicate IDs rejected at ${tier}`,()=>assert.throws(()=>computeAnchorMapping([...MIND_ITEMS,MIND_ITEMS[0]],s.positions,s.bounds)));
}
check('Immutable notifications on select switch and overlay exclusivity',()=>{const s=createMindStore();let calls=0;s.subscribe(()=>calls++);const before=s.getSnapshot();s.select('ai-callbot');const first=s.getSnapshot();s.select('blackout');assert.notEqual(first,s.getSnapshot());assert.equal(first.selectedItem,'ai-callbot');assert.equal(before.overlay,'none');s.open('chat');assert.equal(s.getSnapshot().selectedItem,null);s.open('explore');s.open('contact');assert.equal(s.getSnapshot().overlay,'contact');assert.equal(calls,5);assert.ok(Object.isFrozen(s.getSnapshot()));});
check('Hit test picks nearest dot, outside returns null',()=>{assert.equal(hitTestAnchors(11,10,new Float32Array([10,10,40,40]),[101,102],24),101);assert.equal(hitTestAnchors(100,10,new Float32Array([10,10]),[101],24),null);});
check('Curated session questions stable, unique, all public',()=>{const a=sessionQuestions(),b=sessionQuestions();assert.deepEqual(a,b);assert.equal(new Set(a.map(q=>q.index)).size,8);a.forEach(q=>assert.ok(MIND_ITEMS.some(i=>i.id===q.relatedItemId)));});
check('Shared instruction graph preserves original simultaneous GLSL position math',()=>{
 for(let k=0;k<300;k++){
  const v=equationBuffer();v.set([Math.sin(k)*2,Math.cos(k)*2,0,Math.sin(k*.7)*4,Math.cos(k*.3)*3,Math.sin(k*.2)*2,.35,.71,.2,k*.17,(k%30)/29,k%7===0?0:1,Math.sin(k)*1.9,Math.cos(k)*1.9,.8]);const out=new Float64Array(4);evaluatePosition(v,out);
  const delay=v[6]*.13+(v[1]+2.2)*.014,t=Math.max(0,Math.min(1,(v[10]-delay)/(1-delay))),ease=t*t*t*(t*(t*6-15)+10),arc=Math.sin(t*3.14159265)*(1-t);
  let x=v[3]*(1-ease)+v[0]*ease-v[4]*arc*.32,y=v[4]*(1-ease)+v[1]*ease+v[3]*arc*.32,z=v[5]*(1-ease)+v[2]*ease;
  z+=Math.sin(v[7]*6.283+v[9]*.28)*(1-ease)*.32*v[11];const dx=Math.sin(v[9]*.23+y*.7),dy=Math.cos(v[9]*.19+x*.65);x+=dx*(.07*(1-ease)+.0025*ease)*v[11];y+=dy*(.07*(1-ease)+.0025*ease)*v[11];z+=Math.sin(v[9]*.35+v[8]*6.283)*.018*ease*v[11];const ax=x-v[12],ay=y-v[13],d=Math.hypot(ax,ay),u=Math.min(1,d/.72),f=1-u*u*(3-2*u);x+=ax/Math.max(d,.025)*f*f*v[14]*.22*ease;y+=ay/Math.max(d,.025)*f*f*v[14]*.22*ease;z+=f*v[14]*.07*ease;
  assert.ok(Math.hypot(x-out[0],y-out[1],z-out[2])<1e-12);
 }
});
fs.mkdirSync('docs/v2',{recursive:true});fs.writeFileSync('docs/v2/unit-checks.json',JSON.stringify({checks},null,2));

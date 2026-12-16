"""Regression for fresh reduced-motion mounts/restoration plus changed UI bounds."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
out=Path(__file__).resolve().parents[2]/'docs/v2';checks=[];errors=[]
def check(name,passed,detail=''):
 checks.append(dict(name=name,pass_=bool(passed),detail=detail));print('PASS' if passed else 'FAIL',name,detail,flush=True)
def alignment(page):
 return page.evaluate('''() => {const s=window.__PARTICLE_LOGO__.getState(),r=document.querySelector('.mind-stage').getBoundingClientRect();return [...document.querySelectorAll('[data-anchor]')].map(b=>{const i=s.anchorIds.indexOf(Number(b.dataset.anchor)),box=b.getBoundingClientRect();return Math.hypot(box.x+box.width/2-r.x-s.anchorPositions[i*2],box.y+box.height/2-r.y-s.anchorPositions[i*2+1]);});}''')
with sync_playwright() as p:
 b=p.chromium.connect_over_cdp('http://127.0.0.1:9222');c=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce');q=c.new_page();q.on('pageerror',lambda e:errors.append(str(e)))
 q.goto('http://127.0.0.1:4321/?quality=low&inspect=1&anchorDebug=1');q.wait_for_function('window.__PARTICLE_LOGO__ && document.querySelectorAll("[data-anchor]").length===8');q.wait_for_timeout(150)
 a=alignment(q);check('Fresh reduced-motion keyboard targets match dots',max(a)<2,str(max(a)))
 q.locator('[data-anchor]').first.focus();q.keyboard.press('Enter');q.wait_for_timeout(100);check('Reduced-motion keyboard opens popup',q.locator('[role=dialog]').count()==1);q.keyboard.press('Escape');check('Reduced-motion focus restoration',q.evaluate("document.activeElement.matches('[data-anchor]')"))
 q.mouse.move(2,2);q.evaluate('document.activeElement.blur()');a=q.evaluate('window.__PARTICLE_LOGO__.getState().frame');q.wait_for_timeout(200);check('One-time redraw does not start animation',a==q.evaluate('window.__PARTICLE_LOGO__.getState().frame'))
 q.evaluate("window.loss=document.querySelector('.mind-particles canvas').getContext('webgl2').getExtension('WEBGL_lose_context');window.loss.loseContext()");q.wait_for_timeout(200);q.evaluate('window.loss.restoreContext()');q.wait_for_function('window.__PARTICLE_LOGO__.getState().lost===false && document.querySelectorAll("[data-anchor]").length===8');q.wait_for_timeout(150);a=alignment(q);check('Restored still targets match dots',max(a)<2,str(max(a)))
 q.evaluate('window.__MIND__.unmount()');q.wait_for_timeout(100);q.evaluate('window.__MIND__.remount()');q.wait_for_function('window.__PARTICLE_LOGO__ && document.querySelectorAll("[data-anchor]").length===8');q.wait_for_timeout(150);check('Remounted still targets match dots',max(alignment(q))<2)
 q.emulate_media(reduced_motion='no-preference');q.wait_for_timeout(250);check('Animation resumes on preference change',q.evaluate('window.__PARTICLE_LOGO__.getState().rafScheduled'))
 for width,height in [(390,844),(768,1024),(1440,900)]:
  q.set_viewport_size({'width':width,'height':height});q.wait_for_timeout(150)
  for item in ['ai-callbot','blackout']:
   q.evaluate('(id)=>window.__MIND__.store.select(id)',item);q.wait_for_timeout(50)
   rect=q.locator('[role=dialog]').bounding_box();check(f'{width}px {item} popup stays inside viewport',rect['x']>=0 and rect['y']>=0 and rect['x']+rect['width']<=width+1 and rect['y']+rect['height']<=height+1)
  q.evaluate("window.__MIND__.store.open('chat')");q.wait_for_timeout(100);q.locator('#mind-chat-input').scroll_into_view_if_needed();check(f'{width}px chat input reachable',q.locator('#mind-chat-input').is_visible());q.evaluate('window.__MIND__.store.home()')
 check('No page errors',not errors,str(errors));c.close()
 (out/'still-checks.json').write_text(json.dumps({'checks':[{'name':x['name'],'pass':x['pass_'],'detail':x['detail']} for x in checks]},indent=2))
 if not all(x['pass_'] for x in checks):raise SystemExit(1)

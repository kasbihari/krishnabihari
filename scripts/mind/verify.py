"""Focused v2 browser checks. Existing VM Chrome, local LOW; no real email."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, math
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'docs/v2';OUT.mkdir(exist_ok=True)
BASE='http://127.0.0.1:4321/?quality=low&inspect=1'
checks=[]; errors=[]
def check(name,condition,detail=''):
    checks.append({'name':name,'pass':bool(condition),'detail':detail});print(('PASS' if condition else 'FAIL'),name,detail,flush=True)
def shot(page,name):page.screenshot(path=str(OUT/(name+'.png')),caret='initial')
def state(page):return page.evaluate('window.__MIND__.getState()')
def particle(page):return page.evaluate('window.__PARTICLE_LOGO__.getState()')
def settle(page):page.wait_for_function('window.__MIND__ && window.__PARTICLE_LOGO__?.getState().anchorIds.length===8');page.evaluate('window.__PARTICLE_LOGO__.seek(8)');page.wait_for_timeout(350)
def home(page):page.evaluate('window.__MIND__.store.home()');page.mouse.move(3,3);page.wait_for_timeout(150)
with sync_playwright() as p:
 browser=p.chromium.connect_over_cdp('http://127.0.0.1:9222')
 context=browser.new_context(viewport={'width':1440,'height':900},color_scheme='dark')
 context.add_init_script("""(()=>{const raw=requestAnimationFrame.bind(window),cancel=cancelAnimationFrame.bind(window);window.__rafPending=new Set();window.requestAnimationFrame=fn=>{let id=raw(t=>{window.__rafPending.delete(id);fn(t)});window.__rafPending.add(id);return id};window.cancelAnimationFrame=id=>{window.__rafPending.delete(id);cancel(id)};})()""")
 page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 page.goto(BASE+'&anchorDebug=1');settle(page)
 check('Eight published anchors mapped',len(state(page)['mapped'])==8 and not state(page)['unmapped'])
 check('One WebGL renderer plus separate 2D network/debug',page.locator('.mind-particles canvas').count()==1)
 check('Exactly one visual RAF pending',page.evaluate('window.__rafPending.size')==1)
 parity=[]
 page.evaluate('window.__PARTICLE_LOGO__.freeze(true)')
 for t in [0,1.7,3.2,5.4,8]:
    page.evaluate('(t)=>window.__PARTICLE_LOGO__.seek(t)',t);s=particle(page);parity.append({'time':t,'error':s['parityError']});check('GPU/CPU formation parity '+str(t),math.isfinite(s['parityError']) and s['parityError']<.1,str(s['parityError']))
    if t==3.2:shot(page,'debug-formation')
 page.evaluate('window.__PARTICLE_LOGO__.freeze(false)');pt=state(page)['positions'][0][1];page.mouse.move(pt['x'],pt['y']);page.wait_for_timeout(600)
 s=particle(page);check('Repulsion active and GPU/CPU parity',s['force']>.5 and s['parityError']<.1,str(s['parityError']));shot(page,'debug-repulsion')
 check('Real pointer hover',state(page)['hoveredItem'] is not None)
 pt=state(page)['positions'][0][1];page.mouse.click(pt['x'],pt['y']);page.wait_for_timeout(150);check('Real dot selection',state(page)['overlay']=='popup')
 page.evaluate("window.__MIND__.store.select('blackout')");page.wait_for_timeout(100);check('Selection switch updates same overlay',page.locator('[role=dialog]').count()==1 and 'BLACKOUT' in page.locator('[role=dialog]').inner_text())
 page.keyboard.press('Escape');check('Escape closes popup',state(page)['overlay']=='none')
 home(page);page.locator('.mind-anchor').first.focus();focused=page.locator('.mind-anchor').first.get_attribute('aria-label');page.keyboard.press('Enter');page.wait_for_timeout(100);check('Keyboard selects anchor',page.locator('[role=dialog]').count()==1);page.keyboard.press('Escape');check('Keyboard focus restored',page.evaluate("document.activeElement.matches('.mind-anchor')"))
 page.keyboard.press('ArrowRight');check('Spatial arrow navigation',page.evaluate("document.activeElement.matches('.mind-anchor')"))
 home(page);page.locator('[data-explore-trigger]').click();check('All published items reachable through Explore',page.locator('[data-item]').count()==8)
 check('Only populated categories',page.locator('.mind-explore-group').count()==2)
 ids=page.locator('[data-item]').evaluate_all('(els)=>els.map(e=>e.dataset.item)')
 for id in ids:
    page.evaluate("window.__MIND__.store.setFilter(null);window.__MIND__.store.open('explore')");page.locator('[data-item="'+id+'"]').click();check('Explore opens '+id,state(page)['selectedItem']==id)
 home(page);page.locator('.mind-chat-trigger').click();qs=page.locator('[data-question-item]').evaluate_all('(els)=>els.map(e=>({id:e.dataset.questionItem,text:e.textContent}))');check('Offline questions public and unique',len(qs)==8 and len({q['id'] for q in qs})==8 and all(q['id'] in ids for q in qs))
 page.locator('#mind-chat-input').fill('A free text question');page.locator('.mind-chat-form button').click();check('Offline free text stays in chat with clear feedback',state(page)['overlay']=='chat' and page.locator('.mind-chat-feedback').is_visible() and page.locator('.mind-chat-history').count()==0)
 related=qs[0]['id'];page.locator('[data-question-item]').first.click();check('Offline curated question opens matching popup, no chat',state(page)['overlay']=='popup' and state(page)['selectedItem']==related and page.locator('.mind-overlay--chat').count()==0)
 page.locator('.mind-chat-trigger').click();check('Questions stable on reopen',page.locator('[data-question-item]').evaluate_all('(els)=>els.map(e=>({id:e.dataset.questionItem,text:e.textContent}))')==qs)
 home(page);page.locator('.v2-mark').click();page.locator('.v2-menu-panel nav button').last.click();check('Overlay exclusivity contact',state(page)['overlay']=='contact' and page.locator('[role=dialog]').count()==1)
 requests=[]
 def intercept(route):
    requests.append({'url':route.request.url,'method':route.request.method,'body':route.request.post_data});route.fulfill(status=503,content_type='application/json',body='{"errors":[{"code":"FORM_NOT_FOUND","message":"Intercepted test"}]}')
 page.route('https://formspree.io/**',intercept)
 page.locator('#contact-name').fill('Local QA');page.locator('#contact-email').fill('qa@example.invalid');page.locator('#contact-message').fill('Intercepted browser verification only.');page.locator('button[type=submit]').click();page.wait_for_timeout(1000)
 check('Formspree correct request intercepted, no email',len(requests)==1 and requests[0]['url']=='https://formspree.io/f/mbdwvkgq' and requests[0]['method']=='POST' and 'qa@example.invalid' in requests[0]['body'])
 check('Existing Formspree error UI',page.locator('.form-error').is_visible());page.unroute('https://formspree.io/**',intercept)
 home(page);page.locator('.v2-mark').click();page.get_by_role('button',name='NL',exact=True).click();check('NL translation',page.locator('h1').inner_text()=='IN MIJN GEDACHTEN.');page.get_by_role('button',name='ES',exact=True).click();check('ES translation',page.locator('h1').inner_text()=='DENTRO DE MI MENTE.');page.get_by_role('button',name='EN',exact=True).click();page.get_by_title('Light',exact=True).click();check('Light canvas ink updated',particle(page)['ink']=='2a2025');page.get_by_title('System',exact=True).click();page.emulate_media(color_scheme='dark');page.wait_for_timeout(150);check('System theme follows OS',particle(page)['ink']=='f3ece6');page.keyboard.press('Escape')
 page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(200);a=particle(page);page.wait_for_timeout(250);b=particle(page);check('Reduced motion frozen coherent formation',a['progress']==1 and a['frame']==b['frame'] and page.evaluate('window.__rafPending.size')==0)
 page.emulate_media(reduced_motion='no-preference');page.wait_for_timeout(200)
 # Explicit hidden state exercises the browser visibility handler, not fake elapsed stepping.
 page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))");a=particle(page);page.wait_for_timeout(200);b=particle(page);check('Hidden page pauses shared tick',a['frame']==b['frame'] and b['paused']);page.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
 # Context loss/restore uses the real WebGL extension.
 page.evaluate("window.__loss=document.querySelector('.mind-particles canvas').getContext('webgl2').getExtension('WEBGL_lose_context');window.__loss.loseContext()");page.wait_for_timeout(300);check('Context-loss fallback and zero RAF',particle(page)['lost'] and page.locator('.mind-fallback-note').is_visible() and page.evaluate('window.__rafPending.size')==0)
 page.evaluate('window.__loss.restoreContext()');page.wait_for_function('window.__PARTICLE_LOGO__?.getState().lost===false');page.wait_for_timeout(300);check('Context restore remaps anchors',len(state(page)['mapped'])==8 and len(particle(page)['anchorIds'])==8)
 memory=particle(page)['memory'];page.evaluate('window.__old=window.__PARTICLE_LOGO__;window.__MIND__.unmount()');page.wait_for_timeout(200);check('Unmount disposes canvas and RAF',page.locator('.mind-particles canvas').count()==0 and page.evaluate('window.__old.getState().disposed && window.__rafPending.size===0'))
 page.evaluate('window.__MIND__.remount()');settle(page);check('Remount keeps memory counts and one RAF',particle(page)['memory']==memory and page.evaluate('window.__rafPending.size')==1)
 page.goto(BASE);settle(page);home(page);shot(page,'desktop-home')
 page.evaluate("window.__MIND__.store.select('ai-callbot')");page.wait_for_timeout(150);shot(page,'desktop-popup');page.locator('.mind-chat-trigger').click();shot(page,'desktop-chat');home(page)
 # Blank-canvas dismissal.
 page.locator('[data-explore-trigger]').click();page.mouse.click(1300,400);check('Outside blank canvas closes overlay',state(page)['overlay']=='none')
 for w,h,name in [(1440,900,'desktop'),(768,1024,'tablet'),(390,844,'phone'),(320,740,'narrow')]:
    page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(250);home(page)
    bounds=page.evaluate("({overflow:document.documentElement.scrollWidth>innerWidth+1,name:(()=>{const r=document.querySelector('.v2-name').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})(),height:document.documentElement.scrollHeight<=innerHeight+1,font:getComputedStyle(document.querySelector('.v2-name')).fontFamily})")
    check(name+' no overflow, name fits and Amsterdam font',not bounds['overflow'] and bounds['name'] and bounds['height'] and 'Amsterdam' in bounds['font'],str(bounds))
    if name in ['tablet','phone']:shot(page,name+'-home')
    if name=='phone':
       page.locator('.v2-mark').click();page.get_by_title('Light',exact=True).click();page.keyboard.press('Escape');page.wait_for_timeout(650);shot(page,'phone-light');page.locator('[data-explore-trigger]').click();shot(page,'phone-explore');page.locator('[data-item]').first.click();shot(page,'phone-popup');home(page)
 check('No unexpected browser errors',not [e for e in errors if '503' not in e],str(errors))
 context.close()
 touch=browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce',color_scheme='dark');tp=touch.new_page();tp.goto(BASE);settle(tp);pt=state(tp)['positions'][0][1];tp.touchscreen.tap(pt['x'],pt['y']);tp.wait_for_timeout(150);check('Real touch selects dot',state(tp)['overlay']=='popup');touch.close()
 report={'checks':checks,'parity_samples':parity,'formspree_requests_intercepted':len(requests),'limitations':['Browser emulation, not physical Safari.','LOW software-renderer run; not hardware performance measurement.']};(OUT/'browser-checks.json').write_text(json.dumps(report,indent=2));print(json.dumps({'passed':sum(c['pass'] for c in checks),'total':len(checks)}));
 if not all(c['pass'] for c in checks):raise SystemExit(1)

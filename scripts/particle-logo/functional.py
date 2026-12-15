"""Focused browser checks. Connects to the existing VM Chrome, never launches another display."""
import json
import pathlib
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1]
out = pathlib.Path(sys.argv[2])
checks = []
def check(name, condition, detail):
    checks.append({'name': name, 'pass': bool(condition), 'detail': detail})
    assert condition, f'{name}: {detail}'

def state(page):
    return page.evaluate('window.__PARTICLE_LOGO__.getState()')

def ready(page):
    page.wait_for_function('window.__PARTICLE_LOGO__ && document.querySelector("particle-logo").classList.contains("is-ready")', timeout=30000)

with sync_playwright() as p:
    browser = p.chromium.connect_over_cdp('http://127.0.0.1:9222')
    context = browser.new_context(viewport={'width':1440,'height':900}, device_scale_factor=1)
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda message: errors.append(message.text) if message.type == 'error' else None)
    page.goto(url + '?quality=low&inspect=1'); ready(page)
    a = state(page)
    check('boot-low', a['quality']=='low' and a['count']>4000 and not errors, a)
    page.evaluate('window.__PARTICLE_LOGO__.freeze(true); window.__PARTICLE_LOGO__.seek(.5)')
    check('cloud', state(page)['progress']==0, state(page)['phase'])
    page.evaluate('window.__PARTICLE_LOGO__.seek(4)')
    check('formation', 0 < state(page)['progress'] < 1, state(page)['progress'])
    page.evaluate('window.__PARTICLE_LOGO__.seek(9); window.__PARTICLE_LOGO__.freeze(false)')
    check('formed', state(page)['progress']==1, state(page)['phase'])
    page.mouse.move(1440*.40,900*.43)
    page.wait_for_function('window.__PARTICLE_LOGO__.getState().force > .8')
    check('pointer-repulsion', state(page)['force'] > .8, state(page)['force'])
    page.mouse.move(0,0)
    page.locator('[data-particle-stage]').dispatch_event('pointerleave', {'pointerType':'mouse'})
    page.wait_for_function('window.__PARTICLE_LOGO__.getState().force < .01')
    check('eased-recovery', state(page)['force'] < .01, state(page)['force'])
    page.locator('[data-particle-pause]').click()
    a = state(page); page.wait_for_timeout(350); b = state(page)
    check('pause', a['elapsed']==b['elapsed'] and b['paused'], {'before':a['elapsed'],'after':b['elapsed']})
    page.locator('[data-particle-pause]').click()
    page.wait_for_function(f'window.__PARTICLE_LOGO__.getState().elapsed > {b["elapsed"]}')
    check('resume', not state(page)['paused'], state(page)['elapsed'])
    page.locator('[data-particle-replay]').click()
    check('replay', state(page)['progress'] < .1, state(page)['progress'])
    memories=[]
    for _ in range(2):
        page.locator('[data-particle-replay]').click(); memories.append(state(page)['memory'])
    check('replay-resource-stability', memories[0]==memories[1], memories)
    page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true}); document.dispatchEvent(new Event('visibilitychange'))")
    a=state(page); page.wait_for_timeout(350); b=state(page)
    check('visibility-pause', a['elapsed']==b['elapsed'], {'before':a['elapsed'],'after':b['elapsed']})
    page.evaluate("delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))")
    page.set_viewport_size({'width':390,'height':844}); page.wait_for_timeout(250)
    a=state(page)
    check('mobile-framing', a['worldWidth'] >= 5.65 and a['width']==390 and a['height']==844, a)
    check('no-horizontal-overflow', page.evaluate('document.documentElement.scrollWidth <= innerWidth'), page.evaluate('document.documentElement.scrollWidth'))
    page.set_viewport_size({'width':844,'height':390}); page.wait_for_timeout(250)
    a=state(page)
    check('landscape-framing', a['worldHeight'] >= 6.6 and a['worldWidth'] > 4.4, a)
    page.emulate_media(reduced_motion='reduce')
    page.wait_for_function('window.__PARTICLE_LOGO__.getState().reducedMotion && window.__PARTICLE_LOGO__.getState().progress === 1', timeout=10000)
    a=state(page); page.wait_for_timeout(350); b=state(page)
    check('reduced-motion', b['reducedMotion'] and b['progress']==1 and a['frame']==b['frame'], b)
    page.locator('[data-particle-replay]').click()
    check('reduced-motion-replay', state(page)['progress']==1, state(page)['progress'])
    page.evaluate('window.__oldReview=window.__PARTICLE_LOGO__; window.__oldElement=document.querySelector("particle-logo"); window.__oldElement.remove()')
    check('teardown', page.evaluate('!window.__PARTICLE_LOGO__ && !window.__oldElement.querySelector("canvas") && window.__oldReview.getState().disposed'), 'Canvas, observers, listeners and animation released by disconnectedCallback.')
    page.evaluate('document.querySelector("main").prepend(window.__oldElement)'); ready(page)
    check('remount', not state(page)['disposed'], state(page)['memory'])
    check('no-browser-errors', not errors, errors)
    context.close()

    touch = browser.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True, device_scale_factor=2)
    page=touch.new_page(); page.goto(url+'?quality=low&inspect=1'); ready(page)
    page.evaluate('window.__PARTICLE_LOGO__.seek(9)')
    page.locator('[data-particle-stage]').dispatch_event('pointerdown', {'pointerType':'touch','buttons':1,'clientX':150,'clientY':390})
    page.wait_for_function('window.__PARTICLE_LOGO__.getState().force > .8')
    check('touch-press', state(page)['force'] > .8, state(page)['force'])
    page.locator('[data-particle-stage]').dispatch_event('pointerup', {'pointerType':'touch','buttons':0})
    page.wait_for_function('window.__PARTICLE_LOGO__.getState().force < .01')
    check('touch-release', state(page)['force'] < .01, state(page)['force'])
    touch.close()

    fallback = browser.new_context(viewport={'width':390,'height':844})
    fallback.add_init_script("const original=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:original.call(this,type,...args)}")
    page=fallback.new_page(); page.goto(url+'?quality=low&inspect=1')
    page.wait_for_selector('.has-fallback')
    check('webgl-fallback', page.locator('.particle-logo__fallback').evaluate('(im)=>im.complete && im.naturalWidth===800 && getComputedStyle(im).opacity==="1"'), page.locator('[data-particle-message]').inner_text())
    fallback.close()

out.write_text(json.dumps({'checks':checks,'passed':sum(c['pass'] for c in checks),'performance_note':'Local software-renderer timings are not GPU or real-device performance measurements.'},indent=2))
print(json.dumps({'passed':len(checks),'report':str(out)}))

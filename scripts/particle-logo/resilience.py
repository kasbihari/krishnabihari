"""Additional focused failure-path checks against the existing VM Chrome."""
import json
import pathlib
import sys
from playwright.sync_api import sync_playwright

url, output = sys.argv[1:]
checks=[]
def check(name, ok, detail):
    checks.append({'name':name,'pass':bool(ok),'detail':detail})
    assert ok, name

with sync_playwright() as p:
    browser=p.chromium.connect_over_cdp('http://127.0.0.1:9222')
    context=browser.new_context(viewport={'width':1280,'height':800})
    page=context.new_page(); page.goto(url+'?quality=low&inspect=1')
    page.wait_for_function('window.__PARTICLE_LOGO__')
    page.evaluate("window.__loss=document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context'); window.__loss.loseContext()")
    page.wait_for_selector('particle-logo.has-fallback')
    check('context-loss-fallback',page.locator('.particle-logo__fallback').evaluate('(im)=>getComputedStyle(im).opacity==="1"'),'Original source image visible after a real WebGL context loss.')
    page.evaluate('window.__loss.restoreContext()')
    page.wait_for_selector('particle-logo.is-ready:not(.has-fallback)')
    check('context-restoration',page.locator('[data-particle-message]').inner_text()=='','Particles restored; fallback and error message removed.')
    context.close()
    context=browser.new_context(java_script_enabled=False,viewport={'width':390,'height':844})
    page=context.new_page(); page.goto(url+'?quality=low')
    check('no-javascript-fallback',page.locator('.particle-logo__fallback').evaluate('(im)=>im.complete && im.naturalWidth===800 && getComputedStyle(im).opacity==="1"'),'noscript shows the source logo; no generated replacement.')
    check('no-javascript-controls-hidden',not page.locator('[data-particle-replay]').is_visible(),'Inoperative controls hidden.')
    context.close()
pathlib.Path(output).write_text(json.dumps({'checks':checks,'passed':len(checks)},indent=2))
print(json.dumps({'passed':len(checks)}))

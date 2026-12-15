"""Stage only the additive lab route and its reachable static assets, never the portfolio."""
import pathlib
import re
import shutil
import sys

repo = pathlib.Path(__file__).resolve().parents[2]
dist = repo / 'dist'
out = pathlib.Path(sys.argv[1]).resolve()
out.mkdir(parents=True, exist_ok=True)
html = (dist / 'lab/particle-logo/index.html').read_text()
pending = re.findall(r'(?:src|href)="(/[^"?#]+)', html)
pending += ['fonts/Amsterdam.ttf', 'fonts/particle-logo/OFL.txt']
seen = set()
while pending:
    relative = pending.pop().lstrip('/')
    if relative in seen:
        continue
    seen.add(relative)
    source = (dist / relative).resolve()
    if not source.is_relative_to(dist.resolve()) or not source.is_file():
        raise RuntimeError(f'Missing or unsafe build asset: {relative}')
    target = out / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, target)
    if source.suffix in ['.css', '.js']:
        text = source.read_text()
        pending += re.findall(r'["\'(](/(?:_astro|fonts|images)/[^"\')?#]+)', text)
        for dependency in re.findall(r'(?:from\s*|import\s*|import\s*\()["\'](\./[^"\']+)["\']', text):
            pending.append(str(pathlib.PurePosixPath(relative).parent / dependency))
(out / 'index.next.html').write_text(html)
(out / 'index.next.html').replace(out / 'index.html')
(out / 'robots.txt').write_text('User-agent: *\nDisallow: /\n')
print(f'Staged isolated review: {len(seen)} assets, no portfolio pages.')

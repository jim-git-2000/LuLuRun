"""Generate a self-contained game without modifying the original sources."""
import base64
import hashlib
import json
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
GAME = HERE.parent / 'app/src/main/assets/game'
OUTPUT = HERE / 'LuLuRun.html'


def replace_once(text, original, replacement):
    if text.count(original) != 1:
        raise ValueError(f'Expected exactly one occurrence: {original}')
    return text.replace(original, replacement)


def export():
    manifests = {}
    images = {}
    for directory in ('pet', 'runner', 'art'):
        manifest = json.loads((GAME / directory / 'manifest.json').read_text(encoding='utf-8'))
        manifests[f'{directory}/manifest.json'] = manifest
        if directory == 'runner':
            groups = [frames for hero in manifest.values() for frames in hero['groups'].values()]
        elif directory == 'art':
            groups = [manifest.values()]
        else:
            groups = manifest.values()
        for frames in groups:
            for frame in frames:
                if 'mirrorOf' in frame:
                    continue
                path = f'{directory}/{frame["file"]}'
                data = (GAME / path).read_bytes()
                if hashlib.sha256(data).hexdigest() != frame['sha256']:
                    raise ValueError(f'Resource hash mismatch: {path}')
                images[path] = 'data:image/png;base64,' + base64.b64encode(data).decode('ascii')
    payload = json.dumps({'manifests': manifests, 'images': images}, ensure_ascii=True, separators=(',', ':'))
    scripts = ['window.LULU_EMBEDDED=' + payload.replace('<', '\\u003c') + ';']
    for name in ('core.js', 'scene.js', 'game.js'):
        source = (GAME / name).read_text(encoding='utf-8')
        if name == 'game.js':
            start = source.index('    async function readManifest(path) {')
            end = source.index('    function loadImage(', start)
            source = source[:start] + '    async function readManifest(path) {\n      return window.LULU_EMBEDDED.manifests[path];\n    }\n' + source[end:]
            source = replace_once(source, 'image.src = src;', 'image.src = window.LULU_EMBEDDED.images[src];')
        if re.search(r'</script', source, re.I):
            raise ValueError(f'Unsafe inline script closing tag: {name}')
        scripts.append(source)
    css = (GAME / 'style.css').read_text(encoding='utf-8')
    if re.search(r'</style|url\s*\(|@import', css, re.I):
        raise ValueError('Stylesheet requires additional export handling')

    def digest(source):
        return "'sha256-" + base64.b64encode(hashlib.sha256(source.encode('utf-8')).digest()).decode('ascii') + "'"

    policy = "default-src 'none'; img-src data:; style-src " + digest(css) + "; script-src " + ' '.join(map(digest, scripts)) + "; object-src 'none'; base-uri 'none'"
    html = (GAME / 'index.html').read_text(encoding='utf-8')
    html, count = re.subn(r'<meta http-equiv="Content-Security-Policy" content="[^"]+">', lambda _: f'<meta http-equiv="Content-Security-Policy" content="{policy}">', html)
    if count != 1:
        raise ValueError('Expected exactly one CSP')
    for original, replacement in {
        '<link rel="stylesheet" href="style.css">': '<style>' + css + '</style>',
        '  <script defer src="core.js"></script>\n': '',
        '  <script defer src="scene.js"></script>\n': '',
        '  <script defer src="game.js"></script>\n': '',
        '</body>': ''.join('<script>' + script + '</script>\n' for script in scripts) + '</body>',
    }.items():
        html = replace_once(html, original, replacement)
    OUTPUT.write_text(html, encoding='utf-8')
    print(f'Exported {OUTPUT} ({OUTPUT.stat().st_size / 1024 / 1024:.2f} MiB, {len(images)} embedded images)')


if __name__ == '__main__':
    export()

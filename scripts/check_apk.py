"""Compare a CI debug APK with this checkout without installing or rebuilding it."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import struct
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT / 'app/src/main/assets/game'


def check_apk(path):
    build = (ROOT / 'app/build.gradle').read_text(encoding='utf-8')
    package = re.search(r"applicationId '([^']+)'", build)[1]
    version = re.search(r"versionName '([^']+)'", build)[1]

    with ZipFile(path) as apk:
        assert apk.testzip() is None, 'Damaged APK entry'
        names = set(apk.namelist())
        assert len(names) == len(apk.namelist()), 'Duplicate APK entry'
        assert {'AndroidManifest.xml', 'classes.dex', 'resources.arsc'} <= names
        assert apk.read('classes.dex').startswith(b'dex\n')
        manifest = apk.read('AndroidManifest.xml')
        assert manifest.startswith(b'\x03\x00\x08\x00'), 'Expected compiled Android XML'
        for token in [package, package + '.MainActivity', version]:
            assert any(token.encode(enc) in manifest for enc in ('utf-8', 'utf-16le')), token
        for token in ['android.permission.INTERNET', 'uses-permission']:
            assert not any(token.encode(enc) in manifest for enc in ('utf-8', 'utf-16le')), token

        prefix = 'assets/game/'
        sources = {p.relative_to(GAME).as_posix() for p in GAME.rglob('*')
                   if p.suffix in {'.html', '.css', '.js', '.json', '.png'}}
        bundled = {name[len(prefix):] for name in names
                   if name.startswith(prefix) and not name.endswith(('.md', '/'))}
        assert sources == bundled, 'Game file mismatch: ' + repr(sources ^ bundled)
        for name in sources:
            data = apk.read(prefix + name)
            assert data == (GAME / name).read_bytes(), 'Outdated or changed file: ' + name
        logo = json.loads(apk.read(prefix + 'art/manifest.json'))['logo']
        assert hashlib.sha256(apk.read(prefix + 'art/' + logo['file'])).hexdigest() == logo['sha256']

        # Check the APK Signing Block framing. This is not a certificate trust check.
        with path.open('rb') as stream:
            stream.seek(apk.start_dir - 24)
            size, magic = struct.unpack('<Q16s', stream.read(24))
            assert magic == b'APK Sig Block 42', 'Missing APK Signing Block'
            assert 24 <= size <= apk.start_dir - 8
            stream.seek(apk.start_dir - size - 8)
            assert struct.unpack('<Q', stream.read(8))[0] == size
            ids = set()
            while stream.tell() < apk.start_dir - 24:
                length, code = struct.unpack('<QI', stream.read(12))
                assert 4 <= length <= size
                ids.add(code)
                stream.seek(length - 4, 1)
            assert stream.tell() == apk.start_dir - 24 and ids & {0x7109871a, 0xf05368c0}, 'Missing v2/v3 signer'
    print(f'OK: {package} {version}, {len(sources)} identical game files, no requested permissions, signing block present')
    print(f'SHA-256 {hashlib.sha256(path.read_bytes()).hexdigest()}  {path}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='对照本次源码检查 GitHub Actions 下载的 APK。')
    parser.add_argument('apk', type=Path, nargs='?', default=ROOT / 'app/build/outputs/apk/debug/app-debug.apk')
    check_apk(parser.parse_args().apk)

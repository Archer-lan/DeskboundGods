"""Package only local Sample A work, the two input images and the measurements."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from hashlib import sha256
import json
import re

base = Path(__file__).resolve().parents[3]
src = base / 'SourceAssets' / 'SampleA'
bundle = base / 'Builds' / '首件源文件-A.zip'
allowed = {'.glb','.blend','.png','.py','.mjs','.js','.json','.md','.html'}
files = {p for p in src.rglob('*') if p.is_file() and p.suffix in allowed and "test-output" not in p.parts}
for item in json.loads((src/'Origins.json').read_text('utf-8'))['items']:
    image = (src / item['inputPath']).resolve()
    assert image.is_relative_to(base/'References'/'ArtSheets')
    assert sha256(image.read_bytes()).hexdigest() == item['inputSha256']
    assert sha256((src/item['rawFile']).read_bytes()).hexdigest() == item['rawMetadata']['sha256'].lower()
    files.add(image)
files.add(base/'Builds'/'双辫子取水-A2.html')
files.add(base/'Builds'/'空篮祈愿-A2.html')
files.update(p for p in (base/'Builds'/'SampleA_Evidence'/'Opening').iterdir() if p.suffix in {'.json','.mp4','.png'})
files.update(p for p in (base/'Builds'/'SampleA_Evidence'/'Motion').iterdir() if p.suffix in {'.json','.mp4','.png'})
files.update(base/'Game'/fn for fn in ['package.json','package-lock.json','index.html','tsconfig.json','vite.config.ts','public/assets/offcuts.glb','tools/serve.mjs','tests/browser.mjs','tests/play.mjs'])
files.update(p for p in (base/'Game'/'src').rglob('*') if p.suffix in {'.ts','.css'})
for folder in ('Actor','Bridge'):
    files.update(p for p in (base/'Builds'/'SampleA_Evidence'/folder).iterdir() if p.suffix in {'.json','.png'})
files.update(base / fn for fn in ['Game/tests/sampleActor.mjs','Game/tests/sampleBridge.mjs','Builds/SampleA_Evidence/web.json','Builds/首件试装-A.html','Builds/铅笔试装-A.html','Docs/09_ArtBible.md'])
proof = base/'Builds'/'SampleA_Evidence'
files.update(proof/p for p in ['Basket.png','Bowl.png','Sack.png','Push.png'])
files.update([base/'Game'/'README.md',base/'Docs'/'10_AssetList.md'])
page = (proof/'index.html').read_text('utf-8')
# The ZIP contains the two approved references only. Keep artist navigation
# local and omit the ZIP's self-download and links to the separate player kit.
page = re.sub(r'<a [^>]*href="(?:\.\./首件源文件-A.zip|\.\./静音试玩-R4a[^"]*|\.\./Graybox_R4a_Evidence/[^"]*|\.\./\.\./References/ArtSheets/index.html#batches)"[^>]*>[^<]+</a>', '', page)
page = page.replace('美术图册 ↗','两张原图 ↗').replace('04　/　批量前复核','04　/　批量前复核　·　静音试玩包单独提供')
page = page.replace('<div class="row files"></div>', '')
gallery = """<!doctype html><html lang="zh-Hans"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>两张原图 · 神明的桌面</title><style>body{background:#f8f3e9;color:#183a36;margin:5vh auto;width:min(92%,1120px);font:16px/1.7 system-ui}a{color:inherit}h1{font:600 clamp(28px,4vw,42px) serif}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:28px}img{display:block;width:100%;object-fit:contain;aspect-ratio:1;background:white;border-radius:14px;margin-bottom:12px}main a{text-decoration:none}p{margin-bottom:28px}</style>
<a href="../../Builds/SampleA_Evidence/index.html">← 神明的桌面　/　首件验收</a><h1>两张 Tripo 生成原图</h1>
<p>点图查看原尺寸。完整图册见项目内的步骤 11。</p><main>
<a href="Views/PR03-top.png"><img src="Views/PR03-top.png" alt="黄铅笔俯视宽面">PR03　黄铅笔　·　俯视宽面</a>
<a href="Tpose/CH05-front.png"><img src="Tpose/CH05-front.png" alt="双辫子正面 T Pose">CH05　双辫子　·　正面 T Pose</a>
</main></html>"""
extras={'Builds/SampleA_Evidence/index.html':page.encode(),'References/ArtSheets/index.html':gallery.encode()}
manifest = {p.relative_to(base).as_posix():sha256(p.read_bytes()).hexdigest() for p in sorted(files)}
manifest.update({p:sha256(content).hexdigest() for p,content in extras.items()})
motion = 'Builds/SampleA_Evidence/Motion/'
for f, expected in json.loads((base / motion / 'build.json').read_text('utf-8'))['sources'].items():
    if manifest.get(f) != expected:
        raise RuntimeError('Source changed since motion build: ' + f)
film = json.loads((base / motion / 'film.json').read_text('utf-8'))
assert film['pageHash'] == manifest['Builds/双辫子取水-A2.html']
assert film['videoHash'] == manifest[motion + 'water.mp4']
assert json.loads((base / motion / 'realtime.json').read_text('utf-8'))['sha256'] == film['pageHash']
opening = 'Builds/SampleA_Evidence/Opening/'
intro = json.loads((base / opening / 'build.json').read_text('utf-8'))
for f, expected in intro['sources'].items():
    assert manifest.get(f) == expected, f
movie = json.loads((base / opening / 'film.json').read_text('utf-8'))
assert manifest['Builds/空篮祈愿-A2.html'] == movie['pageHash'] == intro['sha256']
assert movie['videoHash'] == manifest[opening + 'opening.mp4']
for data in ['web.json','realtime.json']:
    assert json.loads((base / opening / data).read_text('utf-8'))['sha256'] == intro['sha256']
with ZipFile(bundle,'w',compression=ZIP_DEFLATED,compresslevel=7) as out:
    for rel in manifest:
        if rel in extras:
            out.writestr(rel,extras[rel])
        else:
            out.write(base/rel,rel)
    out.writestr('SHA256.json',json.dumps(manifest,ensure_ascii=False,indent=2))
    out.writestr('先读我.txt','''神明的桌面　/　步骤 12　/　A 批首件源文件
2026 年 12 月 27 日　·　赛前制作记录

解压后打开 Builds/SampleA_Evidence/index.html 验收。直接打开 Builds/空篮祈愿-A2.html 对照旁观和中途投喂，打开 Builds/双辫子取水-A2.html 体验取水回放，打开 Builds/首件试装-A.html 比较 3D，或打开 Builds/铅笔试装-A.html 试玩铅笔。四页内的模型都已嵌入。
双辫子在 A2 首趟回放中有动态试装。初版静帧看 Builds/SampleA_Evidence/Actor/final-close.png。游戏试玩页只替换铅笔。
SourceAssets/SampleA/Portrait/Portrait.png 为 Blender 离线棚拍，灯光、纹理与水碗布景用于展示。
SourceAssets/SampleA 下保留两组原件、调整件、Blender 工程、复测脚本、实机对照依据。Origins.json 记录原图校验值和生成任务。
随包的验收页和图册仅保留首件内容。完整图册、R4a 首玩包、其他设计文档和依赖留在原项目中，文档内部分跨目录链接需在原项目内打开。
如需复跑，先在项目副本的 Game 目录安装锁定依赖并构建 R4a，再按 SourceAssets/SampleA/README.md 操作。请保留一份原始记录。
''')
with ZipFile(bundle) as check:
    assert check.testzip() is None
    assert len(check.namelist()) == len(manifest)+2
    for rel, digest in manifest.items():
        assert sha256(check.read(rel)).hexdigest() == digest
print(bundle.name,len(manifest),'files + 2 indexes',bundle.stat().st_size,sha256(bundle.read_bytes()).hexdigest())


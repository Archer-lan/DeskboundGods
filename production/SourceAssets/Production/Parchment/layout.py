from pathlib import Path
import hashlib,json
base=Path(__file__).resolve().parent
def render(src,key,root):
    html=(root/'game.html').read_text('utf8')
    start=html.index('<svg class="logotype"')
    logo=html[start:html.index('</svg>',start)+6]
    banner=(base/'front.html').read_text('utf8').replace('BRAND',logo).replace('PROFILE',key)
    css=(base/'front.css').read_text('utf8')
    lead=src.index('<header')
    end=src.index('</header>',lead)+9
    src=src[:lead]+banner+src[end:]
    src=src.replace('</head>','<style>'+css+'</style></head>')
    src=src.replace('<h1>八颗星，都寄给你</h1>','<h2>八颗星，都寄给你</h2>')
    src=src.replace('八颗星，都寄给你 · 神明的桌面','神明的桌面 · 空碟')
    note='封面三景、昼夜环视、试玩与开场为 RC52'
    src=src.replace('试玩与开场为 RC52',note)
    assert 'PROFILE' not in src and '进入游戏' in src and 'data-view="0"' in src
    return src
if __name__=='__main__':
    out=base.parents[2]/'Builds/Production/Parchment'
    key=json.loads((out/'build.json').read_text('utf8'))['sha256'][:10]
    text=render((out.parent/'Chime/index.html').read_text('utf8').replace('RC51','RC52'),key,out)
    (out/'draft.html').write_text(text,'utf8')

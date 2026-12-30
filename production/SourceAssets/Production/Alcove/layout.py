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
    note='书房四角、封面、环视、试玩与开场为 RC54'
    buttons=''.join('<button type="button" aria-pressed="'+str(i==0).lower()+'">'+row[0]+'</button>' for i,row in enumerate(json.loads((base/'tour.json').read_text('utf8'))))
    chapter=(base/'cabinet.html').read_text('utf8').replace('KEY',key).replace('ITEMS',buttons)
    src=src.replace('</head>','<style>'+(base/'cabinet.css').read_text('utf8')+'</style></head>')
    src=src.replace('<section id="arrival">',chapter+'<section id="arrival">')
    src=src.replace('<a href="#arrival">云上的来信','<a href="#keepsakes">书房四角　↓</a><a href="#arrival">云上的来信')
    src=src.replace('试玩与开场为 RC54',note)
    assert 'PROFILE' not in src and '进入游戏' in src and 'data-view="0"' in src
    return src
if __name__=='__main__':
    out=base.parents[2]/'Builds/Production/Alcove'
    key=json.loads((out/'build.json').read_text('utf8'))['sha256'][:10]
    text=render((out.parent/'Chime/index.html').read_text('utf8').replace('RC53','RC54'),key,out)
    (out/'draft.html').write_text(text,'utf8')

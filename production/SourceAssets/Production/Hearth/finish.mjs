// Mount the closing ornament and postcard controls on the existing story UI.
// All handlers remain local to the book. Only a click on Save starts a download.
const crest='<svg class="crest" aria-hidden="true" viewBox="0 0 198 50" stroke="currentColor" stroke-linecap="round" fill="none"><path d="M10 29H71M127 29H188M76 29H122M81 36H117M93 42H105" stroke-width="1.8"/><g fill="currentColor" stroke="none"><path d="M82 28a17 17 0 0 1 34 0ZM4 29l5 -3 5 3-5 3ZM184 29l5 -3 5 3-5 3Z"/><path id="ear-left" d="M48 26Q30 26 31 13Q43 12 48 26M62 26Q47 24 47 11Q62 14 62 26"/><path d="M150 26Q168 26 167 13Q155 12 150 26M136 26Q151 24 151 11Q136 14 136 26"/></g><path d="M99 2V7M86 5L89 10M77 12L82 16M112 5L109 10M121 12L116 16" stroke-width="2.3"/></svg>'
export function finish(html,edit){
 const original='<span>第一章　·　空碟　完</span><strong></strong><small>这一份，留给你。</small>'
 let page=edit(html,original,'<div class="closing">'+crest+original+'</div>')
 const from=page.indexOf('<section id="card" hidden>'),to=page.indexOf('<section id="confirm"',from)
 if(from<0||to<=from||!page.slice(from,to).includes('id="saveCard"'))throw Error('postcard menu has changed')
 return edit(page,page.slice(from,to),[
  '<section id="card" hidden><div class="paperHead" aria-live="polite"><h1>桌边留念</h1><p id="cardMessage"></p></div>',
  '<div class="mount"><canvas id="print" hidden role="img" aria-label="此刻的村庄明信片"></canvas><canvas id="reply" hidden role="img" aria-label="村里的回信"></canvas></div>',
  '<div class="postActions"><button data-return class="quiet">返回手记</button>',
  '<button id="turnCard" hidden aria-controls="reply print"><svg viewBox="0 0 25 18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="1.8" width="21" height="14.6" rx="2"/><path d="M3 3L12.5 11L22 3M3 15L10 9M22 15L15 9"/></svg><span>读回信</span></button>',
  '<button class="main" id="saveCard">保存明信片</button></div></section>'
 ].join(''))
}

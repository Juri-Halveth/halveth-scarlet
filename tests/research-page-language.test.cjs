'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');

function controller(page,lang){
  const url=`https://juri-halveth.github.io/halveth-scarlet/forschung/${page}/?lang=${lang}`;
  const context={window:{addEventListener(){}},document:{documentElement:{lang:'de',hasAttribute:()=>false},baseURI:url,readyState:'loading',addEventListener(){}},location:new URL(url),URL,localStorage:{getItem:()=>null,setItem(){}},queueMicrotask(){}};
  vm.runInNewContext(read(`languages/${page}.js`),context);
  vm.runInNewContext(read('languages/hub-language.js'),context);
  assert.equal(context.window.HalvethHubLanguage.language,lang);
  return context.window.HalvethHubLanguage;
}

test('Portal Chess translates static labels and generated move captions in EN and RU',()=>{
  const source=read('forschung/portal-chess/index.html');
  assert.ok(source.includes('4-BRETT-STUDIO · LOKALE SPIELSPUR'));
  const en=controller('portal-chess','en');
  const ru=controller('portal-chess','ru');
  assert.equal(en.t('BRETTER'),'BOARDS');
  assert.equal(ru.t('BRETTER'),'ДОСКИ');
  assert.match(ru.t('P · Position: WEISS am Zug. Wähle eine Figur; das Brett zeigt nur legale Kanten.'),/ходят белые/);
  assert.match(en.t('P · Weiß · Bauer · Ursprung a2 auf a2. 2 legale Kanten.'),/2 legal moves/);
  assert.match(ru.t('a2, Weiß · Bauer · Ursprung a2'),/пешка/);
  assert.match(ru.t('Brett 1, 3 von 16 transformiert'),/Доска 1/);
});

test('Earth zoom translates static labels and generated status in EN and RU',()=>{
  const source=read('forschung/scarlet-wissenschaftszoom/index.html');
  assert.ok(source.includes('NASA-Tagesbild freiwillig laden'));
  const en=controller('scarlet-wissenschaftszoom','en');
  const ru=controller('scarlet-wissenschaftszoom','ru');
  assert.equal(en.t('Was siehst du?'),'What are you seeing?');
  assert.equal(ru.t('Was siehst du?'),'Что вы видите?');
  assert.match(ru.t('WebGL bereit. Blick und Zoom gleiten kontinuierlich; 2048er Vorschau geladen. 8192er Detail ist wählbar.'),/WebGL готов/);
  assert.match(en.t('NASA-Tagesmosaik für 2026-12-22 wird angefragt.'),/Requesting the NASA daily mosaic/);
});

test('both page dictionaries are versioned and loaded before the shared controller',()=>{
  for(const page of ['portal-chess','scarlet-wissenschaftszoom']){
    const html=read(`.site-build/forschung/${page}/index.html`);
    const dictionary=html.indexOf(`${page}.js?v=`);
    const shared=html.indexOf('hub-language.js?v=');
    assert.ok(dictionary>0&&shared>dictionary,page);
  }
});

test('Earth zoom CSP allows only the owned NASA image host for its optional daily image',()=>{
  const html=read('forschung/scarlet-wissenschaftszoom/index.html');
  assert.match(html,/Content-Security-Policy/);
  assert.match(html,/img-src 'self' data: blob: https:\/\/gibs\.earthdata\.nasa\.gov/);
  assert.match(html,/script-src 'self'/);
});

test('two static research pages run their scripts without unsafe-inline permission',()=>{
  for(const page of ['figuren-und-perspektiven','transaktionsfluss']){
    const html=read(`forschung/${page}/index.html`).replace(/\r\n?/g,'\n');
    assert.match(html,/script-src 'self'(?: |;)/);
    assert.doesNotMatch(html,/script-src[^;]*unsafe-inline/);
    const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
    const inline=scripts.filter(([,attributes])=>!/\bsrc\s*=/i.test(attributes));
    if(page==='figuren-und-perspektiven')assert.equal(inline.length,0);
    else {
      assert.equal(inline.length,1);
      const hash='sha256-'+crypto.createHash('sha256').update(inline[0][2]).digest('base64');
      assert.ok(html.includes(`script-src 'self' '${hash}'`));
    }
  }
});

test('DE/EN-only pages reject a RU query and keep the shared controller in sync',()=>{
  const url='https://juri-halveth.github.io/halveth-scarlet/forschung/red-room-swarm/?lang=ru';
  const listeners=new Map(),assignments=[],saved=[];
  const document={
    nodeType:9,baseURI:url,readyState:'loading',
    documentElement:{lang:'de',dataset:{supportedLanguages:'de en'},hasAttribute:name=>name==='data-language-static'},
    addEventListener(){},querySelector(){return null;},querySelectorAll(){return [];},
    createTreeWalker(){return {nextNode(){return false;}};}
  };
  const context={window:{addEventListener:(name,fn)=>listeners.set(name,fn)},document,NodeFilter:{SHOW_TEXT:4},
    location:{href:url,assign:value=>assignments.push(value)},URL,
    localStorage:{getItem:()=> 'en',setItem:(key,value)=>saved.push([key,value])},queueMicrotask(){}};
  vm.runInNewContext(read('languages/hub-language.js'),context);
  const hub=context.window.HalvethHubLanguage;
  assert.equal(hub.language,'de');
  hub.select('ru');
  assert.equal(assignments.length,0);
  assert.equal(saved.length,0);
  listeners.get('halveth:language')({detail:{language:'en'}});
  assert.equal(hub.language,'en');
  assert.equal(document.documentElement.dataset.hubLanguage,'en');
  assert.equal(saved.length,1);
  assert.match(read('forschung/red-room-swarm/index.html'),/data-supported-languages="de en"/);
});

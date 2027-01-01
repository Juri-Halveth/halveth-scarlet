const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'../assets/language.js'),'utf8');
test('translated legal footer retains the canonical person and identifies HALVETH as the project',()=>{
  const key='© 2026 Juri Janovski (Projekt HALVETH).';
  const catalog=JSON.parse(fs.readFileSync(path.join(__dirname,'../languages/catalog.json'),'utf8'));
  const context={window:{}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../languages/catalog.js'),'utf8'),context);
  for(const language of ['en','ru']){
    const translated=context.window.HalvethHubTranslations[key][language];
    assert.equal(translated,catalog.strings[key][language]);
    assert.match(translated,/Juri Janovski/);
    assert.match(translated,language==='en'?/\(project HALVETH\)/:/\(проект HALVETH\)/);
  }
  const html=fs.readFileSync(path.join(__dirname,'../forschung/formen-und-verbindungen/index.html'),'utf8');
  assert.ok(html.includes('<footer><strong>'+catalog.strings[key].en+'</strong>'),'the authored English section retains the same attribution');
});
function setup(query='',saved=null,browser='de-DE',blockedStorage=false){
  const assigned=[],writes=[],url='https://juri-halveth.github.io/halveth-scarlet/'+query;
  const document={documentElement:{lang:'de'},baseURI:url,readyState:'loading',addEventListener(){}};
  const window={location:{href:url,assign:u=>assigned.push(u)},HalvethEnglish:{Hallo:'Hello'}};
  vm.runInNewContext(script,{window,document,URL,navigator:{language:browser},localStorage:{getItem(){if(blockedStorage)throw Error('blocked');return saved;},setItem(k,v){if(blockedStorage)throw Error('blocked');writes.push([k,v]);}}});
  return {language:window.HalvethLanguage,document,assigned,writes};
}
test('Explicit English link wins over German device and remembered preference',()=>{
  const h=setup('?lang=en','de');assert.equal(h.language.get(),'en');assert.equal(h.document.documentElement.lang,'en');assert.equal(h.language.t('Hallo'),'Hello');
});
test('Language detection supports stored choices and English fallback without storage access',()=>{
  assert.equal(setup('','en').language.get(),'en');assert.equal(setup('',null,'fr-FR',true).language.get(),'en');assert.equal(setup('?lang=de','en','en-US').language.get(),'de');
});
test('Internal page links retain the chosen language and fragment; external sources and raw data retain their URLs',()=>{
  const h=setup('?lang=en');
  assert.equal(h.language.link('forschung/figuren-und-perspektiven/#ego'),'https://juri-halveth.github.io/halveth-scarlet/forschung/figuren-und-perspektiven/?lang=en#ego');
  assert.equal(h.language.link('https://www.reddit.com/user/Halveth-Juri/'),'https://www.reddit.com/user/Halveth-Juri/');
  assert.equal(h.language.link('assets/anchor-manifest.json'),'https://juri-halveth.github.io/halveth-scarlet/assets/anchor-manifest.json');
});
test('Language switching preserves other URL parameters and the article anchor',()=>{
  const h=setup('?v=release&lang=de#ego');h.language.set('en');
  assert.equal(h.assigned[0],'https://juri-halveth.github.io/halveth-scarlet/?v=release&lang=en#ego');assert.deepEqual(h.writes,[['halveth-language','en']]);
});
test('Every garden entity retains a complete English counterpart and stable identity',()=>{
  const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../assets/universe-data.js'),'utf8'),context);
  const entities=context.window.HalvethUniverse.entities;assert.equal(entities.length,68);assert.equal(new Set(entities.map(e=>e.id)).size,entities.length);
  for(const e of entities)for(const key of ['role','kind','note','sourceLabel']){assert.equal(typeof e.en[key],'string',e.id+'.'+key);if(e[key])assert(e.en[key].length,e.id+'.'+key);}
  const celsius=entities.find(e=>e.id==='celsius');assert.equal(celsius.localDialog,true);assert.equal(celsius.en.doorLabel,'Let Celsius speak');assert(context.window.HalvethUniverse.featured.includes('celsius'));
  const atelier=entities.find(e=>e.id==='choice-atelier');assert.equal(atelier.url,'collage/');assert.match(atelier.note,/lokalen Browser/);
  const brightcast=entities.find(e=>e.id==='brightcast-starlight');assert.equal(brightcast.url,'forschung/wegweiser/');assert(context.window.HalvethUniverse.featured.includes('brightcast-starlight'));
  const pi=entities.find(e=>e.id==='pi-treffpunkte');assert.equal(pi.url,'forschung/pi-treffpunkte/');assert.equal(pi.localDialog,true);assert(context.window.HalvethUniverse.featured.includes('pi-treffpunkte'));
  const chess=entities.find(e=>e.id==='portal-chess');assert.equal(chess.url,'forschung/portal-chess/');assert.match(chess.note,/16\/16/);assert.match(chess.en.note,/16\/16/);
});
test('retired coin profiles are absent from the active multilingual catalog and its browser bundle',()=>{
  const catalog=JSON.parse(fs.readFileSync(path.join(__dirname,'../languages/catalog.json'),'utf8'));
  const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../languages/catalog.js'),'utf8'),context);
  assert.equal(JSON.stringify(context.window.HalvethHubTranslations),JSON.stringify(catalog.strings));
  for(const [key,value] of Object.entries(catalog.strings))assert.doesNotMatch(key+' '+JSON.stringify(value),/manta|aster · chain|rtx/i);
});
test('WORKLOG name field keeps ten readable signals and an open non-ranking micro field',()=>{
  const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../assets/universe-data.js'),'utf8'),context);
  const field=context.window.HalvethUniverse.worklogNameField;
  assert.equal(field.schema,'halveth.worklog.name-field.v1');
  assert.equal(field.highlights.length,10);
  assert.equal(new Set(field.highlights.map(item=>item.label)).size,10);
  assert(field.microNames.length>=100);
  assert(field.microNames.includes('A')&&field.microNames.includes('Z')&&field.microNames.includes('∞'));
  assert(field.highlights.every(item=>!item.source && /^[A-Z]+$/.test(item.code)));
  assert.equal(field.microNames.filter(id=>/^[A-Z]+-[0-9]{2}$/.test(id)).length,100);
  for(const language of ['de','en'])for(const key of ['eyebrow','title','description','doorLabel','microLabel','listLabel','sourceNote'])assert(field[language][key].length,language+'.'+key);
});

test('work log switches headings, descriptions and navigation together',()=>{
  const text=fs.readFileSync(path.join(__dirname,'../forschung/figuren-und-perspektiven/index.html'),'utf8');
  const section=text.match(/<section id="worklog">([\s\S]+?)<\/section>/)[1];
  for(const lang of ['de','en']){
    assert.equal(section.split('data-lang="'+lang+'" lang="'+lang+'"').length-1,3);
  }
  assert.doesNotMatch(section,/<(?:span|p) lang=/);
});

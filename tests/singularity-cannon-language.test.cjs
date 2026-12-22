'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');

test('Singularity Cannon has a bound RU/EN dictionary for its visible controls and descriptions',()=>{
  const context={window:{}};
  vm.runInNewContext(read('languages/singularity-cannon.js'),context);
  const dict=context.window.HalvethPageTranslations;
  const html=read('forschung/singularity-cannon/index.html');
  for(const key of [
    'Ein langsames Projektil verändert die','Flugbahnen','FELDINFO',
    'BEREIT','◎ SINGULARITÄT ABSCHIESSEN','STEUERUNG','SOGSTÄRKE',
    'BILDQUALITÄT','↓ BILD SPEICHERN','Du hast die Quelle selbst getroffen.',
    'Interaktive Weltraumsimulation. Auf Mobilgeräten direkt auf das Feld tippen, um eine Singularität abzufeuern. Mit der Tastatur Leertaste drücken.',
  ]){
    assert.ok(html.includes(key),`source text missing: ${key}`);
    assert.ok(dict[key]?.en&&dict[key]?.ru,`translations missing: ${key}`);
    assert.notEqual(dict[key].ru,key,`Russian text unchanged: ${key}`);
  }
});

test('shared language controller selects the page dictionary for the explicit RU URL',()=>{
  const url='https://juri-halveth.github.io/halveth-scarlet/forschung/singularity-cannon/?lang=ru';
  const context={window:{addEventListener(){}},document:{documentElement:{lang:'de',hasAttribute:()=>false},baseURI:url,readyState:'loading',addEventListener(){}},location:new URL(url),URL,localStorage:{getItem:()=>null,setItem(){}},queueMicrotask(){}};
  vm.runInNewContext(read('languages/singularity-cannon.js'),context);
  vm.runInNewContext(read('languages/hub-language.js'),context);
  assert.equal(context.window.HalvethHubLanguage.language,'ru');
  assert.equal(context.window.HalvethHubLanguage.t('BEREIT'),'ГОТОВО');
  assert.equal(context.window.HalvethHubLanguage.t('STEUERUNG'),'УПРАВЛЕНИЕ');
});

test('public build includes versioned dictionary before the language controller',()=>{
  const html=read('.site-build/forschung/singularity-cannon/index.html');
  const dictionary=html.indexOf('singularity-cannon.js?v=');
  const controller=html.indexOf('hub-language.js?v=');
  assert.ok(dictionary>0&&controller>dictionary);
});

test('Singularity Cannon CSP pins its exact inline game script',()=>{
  const html=read('forschung/singularity-cannon/index.html').replace(/\r\n?/g,'\n');
  const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length,1);
  const hash='sha256-'+crypto.createHash('sha256').update(scripts[0][1]).digest('base64');
  assert.ok(html.includes(`script-src 'self' '${hash}'`));
});

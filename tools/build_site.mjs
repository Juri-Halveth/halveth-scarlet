import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { checkLinks, htmlFiles, siteURL } from './check_links.mjs';
import { sourceTreeState } from './source_state.mjs';
import { trackedSourceFiles, isTrackedPublicInput } from './public_inputs.mjs';
import { siteTreeReceipt } from './artifact_tree.mjs';
import { entryPolicy } from './entry_policy.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = path.join(root, '.site-build');
if (path.dirname(output) !== path.resolve(root) || path.basename(output) !== '.site-build') throw new Error('Invalid build destination');
const worldAssets = path.join(root, 'forschung', 'ashbound', 'play', 'assets');
const worldManifestPath = path.join(worldAssets, 'manifest.json');
const worldManifest = JSON.parse(fs.readFileSync(worldManifestPath, 'utf8').replace(/^\uFEFF/, ''));
if (worldManifest.schema !== 'ashbound.world-assets.v1' || !Array.isArray(worldManifest.files)) throw new Error('Invalid world asset manifest');
const approvedWorldFiles = new Set([worldManifestPath]);
const trackedFiles = trackedSourceFiles(root);
for (const record of worldManifest.files) {
  if (typeof record.path !== 'string' || !/^[a-f0-9]{64}$/.test(record.sha256)) throw new Error('Invalid world asset receipt');
  const file = path.resolve(worldAssets, record.path.split('/').join(path.sep));
  const relative = path.relative(worldAssets, file);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative) || approvedWorldFiles.has(file)) throw new Error('Unsafe or duplicate world asset path');
  const stat = fs.lstatSync(file);
  if (!stat.isFile() || stat.size !== record.bytes || createHash('sha256').update(fs.readFileSync(file)).digest('hex') !== record.sha256) throw new Error(`World asset differs from receipt: ${record.path}`);
  approvedWorldFiles.add(file);
}
const includeSiteInput = file => {
  if (['__pycache__', '.DS_Store'].includes(path.basename(file))) return false;
  const absolute = path.resolve(file);
  if (!isTrackedPublicInput(absolute, trackedFiles)) return false;
  if (absolute === worldAssets) return true;
  if (absolute.startsWith(worldAssets + path.sep)) {
    if (fs.statSync(absolute).isDirectory()) return [...approvedWorldFiles].some(approved => approved.startsWith(absolute + path.sep));
    return approvedWorldFiles.has(absolute);
  }
  return true;
};
execFileSync(process.execPath, [path.join(root, 'tools/build_profiles.mjs')], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [path.join(root, 'tools/build_entity_research.mjs'), '--check'], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [path.join(root, 'tools/build_guide.mjs'), '--check'], { cwd: root, stdio: 'inherit' });
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output);
const directories = ['languages', 'assets', 'entities', 'forschung', 'room', 'snapshot', 'collage', 'docs', 'releases'];
const files = ['index.html', 'favicon.ico', '.nojekyll', 'robots.txt', 'README.md', 'IDENTITY.md', 'CONTRIBUTIONS.md', 'LICENSES.md', 'LICENSE-HALVETH-PIRL-2.0.md', 'HALVETH-RIGHTS.md', 'HALVETH-RIGHTS.json', 'halveth-rights.schema.json'];
for (const name of [...directories, ...files]) {
  const source = path.join(root, name);
  if (!fs.existsSync(source)) throw new Error(`Required public input missing: ${name}`);
  fs.cpSync(source, path.join(output, name), { recursive: true, filter: includeSiteInput });
}
if (!fs.existsSync(path.join(output, 'forschung', 'ashbound', 'index.html'))) throw new Error('ASHBOUND public route missing');
const pages = htmlFiles(output);
// Keep the atelier controller and mathematical model on the same release.
const researchDirectory=path.join(output,'entities','research');
const researchModules=fs.readdirSync(researchDirectory,{recursive:true}).filter(name=>/\.(?:mjs|js)$/.test(name)).map(name=>'entities/research/'+name.split(path.sep).join('/')).sort();
const researchModuleSet=new Set(researchModules);
const researchVersion=createHash('sha256').update([...researchModuleSet].sort().map(name=>name+'\n'+fs.readFileSync(path.join(output,name))).join('\n')).digest('hex');
for(const name of researchModules){
  const file=path.join(output,name),source=fs.readFileSync(file,'utf8');
  const versioned=source.replace(/((?:from\s*|import\s*\(\s*)['"])(\.\/?[^'"?]+)(['"])/g,(match,start,relative,end)=>{
    const target=path.relative(output,path.resolve(path.dirname(file),relative)).split(path.sep).join('/');
    return researchModuleSet.has(target)?start+relative+'?v='+researchVersion+end:match;
  });
  if(versioned!==source)fs.writeFileSync(file,versioned);
}
// Bind this module family to one release, including nested imports. A cached
// controller must not be paired with an older renderer after a Pages update.
const entityAssets=fs.readdirSync(path.join(output,'assets')).filter(name=>/^entity-.*\.(?:mjs|js|css)$/.test(name)).map(name=>'assets/'+name);
const entityModules=entityAssets.filter(name=>/\.(?:mjs|js)$/.test(name));
const entityVersion=createHash('sha256').update(entityModules.map(name=>name+'\n'+fs.readFileSync(path.join(output,name),'utf8')).join('\n')).digest('hex');
const entityModuleSet=new Set(entityModules);
for(const name of entityModules){
  const file=path.join(output,name),source=fs.readFileSync(file,'utf8');
  const versioned=source.replace(/((?:from\s*|import\s*\(\s*)['"])(\.\/?[^'"?]+)(['"])/g,(match,start,relative,end)=>{
    const target=path.relative(output,path.resolve(path.dirname(file),relative)).split(path.sep).join('/');
    return entityModuleSet.has(target)?start+relative+'?v='+entityVersion+end:match;
  });
  if(versioned!==source)fs.writeFileSync(file,versioned);
}
const thesisDir=path.join(output,'forschung','juri-thesis');
const thesisAssets=fs.readdirSync(thesisDir);
// Bind the browser-visible entry and its imported model to the same copied bytes.
for (const name of thesisAssets.filter(name=>name.endsWith('.js'))) {
  const file=path.join(thesisDir,name);
  const source=fs.readFileSync(file,'utf8');
  const built=source.replace(/(from\s+['"])(\.\/[^'"?]+\.mjs)(['"])/g,(match,start,importPath,end)=>{
    const dependency=path.resolve(thesisDir,importPath);
    if(path.dirname(dependency)!==thesisDir || !fs.existsSync(dependency)) throw new Error(`Missing local module: ${importPath}`);
    const digest=createHash('sha256').update(fs.readFileSync(dependency)).digest('hex');
    return start+importPath+'?v='+digest+end;
  });
  if(built!==source) fs.writeFileSync(file,built);
}
// Version shared presentation by the exact copied bytes, not a release label.
const assetDigests=Object.fromEntries([
  'assets/entry-scroll.js','assets/portal-shell.css','assets/portal-shell.js','languages/hub-language.css','languages/hub-language.js','languages/catalog.js','languages/singularity-cannon.js','languages/portal-chess.js','languages/scarlet-wissenschaftszoom.js','assets/mobile.css',
  'assets/capability-room.css','assets/capability-room.mjs','assets/capability-room-model.mjs','assets/capability-room-visual.mjs',
  'forschung/weltkeimwerk/core.js','forschung/weltkeimwerk/live-core.js',
  ...entityAssets,'assets/universe-data.js',
  'entities/research/app.mjs','entities/research/atelier.css',
  ...thesisAssets.filter(name=>/\.(css|js)$/.test(name)).map(name=>'forschung/juri-thesis/'+name)
].map(asset=>[asset,createHash('sha256').update(fs.readFileSync(path.join(output,asset))).digest('hex')]));
const roomController=path.join(output,'assets/capability-room.mjs');
let roomSource=fs.readFileSync(roomController,'utf8');
for(const name of ['capability-room-model.mjs','capability-room-visual.mjs']) roomSource=roomSource.replace("'./"+name+"'", "'./"+name+"?v="+assetDigests['assets/'+name]+"'");
fs.writeFileSync(roomController,roomSource);
assetDigests['assets/capability-room.mjs']=createHash('sha256').update(fs.readFileSync(roomController)).digest('hex');
for (const file of pages) {
  const relative=path.relative(output,file).split(path.sep).join('/');
  const relativeRoot='../'.repeat(relative.split('/').length-1);
  const standalonePage=[
    'index.html',
    'entities/research/index.html',
    'forschung/ashbound/index.html',
    'forschung/ashbound/play/index.html',
    'forschung/juri-thesis/index.html',
    'forschung/juri-thesis/wirkungswege.html',
    'forschung/juri-thesis/bruehl-atlas.html',
    'forschung/juri-thesis/wirtschaftslabor.html',
    'forschung/juri-thesis/chancenreise.html',
    'forschung/juri-thesis/konzept.html',
    'forschung/juri-thesis/rechtslabor.html',
    'forschung/juri-thesis/versand.html',
    'forschung/wegweiser/index.html',
    'forschung/wegweiser/en.html',
    'forschung/wegweiser/ru.html',
  ].includes(relative);
  const prefix=relativeRoot+'languages/';
  const html=fs.readFileSync(file,'utf8').replace(/<!-- HUB_LANGUAGES_START -->[\s\S]*?<!-- HUB_LANGUAGES_END -->/g,'').replace(/<!-- MOBILE_LAYOUT_START -->[\s\S]*?<!-- MOBILE_LAYOUT_END -->/g,'');
  const pageDictionaries={
    'forschung/singularity-cannon/index.html':'singularity-cannon.js',
    'forschung/portal-chess/index.html':'portal-chess.js',
    'forschung/scarlet-wissenschaftszoom/index.html':'scarlet-wissenschaftszoom.js',
  };
  const pageDictionary=pageDictionaries[relative]?'<script src="'+prefix+pageDictionaries[relative]+'" defer></script>':'';
  const tags=standalonePage?'':'<!-- HUB_LANGUAGES_START --><link rel="stylesheet" href="'+prefix+'hub-language.css"><script src="'+prefix+'catalog.js" defer></script>'+pageDictionary+'<script src="'+prefix+'hub-language.js" defer></script><!-- HUB_LANGUAGES_END -->';
  const mobile=standalonePage?'':'<!-- MOBILE_LAYOUT_START --><link rel="stylesheet" href="'+relativeRoot+'assets/mobile.css"><!-- MOBILE_LAYOUT_END -->';
  const archived=/forschung\/(?:ba-uebergangsraum|brightcast-starlight|de-anker-hela|halveth-research|handschriftliche-konvergenzen|microvalue|q-notizen|red-room-dialog|tagesstand-2026-09-13|usdai-sabr-kontext)\//;
  const curated=html.replace(/<a\b[^>]*href=[\"']([^\"']+)[\"'][^>]*>.*?<\/a>/gis,(m,url)=>archived.test(url)?'<a href=\"/halveth-scarlet/forschung/wegweiser/\">Technische Demos / Technical demos</a>':m);
  const built=entryPolicy(curated.replace(/(<head[^>]*>)/,match=>match+tags).replace(/<\/head>/i,mobile+'</head>'),relative);
  fs.writeFileSync(file,built.replace(/\b(src|href)=(["'])([^"']+)\2/g,(match,attribute,quote,url)=>{
    const pathname=url.split(/[?#]/)[0];
    if (/^(?:[a-z]+:|\/\/|#)/i.test(pathname)) return match;
    const linked=path.relative(output,path.resolve(path.dirname(file),pathname)).split(path.sep).join('/');
    return assetDigests[linked]?attribute+'='+quote+pathname+'?v='+assetDigests[linked]+quote:match;
  }));
}
const urls = pages.map(file => siteURL + path.relative(output, file).split(path.sep).join('/').replace(/index\.html$/, ''));
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(url => `  <url><loc>${url}</loc></url>`).join('\n') + '\n</urlset>\n';
fs.writeFileSync(path.join(output, 'sitemap.xml'), sitemap);
const result = checkLinks(output);
if (result.failures.length) throw new Error(JSON.stringify(result, null, 2));
const sourceCommit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
fs.writeFileSync(path.join(output, 'build-info.json'), JSON.stringify({ schema: 'halveth.scarlet-build.v2', sourceCommit, sourceTreeState: sourceTreeState(root), builtAt: new Date().toISOString(), htmlPages: pages.length, checkedReferences: result.checkedReferences, ...siteTreeReceipt(output) }, null, 2) + '\n');
console.log(`Build complete: ${pages.length} HTML pages, ${result.checkedReferences} local references; ${output}`);

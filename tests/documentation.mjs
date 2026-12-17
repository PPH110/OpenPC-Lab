// Validate portable documentation and the curated screenshot collection without a browser.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
const docs=path.join(root,'docs');
const read=file=>fs.readFileSync(file,'utf8');
function walk(dir){
 return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
  const file=path.join(dir,entry.name);
  assert(!entry.isSymbolicLink(),'Unexpected documentation symlink');
  return entry.isDirectory()?walk(file):[file];
 });
}
const files=walk(docs),markdown=[path.join(root,'README.md'),...files.filter(file=>file.endsWith('.md'))];
const images=files.filter(file=>file.endsWith('.png'));
const relative=file=>path.relative(root,file).replaceAll('\\','/');
const inside=file=>file===root||!path.relative(root,file).startsWith('..')&&!path.isAbsolute(path.relative(root,file));
const withoutFences=text=>text.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm,'');
function slugs(text){
 const seen=new Map(),out=new Set();
 for(const match of withoutFences(text).matchAll(/^#{1,6}\s+(.+?)\s*#*$/gm)){
  const base=match[1].toLowerCase().replace(/<[^>]*>/g,'').replace(/[^\p{L}\p{N}\p{M}\s_-]/gu,'').replace(/\s/g,'-');
  const count=seen.get(base)||0;seen.set(base,count+1);out.add(base+(count?'-'+count:''));
 }
 for(const match of text.matchAll(/\bid=["']([^"']+)["']/g))out.add(match[1]);
 return out;
}
function checkCase(file){
 if(file===root)return;
 const part=path.basename(file);assert(fs.readdirSync(path.dirname(file)).includes(part),'Incorrect filename case '+relative(file));
 if(path.dirname(file)!==root)checkCase(path.dirname(file));
}
const galleryImages=new Set(),readmeImages=new Set();
let linkCount=0,externalCount=0;
for(const file of markdown){
 const text=read(file),label=relative(file),plain=withoutFences(text);
 const pageImages=label==='docs/guides/gallery.md'?galleryImages:label==='README.md'?readmeImages:null;
 assert.doesNotMatch(text,/[\u3400-\u9fff]/u,'English documentation '+label);
 assert.doesNotMatch(text,/file:\/\/\/|\b[A-Za-z]:[\\/]|\/Users\/|\/home\/|\\\\[^\s\\]+\\/i,'Personal or absolute filesystem path '+label);
 assert.doesNotMatch(text,/(?:github_pat_|gh[pousr]_|glpat-)[A-Za-z0-9_\-]{15,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,'Credential '+label);
 for(const match of plain.matchAll(/!?\[[^\]\n]*\]\((<[^>\n]+>|[^\s)]+)(?:\s+"[^"]*")?\)/g)){
  const value=match[1].replace(/^<|>$/g,''),isImage=match[0].startsWith('!');
  if(!isImage&&/^(?:https?:|mailto:)/i.test(value)){externalCount++;continue}
  linkCount++;
  assert(!/^[a-z][a-z\d+.-]*:/i.test(value),'Unsupported link scheme '+label);
  const [location,fragment]=value.split('#'),clean=decodeURIComponent(location.split('?')[0]);
  const target=clean?path.resolve(path.dirname(file),clean):file;
  assert(inside(target),'Link escapes repository '+label);
  assert(fs.existsSync(target),'Missing '+label+' -> '+value);checkCase(target);
  if(isImage){
   assert(value.trim()&&/!\[[^\]]+\]/.test(match[0]),'Missing image alt text '+label);
   const image=relative(target);
   assert(image.startsWith('docs/images/')&&image.endsWith('.png'),'Expected local PNG '+label);
   if(pageImages){
    assert(!pageImages.has(image),'Repeated image in '+label+' -> '+image);
    pageImages.add(image);
   }
  }
  if(fragment&&target.endsWith('.md'))assert(slugs(read(target)).has(decodeURIComponent(fragment)),'Missing heading '+label+' -> '+value);
 }
}
assert.equal(galleryImages.size,images.length,'The gallery must include every screenshot once');
const hashes=new Map();
for(const file of images){
 const buffer=fs.readFileSync(file),label=relative(file);assert.equal(buffer.subarray(0,8).toString('hex'),'89504e470d0a1a0a',label);
 assert.match(path.basename(file),/^[a-z0-9]+(?:-[a-z0-9]+)*\.png$/,'Semantic screenshot name '+label);
 assert(galleryImages.has(label),'Screenshot missing from gallery '+label);
 const digest=createHash('sha256').update(buffer).digest('hex');
 assert(!hashes.has(digest),'Duplicate PNGs: '+hashes.get(digest)+' and '+label);
 hashes.set(digest,label);
 let offset=8,header=false,end=false;
 while(offset<buffer.length){
  const size=buffer.readUInt32BE(offset),type=buffer.toString('ascii',offset+4,offset+8);offset+=12+size;
  assert(offset<=buffer.length,'Truncated PNG '+label);
  assert(['IHDR','IDAT','IEND','sRGB','gAMA','pHYs'].includes(type),'Review new image metadata '+label+' '+type);
  if(type==='IHDR'){assert(!header);header=true}
  if(type==='IEND'){assert.equal(size,0);end=true;break}
 }
 assert(header&&end&&offset===buffer.length,'Invalid PNG container '+label);
}
const readme=read(path.join(root,'README.md'));
assert(readmeImages.size>=10,'Keep the README illustrated');
for(const image of readmeImages)assert(!image.endsWith('-zh.png'),'English README screenshots');
assert.match(readme,/Code → Download ZIP/);assert.match(readme,/Extract the entire archive/);assert.match(readme,/English and Chinese/);
const help=read(path.join(root,'src','help.js'));
for(const [,file] of help.matchAll(/image\('([^']+)'/g)){
 assert(file.startsWith('images/')&&file.endsWith('.png')&&!file.endsWith('-zh.png'),'Shared English help image');
 assert(fs.statSync(path.join(docs,file)).size>500,'Missing help screenshot');
}
assert.equal([...help.matchAll(/image\('([^']+)'/g)].length,16,'Eight figures for each help language');
assert(!fs.existsSync(path.join(docs,'help-en')),'Remove retired help diagrams');
assert(!fs.readdirSync(docs).some(name=>/^\d{2}-.*\.md$/.test(name)),'Consolidate version-by-version notes');
for(const [,file] of read(path.join(root,'index.html')).matchAll(/(?:src|href)="([^"#]+)"/g)){
 if(/^(?:https?:|data:)/.test(file))continue;
 assert(fs.statSync(path.join(root,file)).isFile(),'Missing entry asset '+file);
}
const sandbox={window:{},AbortController,setTimeout,clearTimeout,console:{warn(){},log(){}}};vm.createContext(sandbox);vm.runInContext(read(path.join(root,'vendor','three.js')),sandbox);
assert.equal(sandbox.window.THREE.REVISION,'180');
assert.match(read(path.join(root,'vendor','THREE-LICENSE.txt')),/three\.js authors/);
assert.match(read(path.join(root,'LICENSE')),/MIT License/);
assert(read(path.join(root,'.gitignore')).includes('/artifacts/'),'Ignore generated artifacts');
for(const file of ['check.mjs','bench.mjs','tests/visual.mjs'])assert.doesNotMatch(read(path.join(root,file)),/path\.join\(root,'docs'/,'Generated output must stay outside curated docs');
console.log('PASS',markdown.length,'English Markdown documents,',linkCount,'local links,',externalCount,'external links skipped,',hashes.size,'unique gallery PNGs,',readmeImages.size,'README images, bilingual help and runtime licenses');

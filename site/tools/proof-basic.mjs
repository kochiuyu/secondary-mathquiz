// Render one reproducible full Unit 1 paper in both languages and verify the printed files.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {basicFamilies} from '../src/math/basic.mjs';
import {createPaper,identity,validatePaper} from '../src/papers/paper.mjs';
import {paginate,printableDocument} from '../src/papers/render.mjs';

const directory=process.argv[2],chrome=process.env.MATHQUIZ_CHROME;
if(!directory||!chrome)throw Error('Supply an output directory and set MATHQUIZ_CHROME to the print browser.');
mkdirSync(directory,{recursive:true});
const compact=s=>s.normalize('NFKC').replace(/\s+/gu,'');
const ids=basicFamilies.map(f=>f.id);
for(const lang of ['en','zh']){
 // This paper includes 28 = 2² × 7, a two-step GCD, and a three-column LCM with carried entries.
 const spec=createPaper(ids,'basic-review-1604',ids.length,lang);
 spec.title=lang==='en'?'Basic computation':'基礎計算';
 for(const item of spec.items)item.lines=6;
 validatePaper(spec);
 const fingerprint=await identity(spec);
 for(const key of [false,true]){
  const name=lang+'-'+(key?'key':'pupil'),base=path.resolve(directory,name),pdf=base+'.pdf';
  const groups=paginate(spec,key);
  writeFileSync(base+'.html',printableDocument(spec,fingerprint,key));
  execFileSync(chrome,['--headless=new','--no-first-run','--disable-dev-shm-usage','--no-pdf-header-footer',
   '--user-data-dir='+path.resolve(directory,'print-profile'),'--print-to-pdf='+pdf,pathToFileURL(base+'.html').href],{timeout:45000});
  const info=execFileSync('pdfinfo',[pdf],{encoding:'utf8'});
  assert.equal(Number(info.match(/^Pages:\s*(\d+)/m)?.[1]),groups.length,name+' physical page count');
  const size=info.match(/^Page size:\s*([\d.]+) x ([\d.]+) pts/m);
  assert.ok(size&&Math.abs(Number(size[1])-595.28)<2&&Math.abs(Number(size[2])-841.89)<2,name+' A4 dimensions');
  const extracted=execFileSync('pdftotext',['-layout','-enc','UTF-8',pdf,'-'],{encoding:'utf8'});
  const pages=extracted.trimEnd().split('\f');
  assert.equal(pages.length,groups.length);
  for(const [i,page] of pages.entries()){
   const text=compact(page);
   assert.ok(text.includes(fingerprint.slice(0,12))&&text.includes(key?'KEY':'PAPER')&&text.includes((i+1)+'/'+groups.length),name+' footer on page '+(i+1));
   for(const [j,item] of groups[i].items.entries()){
    const number=groups[i].start+j+1;
    // A long prompt may wrap beside the mark column. Its number and first words identify the question.
    const prefix=compact(item.question.prompt[lang]).slice(0,lang==='en'?23:11);
    assert.ok(text.includes(number+'.'+prefix),name+' question '+number+' on page '+(i+1));
    if(item.question.diagram?.type==='short-division'){
     const caption=key?(lang==='en'?'One short-division method':'短除法示例'):(lang==='en'?'Short-division record':'短除法記錄表');
     assert.ok(text.includes(compact(caption)),name+' ladder for question '+number);
    }
   }
   assert.equal(text.includes(compact(lang==='en'?'Local sample marking':'本機示例評分')),key,name+' answer-key separation');
  }
  console.log('BASIC_PDF '+JSON.stringify({name,pages:pages.length,questions:ids.length,workingLines:6,format:'A4',fingerprint:fingerprint.slice(0,12)}));
 }
}

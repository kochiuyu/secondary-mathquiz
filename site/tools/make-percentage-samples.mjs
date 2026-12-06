import fs from 'node:fs';
import {createPaper,identity} from '../src/papers/paper.mjs';
import {printableDocument,paginate} from '../src/papers/render.mjs';
import {generatePercentage} from '../src/math/percentages.mjs';
const dir=new URL('../samples/percentages/',import.meta.url);fs.mkdirSync(dir,{recursive:true});const results=[];
for(const lang of ['en','zh']){
 const spec=createPaper(['PC01','PC02','PC03','PC04','PC05','PC06','PC07','PC08'],'percentage-print-v1',8,lang);spec.title=lang==='en'?'Percentages - pilot draft':'百分法 — 試行草稿';spec.items.forEach(item=>{item.lines=6;item.question=generatePercentage(item.question.id,item.question.seed,1);});const hash=await identity(spec);
 fs.writeFileSync(new URL(lang+'_Specification.json',dir),JSON.stringify(spec,null,2));
 for(const [key,label] of [[false,'Student'],[true,'Solutions']]){fs.writeFileSync(new URL(lang+'_'+label+'.html',dir),printableDocument(spec,hash,key));results.push({lang,document:label,pages:paginate(spec,key).length,specification_sha256:hash,actual_browser_layout:'pending',actual_pdf:'pending'});}
}
fs.writeFileSync(new URL('generation.json',dir),JSON.stringify({state:'generated HTML; browser/PDF review separate',results},null,2));console.log(JSON.stringify(results));

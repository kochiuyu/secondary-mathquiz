import {Q} from '../math/exact.mjs';
import {snTickNames} from '../math/signed-applications.mjs';

function snTickDescription(index,lang){
 const n=index-4,letter=snTickNames[index],dist=Math.abs(n);
 return lang==='zh'?(n?`${letter}，零${n<0?'左':'右'}方 ${dist} 小格`:`${letter}，原點`):
  (n?`${letter}, ${dist} ${dist===1?'interval':'intervals'} ${n<0?'left':'right'} of zero`:`${letter}, the origin`);
}
function snAxis(model,lang,worked=false){
 const z=lang==='zh',limit=4/model.denominator,step=new Q(1,model.denominator).toString();
 const description=z?`A 至 I 由左至右等距排列。A 是 ${-limit}，E 是 0，I 是 ${limit}。每格 ${step} 個單位。`:
  `Ticks A to I run from left to right in equal intervals of ${step} unit. A is ${-limit}, E is 0 and I is ${limit}.`;
 const x=i=>25+50*i;
 const ticks=[...snTickNames].map((letter,i)=>`<path d="M${x(i)} 35v14" stroke-width="2"/><text x="${x(i)}" y="76">${letter}</text>${i%4===0?`<text x="${x(i)}" y="24">${(i-4)/model.denominator}</text>`:''}`).join('');
 const pos=x(model.offset+4);
 const mark=worked?`<path data-sn-mark="${snTickNames[model.offset+4]}" d="M${pos-6} 36l12 12m0 -12l-12 12" fill="none" stroke="#135d56" stroke-width="3.5"/>`:'';
 const alt=description+(worked?' '+snTickDescription(model.offset+4,lang)+(z?' 已標示。':' is marked.'):'');
 const svg=`<svg viewBox="0 0 450 88" role="img" aria-label="${alt}" style="display:block;width:100%;height:auto"><g stroke="#243d50" stroke-width="2"><path d="M6 42h438m-5 -4l5 4l-5 4"/></g><g fill="#243d50" stroke="#243d50" text-anchor="middle" font-size="17" font-family="sans-serif" style="paint-order:stroke;stroke-width:.35">${ticks}</g>${mark}</svg>`;
 return {svg,description};
}

export function signedPlacementDiagram(q,lang,worked=false){
 const {svg,description}=snAxis(q.model,lang,worked);
 return `<figure class="sn-plot" data-sn-axis="${worked?'worked':'blank'}" style="max-width:30rem;margin:.6rem 0">${svg}<figcaption>${description}</figcaption></figure>`;
}

export function signedPlacementControl(q,input,lang,name='answer'){
 const {svg,description}=snAxis(q.model,lang);
 return `<fieldset class="sn-point-field"><legend>${lang==='zh'?'在刻度上選點':'Choose a tick on the line'}</legend><p>${description}</p><div class="sn-plot-area">${svg}<div class="sn-point-targets">${[...snTickNames].map((letter,i)=>`<label><input type="radio" name="${name}" value="${letter}" aria-label="${snTickDescription(i,lang)}"${input===letter?' checked':''}><span aria-hidden="true"></span></label>`).join('')}</div></div></fieldset>`;
}
const snStudyModel={kind:'placement',denominator:2,offset:-3};
export function signedStudyMessage(selected,lang){
 const i=snTickNames.indexOf(selected);
 if(selected.length!==1||i<0)return lang==='zh'?'請先選一個刻度。':'Choose a tick to try it.';
 const v=new Q(i-4,2).toString();
 return lang==='zh'?`你選了 ${selected}，其數值是 ${v}。${i===1?'正確。從零向左數三小格，每格半個單位，便到達 −3/2。':'從零向左數三小格，每小格是半個單位。'}`:
  `You chose ${selected}, which represents ${v}. ${i===1?'Correct. Three half-unit intervals left of zero reach −3/2.':'Count three half-unit intervals left from zero.'}`;
}
export function signedStudyPlacement(selected,lang){
 return `<section class="panel"><h2>${lang==='zh'?'把 −3/2 標在數線上':'Place −3/2 on the line'}</h2>${signedPlacementControl({model:snStudyModel},selected,lang,'sn-study-tick')}<p id="sn-study-result" aria-live="polite">${signedStudyMessage(selected,lang)}</p></section>`;
}

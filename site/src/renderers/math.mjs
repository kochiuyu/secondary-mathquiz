import {indexMath} from './index-math.mjs';
export {indexMath};
import {inequalityLine} from './inequality-diagrams.mjs';
import {constructionDiagram} from './construction.mjs';
import {surdMath} from './surds.mjs';
import {rationalMath,rationalDiagram} from './rational-diagrams.mjs';
import {estimationDiagram,estimationReceipt} from './estimation-diagrams.mjs';
import {ratioDiagram,ratioWorkTable} from './ratio-diagrams.mjs';
import {percentageDiagram,percentageWorkTable} from './percentage-diagrams.mjs';
import {basicLadderDiagram} from './basic-ladder.mjs';
import {basicDiagram} from './basic-diagrams.mjs';
import {inquiryDiagram} from './inquiry.mjs';
import {presentationDiagram} from './presentation.mjs';
import {measurementDiagram} from './measurement.mjs';
import {centralDiagram} from './central-tendency.mjs';
import {organisationDiagram} from './organisation.mjs';
import {coordinateDiagram} from './coordinates.mjs';
import {investigationsDiagram} from './investigations.mjs';
import {fieldworkDiagram} from './fieldwork.mjs';
import {simultaneousDiagram} from './simultaneous.mjs';
import {identitiesDiagram} from './identities.mjs';
import {polynomialsDiagram} from './polynomials.mjs';
import {probabilityDiagram} from './probability.mjs';
import {centresDiagram} from './centres.mjs';
import {mensurationDiagram} from './mensuration.mjs';
import {trigonometryDiagram} from './trigonometry.mjs';
import {frequencyDiagram} from './frequency.mjs';
import {sectionDiagram} from './section.mjs';
import {changesDiagram} from './changes.mjs';
import {expectationDiagram} from './expectation.mjs';
import {formulaeDiagram} from './formulae.mjs';
import {quadDiagram} from './quad.mjs';
import {similarDiagram} from './similar.mjs';
import {sectorDiagram} from './sectors.mjs';
import {groupedDiagram} from './grouped.mjs';
import {pythagorasDiagram} from './pythagoras.mjs';
import {congruentDiagram} from './congruent.mjs';
import {solidDiagram} from './solids.mjs';
import {polygonDiagram} from './polygons.mjs';
import {angleDiagram} from './angles.mjs';
import {signedPlacementDiagram} from './signed-placement.mjs';
import {signedNumberLine} from './number-line.mjs';
import {equationDiagram,equationFractionMath} from './equation-diagrams.mjs';
import {expressionDiagram,expressionNotation} from './expression-diagrams.mjs';
export const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const optionLabel=(o,lang='en')=>typeof o.label==='string'?o.label:o.label?.[lang]||'';
export const optionContent=(o,lang='en')=>o.notation==='index'?indexMath(optionLabel(o,lang)):o.diagram?.type==='inequality-line'?inequalityLine(o.diagram,lang)+`<span class="inequality-graph-description">${escape(optionLabel(o,lang))}</span>`:escape(optionLabel(o,lang));
export function math(text,id='',lang='en'){
 if (text === '') return '';
 if(id==='EX05'||id==='EX07'){
  const notation=expressionNotation(text,id);
  if(notation)return notation;
 }
 if(id==='EQ07'){
  const fraction=equationFractionMath(text);if(fraction)return fraction;
 }
 if(id==='RP06'){
  const workers=/^(\d+) workers → (\d+) h; (\d+) workers → \?$/.exec(text);
  if(workers){
   const [,first,hours,second]=workers,zh=lang==='zh',label=zh?'人':' workers',hourUnit=zh?'小時':' h';
   const description=zh?`${first} 人需 ${hours} 小時。${second} 人需要多少小時？`:text;
   return `<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="${escape(description)}"><mrow><mn>${first}</mn><mtext>${label}</mtext><mo>→</mo><mn>${hours}</mn><mtext>${hourUnit}</mtext><mo>;</mo><mn>${second}</mn><mtext>${label}</mtext><mo>→</mo><mo>?</mo></mrow></math>`;
  }
 }
 if(/^(?:IX08|IX09|IX10)$/.test(id))return radixMath(text,lang);
 if(id.startsWith('IX'))return indexMath(text);
 const surdNotation=surdMath(text);if(surdNotation)return surdNotation;
 const rootNotation=rationalMath(text);if(rootNotation)return rootNotation;
 // Render our authored, bounded fixture notation with native MathML; text fallback is its aria-label.
 const tokens=String(text).match(/\d+\/\d+|\d+(?:\.\d+)?|[A-Za-zαβγ]|[^\s]/g)||[],parts=[];
 for(let i=0;i<tokens.length;i++){
  const v=tokens[i];if(v==='²'&&parts.length){parts.push(`<msup>${parts.pop()}<mn>2</mn></msup>`);continue;}if(v==='ₙ'&&parts.length){parts.push(`<msub>${parts.pop()}<mi>n</mi></msub>`);continue;}
  if(v==='^'&&parts.length&&/^[0-9?]$/.test(tokens[i+1]||'')){parts.push(`<msup>${parts.pop()}${tokens[i+1]==='?'?'<mo>?</mo>':'<mn>'+tokens[i+1]+'</mn>'}</msup>`);i++;continue;}
  parts.push(/^\d+\/\d+$/.test(v)?`<mfrac><mn>${v.split('/')[0]}</mn><mn>${v.split('/')[1]}</mn></mfrac>`:/^\d+(?:\.\d+)?$/.test(v)?`<mn>${v}</mn>`:/^[A-Za-zαβγ]$/.test(v)?`<mi>${v}</mi>`:`<mo>${escape(v)}</mo>`);
 }
 const body=parts.join('');
 return `<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="${escape(text)}"><mrow>${body}</mrow></math>`;
}
export function diagram(q,lang='en',worked=false){
 if(!q.diagram)return '';
 const d=q.diagram;
 if (d.type === 'investigations-grid') return investigationsDiagram(q,lang,worked);
 if (d.type === 'fieldwork-grid') return fieldworkDiagram(q,lang,worked);
 if (d.type === 'simultaneous-grid') return simultaneousDiagram(q,lang,worked);
 if (d.type === 'identities-grid') return identitiesDiagram(q,lang,worked);
 if (d.type === 'polynomials-grid') return polynomialsDiagram(q,lang,worked);
 if (d.type === 'probability-grid') return probabilityDiagram(q,lang,worked);
 if (d.type === 'centres-figure') return centresDiagram(q,lang,worked);
 if (d.type === 'mensuration-figure') return mensurationDiagram(q,lang,worked);
 if (d.type === 'trigonometry-figure') return trigonometryDiagram(q,lang,worked);
 if (d.type === 'frequency-figure') return frequencyDiagram(q,lang,worked);
 if (d.type === 'section-figure') return sectionDiagram(q,lang,worked);
 if (d.type === 'changes-figure') return changesDiagram(q,lang,worked);
 if (d.type === 'expectation-figure') return expectationDiagram(q,lang,worked);
 if (d.type === 'formulae-figure') return formulaeDiagram(q,lang,worked);
 if (d.type === 'quad-figure') return quadDiagram(q,lang,worked);
 if (d.type === 'similar-figure') return similarDiagram(q,lang,worked);
 if (d.type === 'circle-sector') return sectorDiagram(q,lang,worked);
 if (d.type === 'grouped-means') return groupedDiagram(q,lang,worked);
 if (d.type === 'pythagoras') return pythagorasDiagram(q,lang,worked);
 if (d.type === 'congruent-triangle') return congruentDiagram(q,lang,worked);
 if (d.type === 'solid-figure') return solidDiagram(q,lang,worked);
 if (d.type === 'inquiry') return inquiryDiagram(q,lang,worked);
 if (d.type === 'presentation') return presentationDiagram(q,lang,worked);
 if (d.type === 'measurement') return measurementDiagram(q,lang,worked);
 if (d.type === 'central-data') return centralDiagram(q,lang,worked);
 if (d.type === 'organisation-data') return organisationDiagram(q, lang, worked);
 if (d.type === 'coordinate-grid') return coordinateDiagram(d, lang, worked);
 if (d.type === 'polygon-model') return polygonDiagram(d, lang, worked);
 if(d.type==='construction-model')return constructionDiagram(d,lang);
 if(d.type==='rational-model')return rationalDiagram(d,lang);
 if(d.type==='estimation-receipt')return estimationReceipt(d,lang,worked);
 if(d.type==='estimation-model')return estimationDiagram(d,lang);
 if(d.type==='ratio-link'||d.type==='ratio-plan-key')return ratioWorkTable(q,lang,worked);
 if(d.type==='ratio-model')return ratioDiagram(d,lang);
 if(d.type==='percentage-offers'||d.type==='percentage-periods')return percentageWorkTable(q,lang,worked);
 if(d.type==='percentage-model')return percentageDiagram(d,lang);
 if(d.type==='short-division')return basicLadderDiagram(q,lang,worked);
 if(d.type==='basic-model')return basicDiagram(q,lang);
 if(d.type==='angle-geometry')return angleDiagram(q,lang,worked);
 if(['equation-check','equation-steps','equation-balance','fee-table','shelf-transfer','perimeter-length'].includes(d.type))return equationDiagram(q,lang,worked);
 if(['area-formula','sequence-cards','term-table','input-output','bead-pattern'].includes(d.type))return expressionDiagram(q,lang,worked);
 if(d.type==='signed-placement')return signedPlacementDiagram(q,lang,worked);
 if(d.type==='signed-line')return signedNumberLine(q,lang,worked);
 if(d.type==='line'){
  const min=Math.min(-15,d.a,d.a+d.b)-2,max=Math.max(15,d.a,d.a+d.b)+2,pos=n=>30+(n-min)/(max-min)*420;
  const ticks=Array.from({length:max-min+1},(_,i)=>min+i).filter(n=>n%5===0).map(n=>`<path d="M${pos(n)} 43v14"/><text x="${pos(n)}" y="78">${n}</text>`).join('');
  return `<svg viewBox="0 0 480 105" role="img" aria-label="${lang==='zh'?'有向數數線，標示起點。':'Signed number line showing the starting value.'}"><g class="ink"><path d="M25 50H455"/>${ticks}</g><circle cx="${pos(d.a)}" cy="50" r="6" fill="#196c65"/><text x="${pos(d.a)}" y="27" class="start">${d.a}</text></svg>`;
 }
 if(d.type==='angle'){
  // The known angle is measured from the left ray; x occupies the remaining angle.
  const theta=(180-d.a)*Math.PI/180,x=240+135*Math.cos(theta),y=140-135*Math.sin(theta);
  return `<svg viewBox="0 0 480 170" role="img" aria-label="${lang==='zh'?`直線上的兩個鄰角；已知一角為 ${d.a} 度，另一角為 x。`:`Two adjacent angles on a straight line; one is ${d.a} degrees and the other is x.`}"><path d="M35 140H445M240 140L${x} ${y}" class="ink"/><path d="M200 140A40 40 0 0 1 ${240+40*Math.cos(theta)} ${140-40*Math.sin(theta)}" fill="none" stroke="#196c65" stroke-width="2"/><text x="165" y="112">${d.a}°</text><text x="305" y="118">x</text><circle cx="240" cy="140" r="3" fill="#173349"/></svg>`;
 }
 return `<svg viewBox="0 0 480 110" role="img" aria-label="${lang==='zh'?'等式兩邊必須進行相同運算。':'Apply the same operation to both sides of the equation.'}"><path d="M90 45H390M240 45V95M205 95H275M120 45L90 80H150ZM360 45L330 80H390Z" class="ink"/><text x="120" y="28">${d.a}x ${d.b<0?'−':'+'} ${Math.abs(d.b)}</text><text x="360" y="28">${d.c}</text></svg>`;
}

export function radixMath(text,lang='en'){
 const parts=/^([01]+)_2$|^([0-9]+)_10$|^([0-9A-Fa-f]+)_16$/.exec(String(text));
 if(!parts)return indexMath(text);
 const base=parts[1]?2:parts[2]?10:16, digits=parts[1]??parts[2]??parts[3];
 const label=lang==='zh'?(base===2?'二進數 ':base===10?'十進數 ':'十六進數 ')+digits:digits+' (base '+base+')';
 return '<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="'+escape(label)+'"><msub><mn>'+digits+'</mn><mn>'+base+'</mn></msub></math>';
}

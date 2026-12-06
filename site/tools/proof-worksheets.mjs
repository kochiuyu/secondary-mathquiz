// Print the same saved question set in both languages and check the resulting physical PDF pages.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {percentageSaleSigns,percentagePeriodValues} from '../src/math/percentages.mjs';
import {createPaper,identity,validatePaper} from '../src/papers/paper.mjs';
import {paginate,printableDocument} from '../src/papers/render.mjs';

export async function proofWorksheets({ids,seed,titles,tag,checkQuestion},directory=process.argv[2]){
 const chrome=process.env.MATHQUIZ_CHROME;
 if(!directory||!chrome)throw Error('Supply an output directory and set MATHQUIZ_CHROME to the print browser.');
 mkdirSync(directory,{recursive:true});
 const compact=s=>s.normalize('NFKC').replace(/\s+/gu,'');
 for(const lang of ['en','zh']){
  const spec=createPaper(ids,seed,ids.length,lang);
  spec.title=titles[lang];
  for(const item of spec.items)item.lines=6;
  validatePaper(spec);
  const fingerprint=await identity(spec);
  for(const key of [false,true]){
   const name=lang+'-'+(key?'key':'pupil'),base=path.resolve(directory,name),pdf=base+'.pdf';
   const groups=paginate(spec,key);
   writeFileSync(base+'.html',printableDocument(spec,fingerprint,key));
   const windowsPrintArgs=process.platform==='win32'?['--disable-crashpad-for-testing','--disable-background-networking','--no-default-browser-check']:[];
   execFileSync(chrome,['--headless=new',...windowsPrintArgs,'--no-first-run','--disable-dev-shm-usage','--no-pdf-header-footer',
    '--user-data-dir='+path.resolve(directory,'print-profile'),'--print-to-pdf='+pdf,pathToFileURL(base+'.html').href],{timeout:45000,windowsHide:true});
   const info=execFileSync('pdfinfo',[pdf],{encoding:'utf8'});
   assert.equal(Number(info.match(/^Pages:\s*(\d+)/m)?.[1]),groups.length,name+' physical page count');
   const size=info.match(/^Page size:\s*([\d.]+) x ([\d.]+) pts/m);
   assert.ok(size&&Math.abs(Number(size[1])-595.28)<2&&Math.abs(Number(size[2])-841.89)<2,name+' A4 dimensions');
   const extracted=execFileSync('pdftotext',['-layout','-enc','UTF-8',pdf,'-'],{encoding:'utf8'});
   const pages=extracted.trimEnd().split('\f');
   // Content-stream order keeps heading text together when a marks column falls beside it.
   const rawPages=execFileSync('pdftotext',['-raw','-enc','UTF-8',pdf,'-'],{encoding:'utf8'}).trimEnd().split('\f');
   assert.equal(rawPages.length,groups.length);
   assert.equal(pages.length,groups.length);
   for(const [i,page] of pages.entries()){
    const text=compact(page),raw=compact(rawPages[i]);
    assert.ok(text.includes(fingerprint.slice(0,12))&&text.includes(key?'KEY':'PAPER')&&text.includes((i+1)+'/'+groups.length),name+' footer on page '+(i+1));
    for(const [j,item] of groups[i].items.entries()){
     const number=groups[i].start+j+1;
     // A long prompt may wrap beside the mark column. Its number and first words identify the question.
     const prefix=compact(item.question.prompt[lang]).slice(0,lang==='en'?23:11);
     const heading=number+'.'+prefix;
     assert.ok(text.includes(heading)||raw.includes(heading),`${name} question ${number} on page ${i+1}, expected ${heading}. Extracted text: ${raw.slice(0,850)}`);
     if(checkQuestion){
      const printed=value=>text.includes(compact(value))||raw.includes(compact(value));
      checkQuestion({question:item.question,lang,key,page,compact,printed});
     }
     if(item.question.id.startsWith('PD')){
      const q=item.question,printed=value=>raw.includes(compact(value))||text.includes(compact(value));
      assert.equal(printed(q.solution[lang]),key,name+' worked chart solution for '+q.id);
      if(q.options){
       const rows=page.split('\n').map(compact);
       for(const [index,option] of q.options.entries()){
        const choice=String.fromCharCode(65+index)+'.'+compact(option.label[lang]);
        assert.ok(rows.includes(choice),name+' separate printed choice '+choice+' for '+q.id);
       }
      }
      if(q.id==='PD11'){
       assert.ok(printed(lang==='en'?'Individual waiting times (minutes)':'輪候時間原始記錄（分鐘）'),name+' raw waits');
       assert.equal(printed(lang==='en'?'Distribution of waiting times':'輪候時間分佈'),key,name+' worked tally');
       assert.equal(printed(lang==='en'?'Drawing grid for your own scale':'繪圖區（可自行標示刻度）'),!key,name+' drawing grid');
      }
      if(q.id==='PD12')for(const unit of (lang==='en'?['Rain (mm)','Mean temp. (°C)']:['雨量（毫米）','平均氣溫（°C）']))
       assert.ok(printed(unit),name+' unit on the mixed chart');
      if(q.id==='PD13'){
       assert.ok(printed(lang==='en'?'Survey records':'調查記錄'),name+' survey records');
       assert.equal(printed(lang==='en'?'Percentage of survey respondents choosing each club':'選擇各學會的受訪學生百分比'),key,name+' corrected bar chart');
      }
     }
     if(item.question.diagram?.type==='inquiry'){
      const q=item.question,m=q.model,zh=lang==='zh',printed=value=>raw.includes(compact(value))||text.includes(compact(value));
      assert.ok(printed(q.rule[lang]),name+' supplied conditions for '+q.id);
      assert.equal(printed(q.solution[lang]),key,name+' possible investigation solution for '+q.id);
      assert.equal(printed(q.reasonRubric[lang]),key,name+' review criteria for '+q.id);
      assert.equal(printed(zh?'猜想或結論':'Conjecture or conclusion'),!key,name+' conclusion space for '+q.id);
      if(q.id==='IQ07'){
       assert.ok(printed(zh?'原有桌子及三個可選位置':'Existing tables and three possible positions'),name+' seating diagram');
       assert.ok(printed(zh?'相接邊數':'Shared sides'),name+' contact record');
      }
      if(q.id==='IQ08'){
       assert.ok(printed(zh?'垂直邊長':'Depth')&&printed(zh?'沿牆邊長':'Length along wall'),name+' garden dimensions');
       assert.equal(printed(zh?`可用牆長最多 ${m.wall+2} 米的所有設計`:`All designs fitting up to ${m.wall+2} m of wall`),key,name+' complete designs table');
      }
      if(q.id==='IQ09'){
       assert.ok(printed(zh?'各時段的模擬輪候時間（分鐘）':'Simulated waits by arrival period (minutes)'),name+' original groups');
       for(const values of [m.a.quiet,m.a.busy,m.b.quiet,m.b.busy])assert.ok(printed(values.join(', ')),name+' raw arrival times');
      }
     }
     if(item.question.id.startsWith('CT')){
      const q=item.question,printed=value=>raw.includes(compact(value))||text.includes(compact(value));
      assert.equal(printed(q.solution[lang]),key,name+' worked solution for '+q.id);
      assert.ok(printed(q.model.caption[lang]),name+' data caption for '+q.id);
      if(q.options)for(const [index,option] of q.options.entries())
       assert.ok(printed(String.fromCharCode(65+index)+'.'+option.label[lang]),name+' choice for '+q.id);
      const worked={CT09:['Individual waits in order (minutes)','逐項排列的輪候時間（分鐘）'],CT10:['Check each candidate','逐一檢查候選值'],CT11:['One possible second group in order (minutes)','第二組的一個可行例子，依次排列（分鐘）']};
      if(worked[q.id])assert.equal(printed(worked[q.id][lang==='zh'?1:0]),key,name+' worked display for '+q.id);
      if(q.id==='CT09'&&q.model.kind==='mean-stems')assert.ok(printed(lang==='zh'?'圖例':'Key'),name+' stem-and-leaf key');
      if(q.id==='CT10')assert.ok(printed(lang==='zh'?'候選輪候時間（分鐘）':'Candidate waits (minutes)'),name+' candidate list');
     }
     if(item.question.id.startsWith('OD')){
      const q=item.question, printed=value=>raw.includes(compact(value))||text.includes(compact(value));
      assert.equal(printed(q.solution[lang]),key,name+' solution for '+q.id);
      const captions={
       OD09:lang==='en'?['Recorded numbers in each list']:['兩組各自的記錄數值'],
       OD10:lang==='en'?['Original frequencies','Corrected frequencies']:['原有的頻數','修正後的頻數'],
       OD11:lang==='en'?['Class width','Frequency table using your class width']:['組距','自訂組距的頻數分佈表']
      };
      for(const caption of captions[q.id]||[])assert.ok(printed(caption),name+' '+q.id+' figure caption');
      if(q.options)for(const option of q.options)assert.ok(printed(option.label[lang]),name+' choice for '+q.id);
     }
     if(item.question.id.startsWith('RC')){
      const q=item.question, printed=value=>raw.includes(compact(value))||text.includes(compact(value));
      assert.equal(printed(q.solution[lang]),key,name+' worked coordinate solution for '+q.id);
      const captions={
       RC09:lang==='en'?['Start at A to plot B.','the required endpoint B.']:['從 A 出發標示 B。','所求端點 B。'],
       RC10:lang==='en'?['The shaded garden is triangle ABC.','The dashed rectangle AKLM']:['陰影部分是三角形 ABC。','虛線顯示外接長方形 AKLM。'],
       RC11:lang==='en'?['The arrow shows the given displacement',q.model.inverse?'the reverse move from B′ to B.':'The two arrows show the same displacement']:['箭咀表示由 A 至 A′ 的已知位移。',q.model.inverse?'由 B′ 反向還原至 B。':'兩個箭咀表示由 A 至 A′']
      };
      if(captions[q.id])assert.ok(printed(captions[q.id][key?1:0]),name+' figure caption for '+q.id);
     }
     if(item.question.id.startsWith('PG')){
      const q=item.question, printed=value=>raw.includes(compact(value))||text.includes(compact(value));
      if(key)assert.ok(printed(q.solution[lang]),name+' worked polygon solution for '+q.id);
      if(q.id==='PG11'){
       const words=key?(lang==='en'?'The dashed diagonals from D':'從 D 畫出的兩條虛線對角線'):(lang==='en'?'The shaded pentagon':'有陰影的五邊形');
       assert.ok(printed(words),name+' reflex-angle figure');
      }
      if(!key && q.contract.type==='manual')assert.ok(printed(lang==='en'?'Drawing space':'繪圖區'),name+' construction space');
     }
     if(item.question.id.startsWith('GE')){
      const q=item.question,printed=value=>raw.includes(compact(value))||text.includes(compact(value));
      if(key)assert.ok(printed(q.solution[lang]),name+' worked angle solution for '+q.id);
      if(q.id==='GE08'){
       const caption=key?(lang==='en'?'The dashed ray':'虛線是過 P'):(lang==='en'?'Matching arrows':'箭咀標示 AU');
       assert.ok(printed(caption),name+' parallel construction');
      }
     }
     if(item.question.id.startsWith('EQ')){
      const q=item.question,printed=value=>raw.includes(compact(value))||text.includes(compact(value));
      if(q.id==='EQ08')assert.ok(printed(lang==='en'?'Books on the two shelves':'兩層書架的書本數目'),name+' transfer table');
      if(q.id==='EQ09')assert.ok(printed(lang==='en'?'Diagram for reference.':'示意圖。'),name+' perimeter figure');
      if(key)assert.ok(printed(q.solution[lang]),name+' worked solution for '+q.id);
     }
     if(item.question.id.startsWith('EX')){
      const q=item.question;
      const printed=value=>raw.includes(compact(value))||text.includes(compact(value));
      if(q.id==='EX08'){
       for(const x of [1,2,3])assert.ok(printed('x = '+x),name+' bead design '+x);
       assert.ok(printed(lang==='en'?'Designs 1, 2 and 3':'第 1、2、3 款圖案'),name+' bead caption');
      }
      if(q.id==='EX05')assert.ok(printed(lang==='en'?'Position n':'位置 n'),name+' sequence table');
      if(key&&['EX05','EX07','EX08','EX09'].includes(q.id))assert.ok(printed(q.solution[lang]),name+' worked method for '+q.id);
     }
     if(item.question.diagram?.type==='estimation-receipt'){
      const prices=item.question.model.prices;
      const expected=[lang==='en'?'Stationery prices (HK$)':'文具售價（港元）',...prices.map(cents=>(cents/100).toFixed(2))];
      if(key)expected.push(((prices[0]+prices[1])/100).toFixed(2));
      for(const value of expected)assert.ok(text.includes(compact(value))||raw.includes(compact(value)),name+' receipt on page '+(i+1));
     }
     if(item.question.diagram?.type==='ratio-link'){
      const q=item.question,m=q.model;
      const expected=[lang==='en'?'Match the two B terms':'統一 B 的份數','A:B'+m.left.join(''),'B:C—'+m.right.join('')];
      if(key)expected.push('A:B:C'+q.answer.split(':').join(''));
      for(const value of expected)assert.ok(raw.includes(compact(value))||text.includes(compact(value)),name+' linked ratio row '+value);
     }
     if(item.question.diagram?.type==='ratio-plan-key'){
      const q=item.question,m=q.model;
      const expected=[lang==='en'?'Lengths on the park plan':'公園平面圖的長度',(lang==='en'?'Reference line':'參考線')+m.referenceCm+m.referenceMetres];
      const pathValues=m.mode==='ground'?[String(m.given),key?q.answer:'']:[key?q.answer:'',String(m.given)];
      expected.push((lang==='en'?'Path':'小徑')+pathValues.join(''));
      if(key)expected.push('1:'+100*m.referenceMetres/m.referenceCm);
      for(const value of expected)assert.ok(raw.includes(compact(value))||text.includes(compact(value)),name+' labelled plan '+value);
     }
     if(item.question.diagram?.type==='percentage-offers'){
      const {marked,paidA,offB}=item.question.model;
      const expected=[lang==='en'?'Shop offers':'兩店的折扣優惠',percentageSaleSigns[paidA],offB+'% off'];
      if(key)expected.push((marked*paidA/100).toFixed(2),(marked*(100-offB)/100).toFixed(2));
      for(const value of expected)assert.ok(text.includes(compact(value))||raw.includes(compact(value)),name+' sale sign or price on page '+(i+1));
     }
     if(item.question.diagram?.type==='percentage-periods'){
      const q=item.question,m=q.model,camera=m.context==='camera';
      const caption=camera?(lang==='en'?'Camera value':'相機的價值'):(lang==='en'?'Video archive size':'影片檔案庫的容量');
      const expected=[caption,String(m.given)];
      if(key)expected.push(...percentagePeriodValues(m));
      for(const value of expected)assert.ok(text.includes(compact(value))||raw.includes(compact(value)),name+' repeated-change table on page '+(i+1));
     }
     if(item.question.diagram?.type==='signed-placement'){
      const caption=lang==='en'?'Ticks A to I':'A 至 I 由左至右';
      assert.ok(text.includes(compact(caption)),name+' placement scale on page '+(i+1));
      if(key){
       const solution=compact(item.question.solution[lang]);
       assert.ok(text.includes(solution)||raw.includes(solution),name+' worked point on page '+(i+1));
      }
     }
     if(item.question.diagram?.type==='short-division'){
      const caption=key?(lang==='en'?'One short-division method':'短除法示例'):(lang==='en'?'Short-division record':'短除法記錄表');
      assert.ok(text.includes(compact(caption)),name+' ladder for question '+number);
     }
    }
    assert.equal(text.includes(compact(lang==='en'?'Local sample marking':'本機示例評分')),key,name+' answer-key separation');
   }
   console.log(tag+'_PDF '+JSON.stringify({name,pages:pages.length,questions:ids.length,workingLines:6,format:'A4',fingerprint:fingerprint.slice(0,12)}));
  }
 }
}

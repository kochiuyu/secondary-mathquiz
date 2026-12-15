import {tgDegrees,tgThree} from '../math/trigonometry.mjs';

export function trigonometryDiagram(q,lang,worked=false){
 const m=q.model,n=m.kind,t=(en,zh)=>lang==='zh'?zh:en;
 const path=(d,fill='none',dash=false,color='#235571')=>`<path d="${d}" fill="${fill}" stroke="${color}" ${dash?'stroke-dasharray="4 3"':''}/>`;
 const text=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" stroke="none" fill="#15334c" font-size="13">${s}</text>`;
 const red='#b4431c',mint='#ceeee7',line=(d)=>path(d,'none',false,red);
 let art='',cap=t('Schematic','示意圖');
 if(n===20||n===21||n===22){
  const b=m.bearing||m.d,r=tgDegrees(b),dx=50*Math.sin(r),dy=-50*Math.cos(r),x=160+dx,y=82+dy;
  art=path('M160 29V135M101 82H219','none',true)+text(160,22,'N')+text(160,153,'S')+text(87,87,'W')+text(233,87,'E');
  if(n===22)art+=path(`M160 82V${y}H${x}Z`,mint)+text(254,38,m.a+' km')+text(63,46,t('East?','向東？'));
  art+=line(`M160 82L${x} ${y}`)+`<circle cx="${x}" cy="${y}" r="3" fill="${red}"/>`;
  if(worked)art+=line(`M160 62A20 20 0 ${b>180?1:0} 1 ${160+dx*.4} ${82+dy*.4}`);
  cap=m.source||tgThree(b);
  art+=text(258,143,cap);
 }else if(n===5){
  const ray=(angle,color)=>path(`M77 128l${104*Math.cos(tgDegrees(angle))} ${-104*Math.sin(tgDegrees(angle))}V128Z`,'none',false,color);
  art=ray(m.d,'#235571')+ray(m.d+10,red)+text(244,63,m.d+'° → '+(m.d+10)+'°');
  cap=t('Fixed hypotenuse','固定斜邊長');
 }else if(n<=12){
  const special=n>=9,ang=m.angle,base=special?Math.round(96/Math.tan(tgDegrees(ang))):138,x=Math.round((320-base)/2),y=x+base;
  art=path(`M${x} 124L${y} 28V124Z`,mint)+path(`M${y-10} 124v-10h10`)+text(x-13,129,'A')+text(y,21,'B')+text(y+14,130,'C');
  if(n===3||n===8||m.fromB)art+=line(`M${y} 55Q${y-13} 55 ${y-22} 43`);
  else art+=line(`M${x+27} 124Q${x+27} 115 ${x+27*Math.cos(Math.atan2(96,base))} ${124-27*Math.sin(Math.atan2(96,base))}`);
  if(n<=4||special&&worked){
   const vals=special?(ang===45?[1,1,'√2']:ang===30?[1,'√3',2]:['√3',1,2]):[m.u,m.v,m.w];
   art+=text(y+24,82,vals[0])+text(160,142,vals[1])+text(133,54,vals[2]);
  }
  if(special)art+=text(49,62,'A = '+ang+'°');
  if(n>=6&&n<=8)cap='A + B = 90°';
 }else{
  const a=m.a,d=m.d,rectangle=n===13||n===16,iso=n===14,trap=n===15,down=n===19,eye=n===18;
  const x=iso||trap?160:226,left=iso||trap?63:85;
  art=path(`M${left} 122L${x} 32V122Z`,mint);
  if(rectangle)art+=path('M85 122V32H226');
  if(iso)art+=path('M160 32L257 122H160');
  if(trap)art+=path('M160 32H257V122H160')+text(209,25,a);
  if(down)art+=path('M85 32H226','none',true)+line('M198 32Q198 41 203 47')+text(162,24,d+'°');
  else art+=line(iso||trap?'M91 122Q91 111 84 103':'M114 122Q114 113 109 107')+text(48,111,d?d+'°':'θ');
  art+=path(`M${x-9} 122v-9h9`);
  if(eye)art+=path('M85 122V142H226V122')+text(49,145,'1.5 m');
  if(n===13)art+=text(135,66,a+' cm');
  if(n===16||n===17||down)art+=text(256,84,a);
  if(iso||trap)art+=text(160,144,2*a);
  else if(n!==13)art+=text(154,eye?115:139,down?'?':m.b||a);
  if(worked&&(iso||trap))art+=text(130,113,a);
  if(eye)cap=t('Eye level','視平線');
 }
 if(n<20)art+=text(160,157,cap);
 return `<figure class="as-figure tg-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 164" role="img" aria-label="${cap} · ${q.prompt?.[lang]||t('Angle model','角度模型')}" stroke-width="1.7" stroke-linejoin="round">${art}</svg></figure>`;
}

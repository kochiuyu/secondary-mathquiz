import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

export const solidFamilies = [
  ['SF01',1,'choice','Classify prisms and pyramids','辨認不同的角柱和角錐'],
  ['SF02',1,'choice','Identify a solid from its surfaces','從表面特徵辨認立體'],
  ['SF03',2,'choice','Compare two parallel sections','比較兩個平行截面'],
  ['SF04',2,'choice','Trace the boundary of a cut','找出切面的邊界'],
  ['SF05',3,'manual','Sketch a right prism or pyramid','繪畫直立角柱或角錐'],
  ['SF06',3,'manual','Sketch a right cylinder or cone','繪畫直立圓柱或圓錐'],
  ['SF07',4,'choice','Read a stack of cubes from one side','從指定方向觀察積木'],
  ['SF08',4,'choice','Match three views to a building plan','從三視圖選出積木堆疊圖'],
  ['SF09',5,'number','Recover a missing polyhedron count','求多面體中未知的數目'],
  ['SF10',5,'choice','Test which faces fit at a vertex','探究頂點可容納多少個正多邊形']
].map(([id,objective,contract,en,zh]) => ({
  id, topic:'js-17', objective:`JS-17-${objective}`, contract, classification:objective<=3?'foundation':'enrichment',
  title:dataText(en,zh), state:'implemented-author-draft', version:1
}));

const solidNames = {
  prism:dataText('right rectangular prism','直立長方柱'), pyramid:dataText('right rectangular pyramid','直立長方錐'),
  cylinder:dataText('right circular cylinder','直立圓柱'), cone:dataText('right circular cone','直立圓錐'),
  sphere:dataText('sphere','球形'), cube:dataText('cube','正方體'),
  tetra:dataText('regular tetrahedron','正四面體')
};
const solidOption = (id,label) => ({id,label});
const solidLabels = (pairs) => pairs.map(([id,en,zh]) => solidOption(id,dataText(en,zh)));

function solidClassify(pick) {
  const shape=pick(['prism','pyramid']), square=pick([true,false]), oblique=pick([true,false]);
  const prism=shape==='prism', base=square?dataText('a square','正方形'):dataText('a rectangle with unequal adjacent sides','鄰邊不等長的長方形');
  const placement=prism
    ? (oblique?dataText('The top base is shifted sideways. Its centre is not directly above the bottom centre.','上底橫移了，兩底的中心並非上下正對。'):dataText('The two base centres are vertically aligned.','兩底的中心上下正對。'))
    : (oblique?dataText('The apex is directly above a point away from the base centre.','頂點在底面中心旁邊一點的正上方。'):dataText('The apex is directly above the base centre.','頂點在底面中心的正上方。'));
  const word=prism?dataText('prism','角柱'):dataText('pyramid','角錐');
  const options=solidLabels([
    ['regular',`Regular ${word.en}`,`正${word.zh}`],['right',`Right ${word.en} with a non-regular base`,`底面不是正多邊形的直立${word.zh}`],['oblique',`Oblique ${word.en}`,`斜${word.zh}`]
  ]);
  const answer=oblique?'oblique':square?'regular':'right';
  const conclusion=options.find(o=>o.id===answer).label;
  return {model:{kind:'classify',shape,square,oblique},options,answer,
    prompt:dataText(`The base is ${base.en}. ${placement.en} Which description fits? Explain your choice.`,`底面是${base.zh}。${placement.zh}哪項描述符合？試解釋。`),
    hint:dataText('Check the alignment first. Then decide whether the base is a regular polygon.','先看上下是否對正，再判斷底面是否正多邊形。'),
    solution:dataText(`${placement.en} The base is ${base.en}. These two facts give the classification “${conclusion.en}”.`,`${placement.zh}底面是${base.zh}。根據這兩項條件，可判斷此立體是「${conclusion.zh}」。`),
    reasonRubric:dataText('Use the position of the apex or the second base and the properties of the base polygon.','根據頂點或另一底面的位置，以及底面多邊形的性質作解釋。')};
}

function solidSurfaces(pick) {
  const clues={
    cylinder:dataText('Two equal circular bases lie in parallel planes. A curved surface joins them, and their centres lie on a common perpendicular.','兩個全等的圓形底面互相平行，以一個曲面連接。兩底的圓心在同一條垂直於底面的直線上。'),
    cone:dataText('One circular base and a curved surface meet along a circle. The surface tapers to one apex directly above the centre.','一個圓形底面與曲面相接，交界是一個圓。曲面收窄至底面圓心正上方的一個頂點。'),
    sphere:dataText('Every point on the surface is the same distance from one fixed centre in space.','表面上每一點到空間中某個定點的距離都相等。'),
    tetra:dataText('Four congruent equilateral triangles enclose the solid. Three faces meet at every vertex.','四個全等的等邊三角形圍成立體，每個頂點有三個面相交。')
  };
  const shape=pick(Object.keys(clues)), clue=clues[shape];
  const explanation=shape==='tetra'?dataText('All four faces are polygons, so this solid is also a polyhedron.','四個面都是多邊形，因此它也是多面體。'):dataText('Its surface has a curved part. A polyhedron is bounded entirely by flat polygonal faces.','它的表面有彎曲的部分。多面體的每個面都是平面的多邊形。');
  return {model:{kind:'surfaces',shape},options:Object.keys(clues).map(id=>solidOption(id,solidNames[id])),answer:shape,
    prompt:dataText(`${clue.en} Name the solid. Explain whether it is a polyhedron.`,`${clue.zh}選出立體的名稱，並解釋它是否多面體。`),
    hint:dataText('Trace each boundary. Decide whether every face is a flat polygon.','沿着各面的邊界觀察，判斷每個面是否平面多邊形。'),
    solution:dataText(`These features identify a ${solidNames[shape].en}. ${explanation.en}`,`根據上述特徵，這是${solidNames[shape].zh}。${explanation.zh}`),
    reasonRubric:dataText('Classify the whole surface and justify the decision about polygonal faces.','根據整個表面的特徵，解釋各面是否都是多邊形。')};
}

function solidParallel(pick) {
  const shape=pick(['prism','cylinder','pyramid','cone']),uniform=shape==='prism'||shape==='cylinder';
  const oblique=uniform&&pick([false,true]);
  const name=oblique?(shape==='prism'?dataText('oblique rectangular prism','斜長方柱'):dataText('oblique circular cylinder','斜圓柱')):solidNames[shape];
  const rounded=shape==='cylinder'||shape==='cone', figure=rounded?dataText('circles','圓形'):dataText('rectangles','長方形');
  const same=dataText(`They are congruent ${figure.en}.`,`兩個都是全等的${figure.zh}。`);
  const smaller=dataText(`Both are ${figure.en}. The upper section is smaller.`,`兩個都是${figure.zh}，較高的截面較小。`);
  return {model:{kind:'parallel',shape,oblique},options:[solidOption('equal',same),solidOption('smaller',smaller),solidOption('different',dataText('The two sections have different shapes.','兩個截面的形狀不同。'))],answer:uniform?'equal':'smaller',
    prompt:dataText(`Two planes cut this ${name.en} parallel to its horizontal base at different heights inside the solid. Compare the sections. Explain your answer.`,`用兩個平行於水平底面的平面，在不同高度切過這個${name.zh}的內部。比較兩個截面並解釋。`),
    hint:dataText('Follow the sides from the lower cut to the upper cut. Does the solid taper?','由較低的切面沿側面向上看，立體有沒有逐漸收窄？'),
    solution:uniform?dataText(`Each section is a translated copy of the base. Both ${figure.en} therefore have the same size. Shifting one sideways preserves this property.`,`每個截面都是底面平移後所得，所以兩個${figure.zh}的大小相同。即使向側面平移，大小仍相同。`):dataText(`The sides converge at the apex. A parallel cut closer to the apex gives a smaller, similar copy of the base. Both sections are ${figure.en}.`,`各側面向頂點收窄。平行截面越接近頂點，便越小，但形狀與底面相似。兩個截面都是${figure.zh}。`),
    reasonRubric:dataText('Explain how the width changes or stays constant as the plane moves parallel to the base.','解釋切面平行於底面移動時，截面的寬度如何變化或保持不變。')};
}

function solidCut(pick) {
  const cut=pick(['axial-cylinder','axial-cone','sphere-centre','sphere-offset','cube-corner']);
  const shape=cut.split('-')[0]==='axial'?cut.split('-')[1]:cut.split('-')[0];
  const cases={
    'axial-cylinder':['rectangle','A vertical plane contains the axis of a tall right circular cylinder.','一個垂直平面通過高身直立圓柱的軸。','There is one diameter on each circular base. Two perpendicular sides join their endpoints to form a rectangle.','截面包含上下底面各一條直徑。兩條垂直於底面的線段連接相應端點，圍成長方形。'],
    'axial-cone':['triangle','A vertical plane contains the axis of a right circular cone.','一個垂直平面通過直立圓錐的軸。','The plane meets the base along a diameter and passes through the apex. The two equal sloping segments and the diameter bound an isosceles triangle.','切面通過頂點，並沿一條直徑切過底面。兩條等長的斜線段和該直徑圍成等腰三角形。'],
    'sphere-centre':['circle','A plane cuts a solid sphere through its centre.','一個平面通過實心球的球心。','The section is a circle whose radius equals the radius of the sphere. Every plane through the centre gives this largest size.','截面是圓形，半徑等於球的半徑。任何通過球心的平面都能切出這個最大的截面。'],
    'sphere-offset':['circle','A plane cuts the interior of a solid sphere above its centre.','一個平面在球心上方切過實心球的內部。','The section is circular. Its centre is directly above the ball’s centre and its radius is smaller than that of a central section.','截面是圓形。截面的圓心在球心正上方，半徑比通過球心的截面小。'],
    'cube-corner':['triangle','A plane passes through the midpoints of the three edges meeting at one corner of a cube.','一個平面通過正方體同一個頂點所連三條棱的中點。','The plane cuts the three faces adjoining that corner along three segments. Each joins midpoints of two equal perpendicular edges, so the triangle is equilateral.','切面在該頂點相鄰的三個面上各截出一條線段。各線段都連接兩條等長且互相垂直的棱的中點，因此三角形是等邊三角形。']
  };
  const [answer,en,zh,se,sz]=cases[cut];
  return {model:{kind:'cut',shape,cut},answer,options:solidLabels([['circle','Circle','圓形'],['rectangle','Rectangle','長方形'],['triangle','Triangle','三角形'],['pentagon','Pentagon','五邊形']]),
    prompt:dataText(en+' What shape would you see looking straight at the cut face? Give a reason.',zh+'正對着切面看，會見到甚麼形狀？試說明理由。'),
    hint:dataText('Trace only the intersection with the plane. A circle viewed at a slant can look like an ellipse.','只沿着切面與立體的交界觀察。斜看圓形時，它看起來可以像橢圓。'),solution:dataText(se,sz),
    reasonRubric:dataText('Relate the boundary of the section to the specified position of the plane.','根據平面的位置解釋截面的邊界。')};
}

export const solidSketchSteps={
  prism:dataText('Draw a rectangular base as a parallelogram. Copy it directly above. Join corresponding corners with parallel upright edges. Dash the three edges meeting at the hidden bottom corner.','把長方形底面斜畫成平行四邊形，在正上方再畫一個全等的面。用互相平行的直立棱連接對應頂點，背後底角相連的三條隱藏棱用虛線表示。'),
  pyramid:dataText('Sketch the rectangular base as a parallelogram. Locate its centre at the crossing of its diagonals. Place the apex directly above the centre and join it to all four base corners. Dash hidden edges.','把長方形底面斜畫成平行四邊形，用對角線的交點找出中心。在中心正上方標示頂點，連接頂點與底面的四角，用虛線畫出看不見的棱。'),
  cylinder:dataText('Draw two equal ellipses, with one centre directly above the other. Join their left and right extremes with vertical lines. The back half of the lower rim is hidden.','畫兩個大小相同、中心上下對正的橢圓，再用兩條垂直線連接它們的左右兩端。下底圓周的後半部用虛線表示。'),
  cone:dataText('Draw the circular base as an ellipse and mark its centre. Put the apex directly above it. Draw the two sides tangent to the rim. Dash the hidden part of the rim and mark the perpendicular height.','以橢圓表示圓形底面，標出圓心，並在其正上方標示頂點。從頂點畫兩條與橢圓相切的輪廓線。把看不見的圓周畫成虛線，標示垂直高度。')
};
function solidSketch(pick,id) {
  const shape=pick(id==='SF05'?['prism','pyramid']:['cylinder','cone']);
  return {model:{kind:'sketch',shape},answer:'',
    prompt:dataText(`On paper, sketch a ${solidNames[shape].en} with its base horizontal, viewed from above and one side. Show the depth and use dashes for hidden edges or rims. Mark an edge or height perpendicular to the base and describe one choice you made.`,`在紙上繪畫一個底面水平的${solidNames[shape].zh}，視點在斜上方。畫出深度，用虛線表示被遮擋的棱或圓周，標示一條垂直於底面的棱或高，並說明一項繪圖決定。`),
    hint:dataText('Locate the base centre first. Ask what lies directly above it and which parts are behind the solid.','先找底面中心，再想想它的正上方有甚麼，哪些部分會被立體遮擋。'),
    solution:solidSketchSteps[shape],
    reasonRubric:dataText('Check the base and depth, the upright alignment with a marked perpendicular, and the visible and hidden edges or rims. Accept other consistent viewpoints and proportions. Review the drawing together with the pupil’s note.','檢查底面和深度、上下對正及垂直標記，以及實線和虛線的位置。接受其他合理視角和比例，並連同學生的說明評閱圖畫。')};

}

// Rows run from front to back. Columns run from left to right as seen from the front.
export function solidViews(plan) {
  return {
    front:plan[0].map((_,column)=>Math.max(...plan.map(row=>row[column]))),
    right:plan.map(row=>Math.max(...row)),
    top:plan.map(row=>row.map(height=>height>0?1:0))
  };
}

const solidPlans=[
  [[2,0,1],[1,3,2]], [[1,2,0],[3,1,2]], [[0,1,3],[2,2,1]], [[2,1,3],[1,0,2]],
  [[1,0,2],[3,2,1]], [[3,2,1],[1,3,0]], [[1,3,1],[2,0,2]], [[2,3,0],[1,1,2]]
];
const solidSequence = values => values.join(', ');
function solidReadView(pick) {
  const plan=pick(solidPlans),side=pick(['front','right']), views=solidViews(plan);
  const front=side==='front', correct=views[side], n=correct.length;
  const candidates=[correct,[...correct].reverse(),Array.from({length:n},(_,i)=>front?plan[0][i]:plan[i][2]),
    Array.from({length:n},(_,i)=>front?plan[0][i]+plan[1][i]:plan[i].reduce((a,b)=>a+b))];
  // Distinct distractors even when, for example, the near row already gives the silhouette.
  for(let i=0;i<n;i++){const altered=[...correct];altered[i]++;candidates.push(altered);}
  const options=[...new Set(candidates.map(solidSequence))].slice(0,4).map(label=>solidOption(label,dataText(label,label)));
  const direction=front?dataText('from the front, reading left to right','從正面看，由左至右'):dataText('from the right, reading from the front edge towards the back','從右面看，由前緣向後');
  const answer=solidSequence(correct);
  return {model:{kind:'read-view',plan,side},answer,options,
    prompt:dataText(`The plan gives the height of each stack in unit cubes. Looking ${direction.en}, what heights form the outline? Explain how you used stacks that stand behind one another.`,`堆疊圖內的數字表示該處積木的層數。${direction.zh}，外形各欄有多少層？說明你怎樣處理前後重疊的積木。`),
    hint:dataText('Imagine moving along one line of sight. The highest stack determines the outline there.','沿一條視線觀察，當中最高的一疊決定該欄的高度。'),
    solution:dataText(`Take the maximum height on each sightline (${front?'one column at a time':'one row at a time'}). The outline has heights ${answer}. A shorter stack can be hidden behind a taller one.`,`沿每條視線取最大層數，${front?'按直欄由左至右':'按橫行由前至後'}讀出 ${answer} 層。較矮的一疊可能被較高的一疊遮蓋。`),
    reasonRubric:dataText('Match the direction and reading order, then use the largest height on each sightline.','按指定方向及次序，找出每條視線上的最大層數。')};
}

function solidMatchPlan(pick) {
  const plan=pick(solidPlans),views=solidViews(plan);
  const changed=(fn)=>{const p=plan.map(row=>[...row]);fn(p);return p;};
  const zeroRow=plan.findIndex(row=>row.includes(0)),zeroColumn=plan[zeroRow].indexOf(0);
  const wrongTop=changed(p=>{p[zeroRow][zeroColumn]=1;});
  const wrongFront=changed(p=>{const col=views.front.findIndex(h=>h<3);for(const row of p)if(row[col])row[col]=3;});
  const wrongHeight=changed(p=>{for(const row of p)for(let i=0;i<row.length;i++)row[i]=Math.min(2,row[i]);});
  const options=[plan,wrongTop,wrongFront,wrongHeight].map(p=>{
    const id=p.flat().join(''),a=solidSequence(p[0]),b=solidSequence(p[1]);
    return solidOption(id,dataText(`Front row (${a}), back row (${b})`,`前排（${a}），後排（${b}）`));
  });
  return {model:{kind:'match-plan',views},answer:options[0].id,options,
    prompt:dataText('These three views show the same stack of cubes. Which height plan could make all three views? A zero marks an empty position. Justify your choice.','三視圖顯示同一組積木。以下哪一個堆疊圖可以同時符合三個視圖？0 表示該處沒有積木。試解釋。'),
    hint:dataText('Use the top view to find the empty square. Then check each front and right silhouette.','先從俯視圖找出空格，再分別核對前視圖和右視圖的外形。'),
    solution:dataText(`A possible plan has front row (${solidSequence(plan[0])}) and back row (${solidSequence(plan[1])}). Its occupied cells match the top view. The column maxima are ${solidSequence(views.front)} and the row maxima are ${solidSequence(views.right)}.`,`一個可行堆法的前排為（${solidSequence(plan[0])}），後排為（${solidSequence(plan[1])}）。有積木的位置符合俯視圖，各直欄的最大層數為 ${solidSequence(views.front)}，各橫行則為 ${solidSequence(views.right)}。`),
    reasonRubric:dataText('Check the footprint and both sets of heights. Accept any valid reasoning for the selected plan.','核對佔用的方格及兩個方向的最大層數，接受合理的解釋。')};
}

// The same vertex and face data drive the regular-solid diagrams and their count checks.
const solidSigns=[-1,1],solidPhi=(1+Math.sqrt(5))/2;
const solidCubeVertices=solidSigns.flatMap(x=>solidSigns.flatMap(y=>solidSigns.map(z=>[x,y,z])));
function solidCyclicVertices(a,b) {
  const pairs=solidSigns.flatMap(s=>solidSigns.map(t=>[s*a,t*b]));
  return [...pairs.map(([x,y])=>[0,x,y]),...pairs.map(([x,y])=>[x,y,0]),...pairs.map(([x,y])=>[y,0,x])];
}
export const solidRegularMeshes={
  tetrahedron:{vertices:solidCubeVertices.filter(([x,y,z])=>x*y*z<0),faces:[[2,0,1],[3,0,1],[3,0,2],[3,1,2]]},
  cube:{vertices:solidCubeVertices,faces:[[2,0,1,3],[4,0,1,5],[4,0,2,6],[5,1,3,7],[6,2,3,7],[6,4,5,7]]},
  octahedron:{vertices:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],
    faces:[[4,0,2],[5,0,2],[4,0,3],[5,0,3],[4,1,2],[5,1,2],[4,1,3],[5,1,3]]},
  dodecahedron:{vertices:[...solidCubeVertices,...solidCyclicVertices(1/solidPhi,solidPhi)],
    faces:[[1,12,0,16,18],[10,8,0,16,2],[4,8,0,12,14],[11,9,1,18,3],[5,9,1,12,14],[3,13,2,16,18],
      [6,10,2,13,15],[7,11,3,13,15],[5,14,4,17,19],[10,8,4,17,6],[11,9,5,19,7],[7,15,6,17,19]]},
  icosahedron:{vertices:solidCyclicVertices(1,solidPhi),
    faces:[[8,0,2],[9,0,2],[6,0,4],[8,0,4],[9,0,6],[10,1,3],[11,1,3],[6,1,4],[10,1,4],[11,1,6],
      [7,2,5],[8,2,5],[9,2,7],[7,3,5],[10,3,5],[11,3,7],[10,4,8],[10,5,8],[11,6,9],[11,7,9]]}
};

export const solidPlatonic=[
  {name:dataText('tetrahedron','正四面體'),sides:3,atVertex:3,V:4,E:6,F:4},
  {name:dataText('cube','正方體'),sides:4,atVertex:3,V:8,E:12,F:6},
  {name:dataText('octahedron','正八面體'),sides:3,atVertex:4,V:6,E:12,F:8},
  {name:dataText('dodecahedron','正十二面體'),sides:5,atVertex:3,V:20,E:30,F:12},
  {name:dataText('icosahedron','正二十面體'),sides:3,atVertex:5,V:12,E:30,F:20}
];
const solidCountName={V:dataText('vertices','頂點'),E:dataText('edges','棱'),F:dataText('faces','面')};
function solidEuler(pick) {
  const solid=pick(solidPlatonic),missing=pick(['V','E','F']),known=['V','E','F'].filter(k=>k!==missing);
  const labels=known.map(k=>`${k} = ${solid[k]}`).join(', ');
  const calculation={V:`2 + ${solid.E} − ${solid.F}`,E:`${solid.V} + ${solid.F} − 2`,F:`2 − ${solid.V} + ${solid.E}`}[missing];
  return {model:{kind:'euler',name:solid.name.en,missing,V:solid.V,E:solid.E,F:solid.F},answer:String(solid[missing]),
    prompt:dataText(`A convex polyhedron has ${labels}. Here V counts vertices, E edges and F faces. How many ${solidCountName[missing].en} does it have? Show how you checked the count.`,`一個凸多面體有 ${labels}。V、E、F 分別表示頂點、棱和面的數目。求${solidCountName[missing].zh}的數目，並寫出驗算過程。`),
    hint:dataText('Write V − E + F = 2 and substitute the two counts that are given.','寫出 V − E + F = 2，代入已知的兩個數目。'),
    solution:dataText(`Euler’s formula gives ${missing} = ${calculation} = ${solid[missing]}. Check all three counts together: ${solid.V} − ${solid.E} + ${solid.F} = 2.`,`由歐拉公式得 ${missing} = ${calculation} = ${solid[missing]}。代入三個數目驗算，${solid.V} − ${solid.E} + ${solid.F} = 2。`),
    reasonRubric:dataText('Use the sign of the edge term correctly and check the three counts in the original relation.','注意棱數一項的負號，並把三個數代回原式驗算。')};
}

function solidVertex(pick) {
  const sides=pick([3,4,5,6]), angle=180-360/sides;
  const name={3:dataText('equilateral triangles','等邊三角形'),4:dataText('squares','正方形'),5:dataText('regular pentagons','正五邊形'),6:dataText('regular hexagons','正六邊形')}[sides];
  const counts=[3,4,5].filter(n=>n*angle<360);
  const answer=counts.join(',')||'none',firstFail=counts.length?counts.at(-1)+1:3;
  const allowed=counts.length?dataText(`Possible counts are ${counts.join(', ')}.`,`可行的數目為 ${counts.join('、')}。`):dataText('No count works.','沒有可行的數目。');
  const sums=counts.map(n=>`${n} × ${angle}° = ${n*angle}°`).join(', ');
  return {model:{kind:'vertex',sides,angle},answer,options:solidLabels([['3','3 only','只有 3'],['3,4','3 or 4','3 或 4'],['3,4,5','3, 4 or 5','3、4 或 5'],['none','None','沒有']]),
    prompt:dataText(`All faces of a convex regular polyhedron are to be ${name.en}, with angles of ${angle}°. Which counts of faces can meet at one vertex? Explain why the next count fails, or why none can fit.`,`若要以${name.zh}作為凸正多面體的所有面，每個內角為 ${angle}°。一個頂點可以有多少個面相交？解釋再增加一個面為何不可行；若沒有可行數目，解釋原因。`),
    hint:dataText('At least three faces meet at a corner. Their angles there add up to less than one full turn.','每個頂點至少有三個面相交，各面在該處的角度總和小於一周角。'),
    solution:dataText(`At least three faces meet. ${sums?sums+'. ':''}${allowed.en} ${firstFail} × ${angle}° = ${firstFail*angle}°, which reaches or exceeds 360°. A convex corner requires a sum below 360°.`,`至少有三個面相交。${sums?sums+'。':''}${allowed.zh}${firstFail} × ${angle}° = ${firstFail*angle}°，達到或超過 360°。凸立體頂點的各面角總和須小於 360°。`),
    reasonRubric:dataText('Use both conditions, at least three faces and a total below 360°. Identify all possible counts for this face.','運用至少三個面及角度總和小於 360° 兩個條件，列出這種面所有可行的數目。')};
}

const solidTasks={SF01:solidClassify,SF02:solidSurfaces,SF03:solidParallel,SF04:solidCut,SF05:solidSketch,SF06:solidSketch,SF07:solidReadView,SF08:solidMatchPlan,SF09:solidEuler,SF10:solidVertex};
export function generateSolid(id,seed,version=1) {
  const family=solidFamilies.find(f=>f.id===id);
  if(!family||version!==1||typeof seed!=='string'||seed.length>80)throw Error('3-D figures question version unavailable.');
  const random=seededRandom(id+':'+seed),pick=items=>items[Math.floor(random()*items.length)];
  const q=solidTasks[id](pick,id);
  if(q.options)for(let i=q.options.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[q.options[i],q.options[j]]=[q.options[j],q.options[i]];}
  const contract={type:family.contract};
  if(contract.type!=='manual')contract.answer=q.answer;
  if(contract.type==='number')contract.form='number-literal';
  return {id,seed,version,objective:family.objective,classification:family.classification,resourceState:'author-draft',contract,
    manualReason:true,marks:contract.type==='manual'?3:2,lines:2,math:'',diagram:{type:'solid-figure'},
    exposureKey:id+':'+JSON.stringify(q.model),...q};
}

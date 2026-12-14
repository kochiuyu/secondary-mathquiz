import {dataText} from './organisation.mjs';

// Each method has a matching starter and worked figure in the construction renderer.
export const cgMethods={
  median:{
    name:dataText('Perpendicular bisector','垂直平分線'),
    task:dataText('Construct the perpendicular bisector of segment AB. Label its midpoint M.','作線段 AB 的垂直平分線，並標示中點 M。'),
    steps:dataText('Set the compass wider than half of AB. With the same radius, draw arcs from A and B crossing at X and Y, on opposite sides of AB. Join XY and mark its intersection with AB as M.','把圓規張開至大於 AB 的一半。分別以 A、B 為圓心，用相同半徑畫弧，在 AB 兩側交於 X、Y。連結 XY，標示與 AB 的交點為 M。'),
    check:dataText('X and Y are each equidistant from A and B. Their line meets AB at its midpoint at a right angle.','X、Y 到 A 和 B 的距離分別相等。XY 通過 AB 的中點，並與 AB 垂直。')},
  bisect:{
    name:dataText('Angle bisector','角平分線'),
    task:dataText('Construct the bisector of the angle at O. Label a point T on the bisector.','作圖中 O 點的角平分線，並在其上標示一點 T。'),
    steps:dataText('An arc centred at O cuts the arms at E and F. With the same opening, draw arcs from E and F meeting at T inside the angle, away from O. Draw ray OT.','以 O 為圓心畫弧，與兩臂交於 E、F。保持張幅，分別以 E、F 為圓心畫弧，在角內異於 O 處交於 T。作射線 OT。'),
    check:dataText('OE = OF, ET = FT and OT is shared. The two triangles give equal angles at O.','OE = OF，ET = FT，且 OT 為公共邊。兩個全等三角形在 O 點的對應角相等。')},
  onLine:{
    name:dataText('Perpendicular at a point on a line','過直線上一點作垂線'),
    task:dataText('Through P on the given line, construct a perpendicular.','過已知直線上的 P 點作垂線。'),
    steps:dataText('An arc centred at P cuts the line at E and F. With equal radii greater than EP, draw arcs from E and F to meet at X off the line. Join P to X.','以 P 為圓心畫弧，交直線於 E、F。分別以 E、F 為圓心，取大於 EP 的相同半徑畫弧，交於直線外的 X。連結 PX。'),
    check:dataText('P and X are both equidistant from E and F. PX is the perpendicular bisector of EF.','P 和 X 到 E、F 的距離分別相等，故 PX 是 EF 的垂直平分線。')},
  offLine:{
    name:dataText('Perpendicular from a point outside a line','過直線外一點作垂線'),
    task:dataText('Through P outside the given line, construct a perpendicular to the line.','過直線外的 P 點作該直線的垂線。'),
    steps:dataText('Draw an arc centred at P that cuts the line in two points E and F. Use equal arcs from E and F to find X on the other side of the line. Draw PX.','以 P 為圓心畫弧，與直線交於相異的 E、F。以 E、F 為圓心畫相同半徑的弧，在直線另一側交於 X。作 PX。'),
    check:dataText('PE = PF and XE = XF. Therefore both P and X lie on the perpendicular bisector of EF.','PE = PF 且 XE = XF，因此 P、X 同在 EF 的垂直平分線上。')},
  parallel:{
    name:dataText('Parallel through a given point','過已知點作平行線'),
    task:dataText('Construct a line through P parallel to the given line.','過 P 點作已知直線的平行線。'),
    steps:dataText('Construct the perpendicular to the given line through P. Then construct a perpendicular to that new line at P. Extend the second perpendicular in both directions.','先過 P 作原直線的垂線，再過 P 作這條新直線的垂線，並向兩方延長第二條垂線。'),
    check:dataText('The original line and the final line are perpendicular to the same line. The final line passes through P.','原直線和最後所作的直線均垂直於同一直線，且後者經過 P。')},
  square:{
    name:dataText('Square on a given side','以已知邊作正方形'),
    task:dataText('Construct square ABCD on the given side AB.','以已知的 AB 為邊作正方形 ABCD。'),
    steps:dataText('Construct a perpendicular to AB at A. On it mark D so AD = AB. From B and D draw arcs of radius AB. Their intersection other than A is C. Join BC and CD.','在 A 處作 AB 的垂線，在垂線上截取 AD = AB。以 B、D 為圓心、AB 為半徑畫弧，異於 A 的交點為 C。連結 BC、CD。'),
    check:dataText('The four sides are equal and angle DAB is a right angle. Either side of AB gives a valid square.','四邊相等，且 ∠DAB 是直角。在 AB 任一側作出的正方形均可。')}
};
export const cgSpecial={
  30:dataText('Construct 60° with an equilateral triangle, then bisect that angle.','利用等邊三角形作 60°，再平分該角。'),
  45:dataText('Construct a perpendicular at O to make 90°, then bisect that angle.','在 O 作垂線得到 90°，再平分該角。'),
  60:dataText('Choose E on the ray. Arcs centred at O and E, both of radius OE, meet at T. Draw OT. Triangle OET is equilateral.','在射線上取 E。以 O、E 為圓心，以 OE 為半徑畫弧，交於 T。連結 OT，則 △OET 為等邊三角形。'),
  90:dataText('Extend the given ray backwards through O, then construct a perpendicular to that line at O.','把射線沿反方向延長至越過 O，在 O 點作該直線的垂線。')
};
export const cgInvestigations={
  15:[dataText('Bisect 60° and then bisect 30°.','把 60° 平分，再把 30° 平分。'),dataText('Construct 60° and 45° from one baseline on the same side. The angle between their rays is 15°.','在基線同一側作 60° 及 45°。兩射線之間的角為 15°。')],
  75:[dataText('Starting from one baseline, bisect the angle between the 60° and 90° rays. The bisector is at 75°.','由同一基線作 60° 及 90° 射線。平分兩射線的夾角，所得射線與基線成 75°。'),dataText('Construct 60° and add a 15° angle copied beside it, using two bisections of 60° to make 15°.','作 60°，另把 60° 連續平分兩次得到 15°，再把 15° 複製到原角旁相加。')],
  105:[dataText('Copy a 45° angle beside a 60° angle to add them.','在 60° 角旁複製一個 45° 角，把兩角相加。'),dataText('Construct 90° and 120° from one baseline and bisect the angle between their rays.','由同一基線作 90° 和 120°，平分兩射線的夾角。')],
  135:[dataText('Add a constructed 45° angle to a right angle.','在直角旁加上一個作出的 45° 角。'),dataText('Use opposite rays for 180° and a perpendicular for 90°. Bisect the angle between the 90° and 180° rays.','用相反射線得 180°，用垂線得 90°，再平分 90° 與 180° 射線的夾角。')]
};

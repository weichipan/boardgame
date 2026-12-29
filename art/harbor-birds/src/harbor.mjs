import * as T from 'three';

// A fixed dusk skyline beyond the dispatch room. Compose at 2000 × 840 so
// the moon, working cranes and lantern fall between the window mullions.
export function harborTexture() {
  const canvas=document.createElement('canvas');
  const W=canvas.width=2000,H=canvas.height=840;
  const c=canvas.getContext('2d',{alpha:false});
  let seed=157;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function fill(paint){c.fillStyle=paint;c.fill()}
  function shape(paint,...p){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.closePath();fill(paint);
  }
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function line(color,w,...p){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function circle(color,x,y,r){c.beginPath();c.arc(x,y,r,0,Math.PI*2);fill(color)}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');
    rect(g,x-r,y-r,2*r,2*r);
  }
  function vertical(top,bottom,...stops){
    const g=c.createLinearGradient(0,top,0,bottom);
    for(const [h,color] of stops)g.addColorStop(h,color);
    return g;
  }
  function at(x,y,s,draw){c.save();c.translate(x,y);c.scale(s,s);draw();c.restore()}
  function light(x,y,r=4){
    glow(x,y,6*r,'#ff993290');circle('#ffb653',x,y,r);
    circle('#ffec9b',x,y,r*.58);
  }
  const navy='#142842',ink='#0c1d32',steel='#183453';
  const sea=538;
  rect(vertical(0,sea,[0,'#0d244d'],[.47,'#155781'],[.8,'#43a1b2'],
    [.96,'#dea281'],[1,'#ffbf85']),0,0,W,sea);
  glow(685,176,270,'#93ccdf40');
  for(let i=0;i<90;i++){
    const x=random()*W,y=random()*335,r=.7+random()*1.6;
    circle('#cdf3ffab',x,y,r);
  }
  for(const [x,y,r] of [[126,109,6],[396,205,8],[560,72,6],[790,124,7],
    [978,204,5],[1145,113,9],[1476,81,6],[1640,169,7],[1900,134,5]]){
    shape('#ffeec3',x,y-r,x+1.5,y-1.5,x+r*.78,y,x+1.5,y+1.5,x,y+r,
      x-1.5,y+1.5,x-r*.78,y,x-1.5,y-1.5);
  }
  // The two circular arcs share endpoints, leaving the sky visible inside.
  at(687,177,1,()=>{
    glow(0,0,145,'#ffe7984f');
    c.rotate(-.67);
    const theta=Math.acos(.38);
    c.beginPath();
    c.arc(0,0,63,theta,2*Math.PI-theta);
    c.arc(2*63*.38,0,63,Math.PI+theta,Math.PI-theta,true);
    fill('#ffebae');
  });
  function cloud(x,y,s,shade){
    at(x,y,s,()=>{
      shape(shade,0,0,62,-6,91,-18,162,-19,196,-43,269,-46,317,-15,
        366,-13,391,-5,480,0,301,6,161,5);
      shape('#a0d5d94d',26,2,318,-1,450,1,291,7,144,5);
      shape('#8cc9d53d',186,16,313,12,375,17,285,20);
    });
  }
  cloud(-179,198,1.23,'#1b416a'); cloud(180,274,1.12,'#28658b');
  cloud(497,232,.45,'#326b92'); cloud(828,161,.74,'#1a476f');
  cloud(903,321,1.08,'#448aae'); cloud(1521,214,1.5,'#20527e');
  cloud(1690,332,.72,'#478eaa'); cloud(356,383,1.08,'#76bdc7');

  // Terraced hills and headlands.
  shape('#497f9d',0,339,127,377,191,345,285,413,403,392,472,432,
    612,413,762,465,821,456,955,473,1059,417,1120,422,1234,347,
    1420,433,1552,373,1614,385,1734,303,1806,348,1875,343,2000,278,2000,542,0,542);
  shape('#396c91',955,473,1059,417,1120,422,1234,347,1189,418,1115,471);
  shape('#33638b',1595,405,1734,303,1700,376,1633,430);
  shape('#2a597c',0,359,122,377,268,437,374,423,488,470,599,471,
    746,514,908,491,1002,455,1080,459,1209,417,1389,458,1518,417,
    1587,429,1708,372,1790,401,1890,339,2000,364,2000,542,0,542);
  shape('#224366',0,441,231,485,528,514,716,529,807,518,1110,510,1614,448,
    1773,456,1853,417,1910,421,2000,378,2000,542,0,542);

  function crane(x,y,s,dir,color){
    at(x,y,s,()=>{
      c.scale(dir,1);
      shape(color,-29,0,-14,-90,9,-90,29,0,13,0,4,-55,-10,-56,-13,0);
      rect(color,-42,-111,66,25);rect(color,-12,-137,12,40);
      shape(color,-10,-102,119,-169,120,-158,14,-86);
      line(color,3,-37,-109,-6,-145,119,-168);
      line(color,2,109,-164,109,-103,116,-103,116,-165);
      rect(color,107,-104,12,9);rect('#ffc775',5,-107,12,8);
      light(119,-169,3);
    });
  }
  crane(193,502,1.31,1,steel);crane(415,506,.86,-1,steel);
  crane(872,525,.6,1,'#234564');crane(1848,505,1.05,-1,steel);
  function docks(start,end,base,height,color){
    for(let x=start;x<end;){
      const w=26+random()*60,h=height*(.4+random()*.6),y=base-h;
      rect(color,x,y,w,h+2);
      if(random()<.44)shape(color,x,y+1,x+w*.4,y-12,x+w,y+1);
      for(let u=x+6;u<x+w-9;u+=13)if(random()>.4)rect('#ffc072',u,y+7,7,4);
      x+=w-1;
    }
  }
  docks(-20,488,sea,83,navy);docks(494,989,sea,27,steel);
  docks(1535,2000,sea,58,navy);
  for(const x of [54,136,216,327,364,425,588,701,827,1046,1091,1650,1770,1908,1940]){
    line(navy,3,x,sea,x,sea-40);light(x,sea-41);
  }
  // Cold rippled sea, with a few warm trails on the near side of the wharf.
  rect(vertical(sea,H,[0,'#347991'],[.26,'#245473'],[.73,'#153957'],[1,'#0e2844']),0,sea,W,H-sea);
  for(let i=0;i<350;i++){
    const x=random()*W,y=random()*(H-sea)+sea,w=15+random()*118;
    shape(i%2?'#72dbe331':'#16365965',x,y,x+w*.6,y-3,x+w,y,x+w*.19,y+2);
  }
  function reflection(x,y,len,spread,color){
    for(let i=0;i<15;i++){
      const q=i/15,cy=y+len*q,cx=x+(random()-.5)*q*spread*1.8;
      const w=(.25+random()*.85)*spread*(1-q*.48);
      shape(color,cx-w,cy,cx+w*.48,cy-2,cx+w,cy+2,cx-w*.4,cy+4);
    }
  }
  for(const x of [136,333,422,824,1046,1650,1940])reflection(x,542,42+random()*94,22,'#ffbe6e9c');
  reflection(687,540,215,59,'#a7e8e975');
  reflection(1340,587,210,59,'#ffbd669e');

  // A broad, quiet sector beam behind the lantern.
  const beam=c.createLinearGradient(1340,0,712,0);
  beam.addColorStop(0,'#ffdf9175');beam.addColorStop(.42,'#ffdfa631');beam.addColorStop(1,'#ffe5af00');
  shape(beam,1340,196,1340,221,712,369,712,144);
  shape('#142f4c',1023,550,1098,527,1156,486,1269,464,1376,466,1438,485,
    1538,505,1550,527,1630,549,1470,555,1408,584,1195,566);
  shape('#214460',1084,531,1156,486,1269,464,1190,511);
  shape('#0d243b',1154,561,1221,518,1371,495,1469,533,1501,571,1365,589);
  shape('#1c3952',1242,569,1298,519,1371,495,1341,548);
  rect('#d3b38b',1380,428,97,65);rect(navy,1430,428,47,68);
  shape('#ad3c36',1367,431,1391,399,1450,399,1483,431);
  rect('#ffdd7a',1443,450,15,23);rect(navy,1408,446,12,45);
  at(1340,0,1,()=>{
    // The far side of each stripe is in blue shadow.
    const bands=[263,316,359,416,461,497];
    const width=y=>34+(y-263)*.121;
    for(let i=1;i<bands.length;i++){
      const a=bands[i-1],b=bands[i],w=width(a),v=width(b);
      const red=i%2===0;
      shape(red?'#f1613f':'#ffdfae',-w,a,w,a,v,b,-v,b);
      shape(red?'#932d35':'#8292a0',w*.3,a,w,a,v,b,v*.3,b);
      shape(red?'#ff9250':'#ffefbe',-w,a,-w*.58,a,-v*.58,b,-v,b);
    }
    rect(ink,-14,280,11,24);rect(ink,-15,377,13,24);
    rect(ink,-17,466,18,31);
    shape(ink,-60,243,60,243,32,270,-32,270);
    rect('#30526a',-66,239,132,9);
    rect('#ffd97b',-39,180,78,59);
    rect('#f18c39',20,180,19,59);
    rect('#fff2a9',-32,180,48,59);
    shape('#be3a32',-57,180,-4,139,4,139,57,180);
    shape('#752432',-4,139,4,139,57,180,24,180);
    line(ink,5,0,117,0,146);
    rect(ink,-53,178,106,7);
    for(const x of [-39,-19,19,39])rect(ink,x-3,181,6,60);
    for(const x of [-62,-45,45,62])rect(ink,x-2,218,4,22);
    rect(ink,-64,217,128,4);
    glow(0,207,110,'#ffa62496');glow(0,207,49,'#ffde5cd9');
    circle('#fff9bd',0,207,16);
  });
  function trawler(x,y,s,dir){
    at(x,y,s,()=>{
      c.scale(dir,1);
      shape(ink,-124,0,-169,-48,161,-48,125,1);
      shape('#c55030',-161,-41,156,-41,147,-31,-151,-31);
      rect(navy,-78,-109,121,62);rect(ink,-90,-116,148,11);
      rect(ink,-66,-143,24,28);
      for(let i=-56;i<38;i+=32)rect('#ffbc59',i,-100,23,24);
      rect(ink,62,-214,6,168);
      line(ink,3,-143,-49,65,-205,149,-48);
      line(ink,6,37,-168,94,-168);
      shape('#dd5332',66,-209,103,-197,66,-188);
      light(65,-218,5);light(-6,-89,8);
      shape('#8fd5cf8c',-123,-3,126,-3,232,2,75,5,-179,0);
    });
  }
  reflection(657,657,118,20,'#ffab4da8');
  trawler(664,656,.79,1);trawler(1701,605,.47,-1);
  // Isolated foreground shapes stay below the birds' eyes.
  shape(ink,0,708,156,720,348,791,382,H,0,H);
  shape(ink,2000,698,1844,732,1690,793,1626,H,2000,H);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.name='Dusk harbor';
  return map;
}

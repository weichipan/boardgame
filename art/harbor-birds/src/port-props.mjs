import * as T from 'three';

const tau = Math.PI * 2;
const wood = 0x77402c, oak = 0xa45d39, brass = 0xc38d47;
const iron = 0x152533, rubber = 0x121b24, teal = 0x305255, red = 0xa63f31;

function paint(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  draw(ctx);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function path(c, points, fill, stroke, width = 1) {
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) {
    if (i === 0) c.moveTo(points[i], points[i + 1]);
    else c.lineTo(points[i], points[i + 1]);
  }
  if (fill) {
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  }
}

function dot(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}

// This sheet is drawn at one pixel per millimetre. The pin positions are shared
// between the map artwork and the three-dimensional brass tacks.
const pins = [[54, 51], [1344, 60], [1357, 816], [55, 932], [341, 615], [1158, 80]];

function drawChart(c) {
  const ink = '#264550', coral = '#ae3b29', cream = '#f7e4b1';
  c.fillStyle = '#906041';
  c.fillRect(0, 0, 1400, 980);
  c.save();
  path(c, [27, 30, 1337, 19, 1377, 57, 1372, 913, 1363, 944, 723, 960, 31, 950], '#e1c499');
  c.clip();
  c.fillStyle = '#c4c8aa';
  c.fillRect(66, 72, 1266, 834);
  c.strokeStyle = '#896846';
  c.lineWidth = 3;
  c.strokeRect(63, 69, 1272, 840);
  c.save();
  c.beginPath();
  c.rect(67, 73, 1264, 832);
  c.clip();
  for (let x = 72; x < 1330; x += 105) path(c, [x, 73, x, 905], null, '#6c796c5c', 2);
  for (let y = 74; y < 905; y += 104) path(c, [65, y, 1332, y], null, '#6c796c5c', 2);
  const islands = [
    [0,0,747,0,679,126,579,141,547,192,441,171,400,229,326,245,308,351,220,371,190,419,101,426,0,571],
    [1399,456,1250,495,1229,579,1154,593,1065,710,1029,701,910,842,754,855,675,997,1399,992],
    [530,485,595,452,613,382,673,368,753,401,755,461,693,497,676,543,588,581,522,552],
    [425,613,499,594,530,622,495,683,426,661],
    [921,244,969,207,1003,224,984,277,950,280],
    [374,402,395,370,425,371,426,414,387,438]
  ];
  for (const shape of islands) {
    path(c, shape, cream, '#afbaa0', 56);
    path(c, shape, cream, '#678881', 22);
    path(c, shape, '#e8cb91', '#7f674c', 5);
  }
  for (const [x, y, size] of [[217,206,65],[304,177,44],[160,260,33],[1200,777,66],[1154,819,54],[1270,793,42],[671,445,35]]) {
    path(c,[x-size,y+size*.6,x,y-size,x+size,y+size*.6,x,y+size*.15], '#a67951');
    path(c,[x-size*.32,y-size*.48,x,y-size,x+size*.32,y-size*.48,x,y-size*.55], cream);
  }
  for (const [x, y] of [[359,548],[829,412],[969,515],[597,716],[932,115],[336,325],[476,263]]) {
    for (let j = 0; j < 2; j++) {
      const v = y+j*12;
      path(c,[x,v,x+12,v-5,x+24,v,x+36,v-5,x+48,v], null, '#668783', 4);
    }
  }
  const route = [192,372,283,487,431,479,552,306,836,238,882,495,788,685,938,744,1097,697];
  c.setLineDash([19,15]);
  path(c, route, null, coral, 10);
  c.setLineDash([]);
  for (let j = 0; j < route.length; j+=2) {
    dot(c,route[j],route[j+1],12,coral);
    dot(c,route[j],route[j+1],6,cream);
  }
  path(c,[1068,671,1126,723],null,coral,15);
  path(c,[1126,671,1068,723],null,coral,15);
  // An overlapping two-tone compass rose.
  c.save();
  c.translate(1159,373);
  for (let i=0; i<32; i++) {
    c.rotate(tau/32);
    path(c,[0,95,0,i%4?101:112],null,ink,3);
  }
  for (const [r,col] of [[92,ink],[87,'#dbc9a1'],[82,ink],[79,cream]]) dot(c,0,0,r,col);
  for (let i=0; i<8; i++) {
    const r = i%2 ? 64 : 124;
    path(c,[-17,0,0,-r,0,0],i===0?coral:ink,ink,2);
    path(c,[17,0,0,-r,0,0],cream,ink,2);
    c.rotate(tau/8);
  }
  dot(c,0,0,11,coral);
  c.restore();
  // Striped headland beacon.
  path(c,[153,345,169,253,216,253,230,345],cream,ink,6);
  path(c,[160,308,166,280,221,280,225,308],coral);
  path(c,[161,247,161,214,192,189,222,214,222,247],ink);
  c.fillStyle = '#ffc845';
  c.fillRect(173,218,37,23);
  path(c,[145,346,238,346],null,ink,10);
  for (let j=0;j<6;j++) {
    c.fillStyle = j%2 ? cream : ink;
    c.fillRect(531+j*38,847,38,13);
  }
  c.restore();
  for (const x of [460,883]) {
    c.fillStyle = '#60311213';
    c.fillRect(x,0,13,980);
    c.fillStyle = '#fff5b930';
    c.fillRect(x+13,0,5,980);
  }
  c.restore();

  // Two polaroids laid at different angles. Keep the waypoints unobstructed.
  for (const [x,y,a,w,h,night] of [[223,762,-.117,318,268,false],[1162,129,.078,310,153,true]]) {
    c.save();
    c.translate(x,y);
    c.rotate(a);
    c.fillStyle='#402a2366';
    c.fillRect(-w/2+7,-h/2+9,w,h);
    c.fillStyle='#f1deb8';
    c.fillRect(-w/2,-h/2,w,h);
    c.fillStyle = night ? '#405469' : '#d78a5c';
    c.fillRect(-w/2+12,-h/2+12,w-24,h-48);
    dot(c,night?-75:63,night?-26:-68,night?23:37,'#ffd685');
    c.fillStyle='#2d5963';
    c.fillRect(-w/2+12,0,w-24,h/2-36);
    if(night){
      path(c,[-141,0,-112,-23,-38,-6,23,-44,81,-15,115,-19,143,0],ink);
      for(let i=0;i<11;i++)dot(c,i*23-111,Math.sin(i*13)*3,3,cream);
    }else{
      path(c,[-111,4,104,-9,69,26,-82,27],ink);
      path(c,[-21,-7,-21,-113,-100,-4],cream);
      path(c,[-10,-88,62,-15,-10,-9],cream);
      path(c,[-115,54,-35,54,0,45,94,45],null,'#709396',5);
    }
    c.restore();
  }
  for(const [x,y] of pins) dot(c,x+6,y+10,19,'#38272077');
}

function drawDial(c) {
  const ink = '#233948';
  dot(c,256,256,260,'#edcd87');
  dot(c,256,256,234,'#b47b39');
  dot(c,256,256,224,'#f7dda2');
  c.translate(256,256);
  for(let j=-15;j<=15;j++){
    c.save();
    c.rotate(j*.122);
    path(c,[0,-205,0,j%5?-181:-150],null,j>9?'#ab3327':ink,j%5?6:12);
    c.restore();
  }
  path(c,[-16,-4,96,-171,14,5,-17,53,-38,39],'#bb3928');
  dot(c,0,0,35,ink);
  dot(c,0,0,17,'#d09543');
  for(const y of [87,113])path(c,[-87,y,-62,y-13,-32,y,-4,y-13,28,y,58,y-13,88,y],null,ink,10);
}

// Collapse opaque coloured parts into one vertex-colour draw per unit.
export function portProps(kind) {
  const root = new T.Group();
  root.name = kind === 'chart' ? 'PilotChart' : 'HarborRadio';
  const positions=[], colors=[], normals=[];
  const boxGeo=new T.BoxGeometry();
  function solid(geo,color,x,y,z,sx=1,sy=1,sz=1,angle=0){
    const transform=new T.Matrix4().makeRotationZ(angle);
    transform.scale(new T.Vector3(sx,sy,sz));
    transform.setPosition(x,y,z);
    const normalMatrix=new T.Matrix3().getNormalMatrix(transform);
    const temp=new T.Vector3(), rgb=new T.Color(color);
    const p=geo.attributes.position,n=geo.attributes.normal;
    for(let i=0;i<(geo.index?.count??p.count);i++){
      const j=geo.index?geo.index.getX(i):i;
      temp.fromBufferAttribute(p,j).applyMatrix4(transform);
      positions.push(temp.x,temp.y,temp.z);
      temp.fromBufferAttribute(n,j).applyNormalMatrix(normalMatrix);
      normals.push(temp.x,temp.y,temp.z);
      colors.push(rgb.r,rgb.g,rgb.b);
    }
  }
  const box=(x,y,z,w,h,d,col,a=0)=>solid(boxGeo,col,x,y,z,w,h,d,a);
  function boss(x,y,z,r,d,col,n=12){
    solid(new T.CylinderGeometry(r,r,d,n).rotateX(Math.PI/2),col,x,y,z);
  }
  function panel(geom,map,x,y,z,light=0){
    const m=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:light,roughness:1});
    const o=new T.Mesh(geom,m);
    o.position.set(x,y,z);
    root.add(o);
  }
  if(kind==='chart'){
    box(0,0,.017,1.51,1.09,.034,wood);
    panel(new T.PlaneGeometry(1.40,.98),paint(1400,980,drawChart),0,0,.035,.085);
    for(const s of [-1,1]){
      box(0,s*.516,.042,1.52,.062,.072,oak);
      box(0,s*.491,.079,1.418,.012,.01,brass);
      box(s*.728,0,.042,.064,.97,.072,oak);
      box(s*.701,0,.079,.011,.97,.01,brass);
      for(const t of [-1,1]){
        box(s*.728,t*.494,.081,.062,.104,.012,brass);
        boss(s*.728,t*.513,.091,.011,.009,wood,8);
      }
    }
    for(const [i,[u,v]] of pins.entries()){
      boss((u-700)/1000,(490-v)/1000,.054,.012,.038,brass);
      boss((u-700)/1000,(490-v)/1000,.071,.02,.016,i%2?red:teal);
    }
  }else if(kind==='radio'){
    // Shelf and two triangular supports.
    box(0,-.221,.168,1.52,.061,.336,wood);
    box(0,-.216,.324,1.53,.049,.029,oak);
    for(const s of [-1,1]){
      box(s*.51,-.35,.025,.082,.28,.049,wood);
      solid(new T.BoxGeometry(.056,.315,.053).rotateX(.825),oak,s*.51,-.355,.144);
      boss(s*.51,-.218,.341,.012,.008,brass);
    }
    // Receiver case, inset face and carry handle.
    const cx=-.066;
    box(cx,.139,.141,.853,.612,.222,iron);
    box(cx,.139,.251,.83,.588,.043,teal);
    box(cx,.133,.279,.763,.486,.021,0x213439);
    box(cx,.134,.290,.746,.468,.012,0x486769);
    box(cx,.49,.13,.352,.047,.057,rubber);
    for(const s of [-1,1]){
      box(cx+s*.159,.454,.13,.037,.072,.055,brass);
      box(cx+s*.318,-.177,.156,.085,.03,.155,rubber);
      for(const t of [-1,1])boss(cx+s*.382,.136+t*.26,.276,.011,.009,brass,8);
    }
    boss(-.234,.184,.3,.184,.032,iron,24);
    boss(-.234,.184,.318,.166,.018,brass,24);
    panel(new T.CircleGeometry(.151,32),paint(512,512,drawDial),-.234,.184,.329,.31);
    box(.129,.19,.301,.292,.287,.015,rubber);
    for(let i=0;i<8;i++)box(.129,.077+.032*i,.312,.265,.013,.018,0x5e726c);
    for(const x of [.072,.222]){
      boss(x,-.027,.302,.057,.022,brass);
      boss(x,-.027,.328,.046,.034,rubber);
      box(x+.005,-.005,.347,.009,.027,.004,0xf6d59d,-.25);
    }
    for(const [i,col] of [0xff883b,0xeb432c,0x46dab8].entries()){
      const x=-.31+.074*i;
      boss(x,-.044,.305,.03,.022,iron);
      const led=new T.Mesh(new T.SphereGeometry(.018,8,5),new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:i===2?1.25:.12}));
      led.position.set(x,-.044,.316);
      root.add(led);
    }
    // Push-to-talk handset in its cradle. The cable drops in front of the lip.
    box(-.538,.162,.144,.168,.071,.104,brass);
    box(-.604,.068,.20,.083,.304,.09,rubber,-.08);
    box(-.588,.211,.216,.154,.164,.114,iron,-.08);
    for(let i=0;i<4;i++)box(-.588,.167+i*.031,.275,.107,.011,.01,0x68817e,-.08);
    box(-.659,.05,.218,.03,.096,.045,red,-.08);
    const wire=new T.CatmullRomCurve3([
      [-.615,-.064,.20],[-.617,-.119,.311],[-.625,-.218,.344],[-.613,-.358,.314],
      [-.518,-.48,.284],[-.339,-.507,.271],[-.241,-.397,.29],[-.203,-.243,.344],
      [-.16,-.143,.342],[-.094,-.065,.307]
    ].map(p=>new T.Vector3(...p)));
    solid(new T.TubeGeometry(wire,26,.011,6,false),rubber,0,0,0);
    boss(-.094,-.065,.304,.021,.024,iron);
    // File bindings with paper labels and brass finger pulls.
    for(const [x,h,z,col] of [[.443,.547,.246,0x99503c],[.521,.62,.237,0x335568],[.60,.603,.25,0xb68343],[.677,.505,.246,0x344645]]){
      box(x,-.19+h/2,z-.096,.074,h,.192,col);
      box(x,h-.297,z+.003,.05,.112,.006,0xdcbf89);
      box(x,h-.295,z+.007,.038,.014,.004,wood);
      box(x,-.152,z+.002,.071,.015,.005,brass);
      boss(x,-.092,z+.005,.017,.009,brass);
      boss(x,-.092,z+.011,.009,.005,iron);
    }
  }else throw new Error('Unknown port prop: '+kind);
  const geometry=new T.BufferGeometry();
  for(const [name,array] of [['position',positions],['normal',normals],['color',colors]]){
    geometry.setAttribute(name,new T.Float32BufferAttribute(array,3));
  }
  const combined=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.83}));
  combined.name=root.name+' solids';
  root.add(combined);
  return root;
}

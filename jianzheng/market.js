// Models run NW to SE (+x) along the central straight section of 建政南路.
// Street axis: OpenStreetMap contributors, ODbL, way 1245490214, nodes 12497331422–12497331417.
// Shop names, camphors and market: https://you.ctrip.com/sight/nanning166/150068532.html
// Roll and soy milk references: https://www.cfsn.cn/news/detail/341/289045.html
// https://gs.ctrip.com/html5/you/travels/166/4147326.html
// A cutaway vignette. Individual premises, widths and vendor positions are illustrative.
function smooth(t,a,b){const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
function market(canvas){
 const T=THREE,{PI,sin,cos,abs,min,max,floor,hypot}=Math, TAU=PI*2, rad=PI/180;
 const rng=OM.random(117),pick=a=>a[floor(rng()*a.length)], range=(a,b)=>a+(b-a)*rng();
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-18,18,32,-32,.1,160);
 const renderer=new T.WebGLRenderer({canvas,alpha:true,preserveDrawingBuffer:true,antialias:true});
 renderer.setSize(1080,1920,false);
 const night={value:0};
 const paint=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{night},vertexShader:`
 varying vec3 pos,ink;
 void main(){
   vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
   pos=p.xyz;ink=instanceColor;gl_Position=projectionMatrix*viewMatrix*p;
 }`,fragmentShader:`
 varying vec3 pos,ink;uniform float night;
 void main(){
   vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
   float key=dot(n,normalize(vec3(-.52,.85,.61)));
   float v=.79+.19*key+.075*n.y;
   float f=mod(pos.x+2.3,4.6)-2.3;
   float counter=length(vec3(.50*f,.88*(pos.y-1.74),pos.z+2.25));
   float tables=length(vec3(abs(pos.x)-3.62,pos.y-1.8,pos.z-2.15));
   float lamps=length(vec3(abs(pos.x)-9.3,pos.y-1.75,pos.z-3.75));
   float falloff=1.-smoothstep(.7,4.6,min(counter,min(tables,lamps)));
   float road=1.-smoothstep(.7,3.1,abs(pos.z-.1));
   vec3 sky=mix(vec3(.8,.88,1.),vec3(.33,.46,.68),night);
   vec3 warm=vec3(.98,.72,.45)*falloff*(.29+.44*night);
   vec3 c=ink*v*(sky+warm+road*.09)+vec3(.019,.027,.059);
   if(pos.y<.08&&pos.y>=-.01){
     float stripe=sin(33.*pos.z+sin(pos.x*8.)+sin(77.*pos.z));
     c+=vec3(.29,.15,.047)*pow(falloff,2.)*(.64+.14*stripe+.24*night);
   }
   if(ink.r>1.5)c=vec3(ink.r-2.,ink.gb)*(.96+.08*night);
   gl_FragColor=vec4(c,1.);
 }`});
 // One instanced draw per geometry per independently moving group.
 const cube=new T.BoxGeometry(), ico=new T.IcosahedronGeometry(1,0), gem=new T.IcosahedronGeometry(1,1);
 const shapes=new Map(), batches=new Map(), rgb=new Map(), mat=new T.Matrix4(), q=new T.Quaternion(), up=new T.Vector3(0,1,0), eul=new T.Euler();
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 let root=scene;
 function group(x,y,z,angle,fn){const parent=root,g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;parent.add(g);root=g;fn(g);root=parent;return g}
 function color(c){if(!rgb.has(c)){const l=c.startsWith('+'),v=parseInt(l?c.slice(1):c,16);rgb.set(c,new T.Color().setRGB((v>>16)/255+(l?2:0),((v>>8)&255)/255,(v&255)/255))}return rgb.get(c)}
 function add(geom,x,y,z,w,h,d,c,rot){
   let b=batches.get(root);if(!b){b=new Map();batches.set(root,b)}
   let a=b.get(geom);if(!a){a=[];b.set(geom,a)}
   if(!rot)q.identity();else if(Array.isArray(rot))q.setFromEuler(eul.set(...rot));
   mat.compose(V(x,y,z),q,V(w,h,d));a.push(mat.clone(),color(c));
 }
 function finish(){for(const [g,b] of batches)for(const [geom,a] of b){
   const m=new T.InstancedMesh(geom,paint,a.length/2);
   for(let i=0;i<a.length;i+=2){m.setMatrixAt(i/2,a[i]);m.setColorAt(i/2,a[i+1])}g.add(m)
 }batches.clear()}
 const box=(x,y,z,w,h,d,c,r)=>add(cube,x,y,z,w,h,d,c,r);
 const oval=(x,y,z,w,h,d,c,r)=>add(gem,x,y,z,w,h,d,c,r);
 const facet=(x,y,z,w,h,d,c,r)=>add(ico,x,y,z,w,h,d,c,r);
 function drum(x,y,z,r,h,c,top=1,rot,n=16){const id=top+':'+n;if(!shapes.has(id))shapes.set(id,new T.CylinderGeometry(top,1,1,n));add(shapes.get(id),x,y,z,r,h,r,c,rot)}
 function rod(a,b,w,c){let d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=d.length();q.setFromUnitVectors(up,d.normalize());drum((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,h,c,1,q,7)}
 function texture(size,fn){let a=document.createElement('canvas');a.width=a.height=size;fn(a.getContext('2d'),size);return new T.CanvasTexture(a)}
 const soft=texture(128,k=>{const g=k.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.34,'rgba(255,255,255,.52)');g.addColorStop(1,'rgba(255,255,255,0)');k.fillStyle=g;k.fillRect(0,0,128,128)});
 const floorDisc=new T.PlaneGeometry(), shade=new T.MeshBasicMaterial({map:soft,color:0x13182c,transparent:true,depthWrite:false,opacity:.72});
 function shadow(x,z,w,d,y=.012){let a=new T.Mesh(floorDisc,shade);a.rotation.x=-PI/2;a.position.set(x,y,z);a.scale.set(w,d,1);root.add(a)}
 const lampMat=new T.SpriteMaterial({map:soft,color:0xff9b34,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.42});
 function glow(x,y,z,size){const a=new T.Sprite(lampMat);a.position.set(x,y,z);a.scale.setScalar(size);root.add(a)}
 const cream='fff2ce',gold='efaf43',red='d9422e',black='202237',dark='413747',wood='a76239',steel='adbec2',mint='198579',white='fff5e6',bulb='+fff4bf';
 const signs=[];
 function sign(x,y,z,w,h,text,bg,fg,font='Sign',subtitle='',vertical=false){
   const c=document.createElement('canvas');c.width=Math.round(220*w/h);c.height=220;
   if(vertical){c.width=200;c.height=200*text.length}
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   const board=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));board.position.set(x,y,z);root.add(board);
   function draw(){const k=c.getContext('2d'),W=c.width,H=c.height;
    k.fillStyle='#'+bg;k.fillRect(0,0,W,H);k.strokeStyle=k.fillStyle='#'+fg;k.lineWidth=4;k.strokeRect(10,10,W-20,H-20);
    k.textAlign='center';k.textBaseline='middle';
    if(vertical){k.font=`145px ${font},sans-serif`;[...text].forEach((a,i)=>k.fillText(a,W*.5,112+i*200));}
    else {k.font=`${min(H*(subtitle?.57:.77),W*.88/text.length)}px ${font},sans-serif`;k.fillText(text,W*.5,H*(subtitle?.41:.54));
    if(subtitle){k.font=`${H*.19}px Sign,sans-serif`;k.fillText(subtitle,W*.5,H*.8)}}
    tex.needsUpdate=true
   }draw();signs.push(draw)
 }
 function lantern(x,y,z,r){rod([x,y+r*1.7,z],[x,y+r,z],r*.055,dark);oval(x,y,z,r,r*1.15,r,'+ff5b34');
  for(let i=-1;i<=1;i+=2){drum(x,y+i*r*.97,z,r*.54,r*.24,'+ffbd57');drum(x,y+i*r*.77,z,r*.74,r*.044,'+ffb33e')}
  drum(x,y-r*1.4,z,r*.12,r*.64,'+ed9c39');glow(x,y,z+.86*r,4.1*r)
 }
 function lamp(x,y,z,l){drum(x,y-l/2,z,.012,l,black);drum(x,y-l,z,.143,.105,'b7522c',.37);oval(x,y-l-.085,z,.068,.092,.068,bulb);glow(x,y-l-.09,z+.05,.84)}
 function garland(a,b,sag,count){let last=a;for(let i=1;i<=count;i++){
  const t=i/count,p=a.map((v,j)=>v+(b[j]-v)*t-(j===1?4*sag*t*(1-t):0));rod(last,p,.012,black);
  if(i<count){drum(p[0],p[1]-.04,p[2],.024,.09,dark);oval(p[0],p[1]-.12,p[2],.06,.08,.06,bulb);glow(p[0],p[1]-.13,p[2]+.04,.56)}last=p
 }}
 // Tile joints, curb drains and irregular flecks give the little slice of road its scale.
 box(0,-.74,0,23,1.14,15,'926547');box(0,-.18,0,23,.17,15,'bf8557');box(0,-.06,0,23,.12,15,'5a646e');
 box(0,-.365,0,23.015,.037,15.015,'+c18753');box(0,-1.249,0,23.01,.039,15.01,'+955538');
 for(const s of [-1,1]){
  for(let j=0;j<2;j++)for(let i=0;i<23;i++)box(i-11,.025,s*(2.12+j*3.31),.988,.053,.74,pick(['938d8d','969393','8f8d8a']));
  for(let i=-10;i<=10;i+=5){box(i,.056,s*2.12,.54,.016,.28,'484958');for(let k=-3;k<=3;k++)box(i+k*.065,.067,s*2.12,.021,.012,.25,steel)}
  box(0,.005,s*1.68,23,.012,.047,'d2c4a8');
 }
 for(let i=0;i<710;i++)box(range(-11.45,11.45),.003,range(-1.64,1.64),range(.023,.18),.004,range(.012,.039),pick(['676e70','4e5a60','778286']));
 function planter(x,y,z,r){drum(x,y+r*.54,z,r*.67,r*1.06,'b76445',1.35);drum(x,y+r,z,r,.17*r,'db8350');
  for(let i=0;i<9;i++)facet(x+sin(i*2.4)*r*.66,y+r*1.46,z+cos(i*2.4)*r*.66,r*.52,r*range(.69,1.58),r*.41,pick(['23945c','82b446','469247']),[cos(i)*.4,i,-sin(i*2.4)*.75])}
 function tree(x,z,size){
  const y=size*.65;shadow(x,z,3.6,2);
  drum(x,.13,z,.58,.23,'898678');drum(x,.24,z,.51,.05,'584338');
  rod([x,0,z],[x+.19,y,z],.19,'684636');rod([x,.16,z],[x+.054,1,z],.20,'e1ddd1');
  for(let i=0;i<7;i++){
   const a=i*2.4,X=x+cos(a)*size*.21,Y=y+range(.4,1.5),Z=z+sin(a)*size*.2;
   rod([x+.11,y*.62,z],[X,Y,Z],.094,'654338');
   for(let j=0;j<5;j++){
    const R=size*range(.105,.19),cx=X+cos(j*2.4)*.78,cy=Y+range(-.15,.89),cz=Z+sin(j*2.4)*.76;
    facet(cx,cy,cz,R,R*.94,R*1.21,pick(['1d7352','2f8048','509344','398659','609c4e','216558','458951']),[0,a+j,.17]);
    for(let k=0;k<4;k++)facet(cx+cos(k*1.6)*R*.75,cy+range(.3,.65)*R,cz+sin(k*1.6)*R*.75,.18,.13,.23,pick(['73ae43','95b546','68a852','4e964c']),[.4,a+k,.27]);
   }
  }
 }
 for(const s of [-1,1]){tree(s*7,-1.98,6.7);tree(s*10.75,-3.83,7.1);tree(s*6.35,5.68,5.15);tree(s*10.3,4.75,6.23)}
 function house(x,i,front){
  const height=[8.46,10.12,8.75,8.73,10.12][i],wall=['d7b995','c3c6bb','f0d2aa','e6ac85','adcbc1'][i];
  box(x,height*.5,-5.99,4.58,height,3,wall);box(x,height,-5.99,4.61,.16,3.11,'798489');
  for(const s of [-1,1]){box(x,height+.12,-5.99+s*1.45,4.6,.27,.11,wall);box(x+2.24*s,height+.12,-6,.12,.28,3,wall);
   box(x+s*2.18,1.91,-4.41,.21,3.8,.35,wall);box(x+s*1.84,1.52,-4.26,.09,2.98,.09,wood)}
  if(i%2){drum(x+.6,height+.52,-6,.58,1,steel);for(let a=0;a<4;a++)drum(x+.6,height+.22+.2*a,-6,.59,.03,'839697')}
  else for(let a=-1;a<=1;a++){box(x+a*1.1,height+.25,-6,.9,.32,1.57,'c6cbca');drum(x+a*1.1,height+.42,-6,.33,.04,'556873')}
  box(x,1.66,-4.45,4.12,3.32,.16,'493940');
  for(let k=0;k<4;k++){
   box(x+k-1.5,1.5,-4.33,.92,2.88,.055,k===0||k===3?'986941':'+925032');
   for(let j=0;j<3;j++)box(x+k-1.5,.48+j*.86,-4.25,.9,.05,.13,wood)
  }
  for(let j=0;j<2;j++){
   const y=4.72+j*2.26;
   for(let s of [-1,1]){const X=x+s*1.04;
    box(X,y,-4.46,1.67,1.49,.12,'747775');box(X,y,-4.37,1.53,1.38,.08,pick(['+ffc877','+ffdfa1','426278','324559','395b69']));
    for(let l=-1;l<=1;l++)box(X+l*.46,y,-4.31,.048,1.35,.09,'ebe1bf');box(X,y+.32,-4.3,1.53,.046,.09,'faf1d1');
    box(X,y+.87,-4.19,1.85,.09,.62,front);box(X,y-.78,-4.17,1.9,.11,.71,wall);
    if(rng()>.43){box(X-.33,y-.38,-3.98,.84,.48,.34,'d3c9bb');drum(X-.44,y-.38,-3.79,.188,.06,'526079',1,[PI/2,0,0]);for(let k=-2;k<=2;k++)box(X-.44,y-.38+.056*k,-3.75,.35,.014,.02,steel)}
    if(rng()>.32)planter(X+.51,y-.72,-4,.22)
   }
   if((i+j)%2===0){box(x,y-.7,-3.94,4.56,.19,.92,wall);box(x,y-.03,-3.52,4.47,.055,.064,'477880');for(let j=-8;j<=8;j++)box(x+j*.27,y-.33,-3.52,.034,.67,.037,'546a6f')}
  }
  box(x,3.47,-4.1,4.43,.66,.32,wall);
  for(let j=-11;j<=11;j++)box(x+j*.189,3.45,-3.915,.121,.367,.06,'42515d');
  for(const s of [-1,1])box(x,3.46+s*.252,-3.879,4.52,.077,.096,'f1e1c6');
  if(i===0||i===4){
   const s=i===0?-1:1,edge=x+s*2.305;
   for(let k=0;k<3;k++){
    const y=1.912+2.389*k;
    box(edge,y,-6.024,.13,1.55,1.81,'536278');
    for(let d of [-1,1])box(edge+s*.074,y,-6.024+d*.403,.047,1.34,.764,k===1?'+ffd190':'405069');
    for(let j=-3;j<=3;j++)box(edge+s*.105,y,-6.024+.246*j,.045,1.451,.031,'b0b5ae');
    box(edge+s*.146,y+.824,-6.023,.53,.107,1.965,front);
    box(edge+s*.134,y-.789,-6.023,.478,.107,1.965,wall);
   }
   drum(edge+s*.077,height/2,-7.05,.056,height,steel)
  }
  drum(x+2.1,height*.5,-4.22,.048,height,'7c8d90');
 }
 const shops=['南宁酸嘢','建政老牌豆浆油条','甘家老牌卷筒粉','传统老友粉','螺蛳鸭脚'];
 const fronts=['157567','9b3827','a32325','147575','a92f28'];
 shops.forEach((_,i)=>house((i-2)*4.6,i,fronts[i]));
 for(const s of [-1,1]){garland([s*10.5,4.35,-1.81],[s*2.42,4.2,-1.86],.76,16);garland([s*6.92,4.68,-1.8],[s*6.3,4.31,5.65],.71,13)}
 garland([-2.42,4.2,-1.86],[2.42,4.2,-1.86],.33,10);
 // Painted fabric overhead, counter, trays and enamel cookware.
 const steamSources=[];
 function bowl(x,y,z,r,kind=0){drum(x,y+r*.32,z,r*.63,r*.61,white,1.58);drum(x,y+r*.58,z,r,.06*r,'30869c');drum(x,y+r*.625,z,r*.92,.045*r,kind?'ffdc87':'d55a26');
  for(let j=0;j<9;j++)facet(x+.58*r*cos(j*2.4),y+r*.68,z+.54*r*sin(j*2.4),r*.18,r*.1,r*.19,pick(['fedc90','7fad3f','f4c482','e94821']))}
 function roll(x,y,z,l){rod([x-l/2,y,z],[x+l/2,y,z],.048,'fff3d3');
  for(let j=-1;j<=1;j++)oval(x+j*l*.23,y+.045,z,.025,.012,.044,j?'dc812d':'91a543');
  for(const s of [-1,1])oval(x+s*l*.5,y,z,.007,.025,.027,'ba7431')}
 function stall(i){const x=(i-2)*4.6,c=fronts[i];
  shadow(x,-2.52,5,2.4);
  for(let s of [-1,1]){box(x+s*1.93,1.49,-1.91,.074,2.98,.074,'774834');rod([x+s*1.92,2.14,-1.92],[x+s*1.92,3.16,-3.97],.028,steel);lantern(x+s*1.73,2.18,-1.85,.215)}
  for(let j=0;j<15;j++){
   const X=x+(j-7)*.284,C=j%2?cream:c;
   box(X,3.035,-2.89,.285,.063,2.34,C,[.164,0,0]);box(X,2.782,-1.736,.285,.15,.044,C);
   drum(X,2.72,-1.734,.14,.043,C,1,[PI/2,0,0]);
  }
  box(x,2.72,-1.667,3.19,.62,.14,'784036');
  sign(x,2.72,-1.586,3.11,.55,shops[i],i===2?'ffe4a1':c,i===2?'ac241e':'fff0b2');
  for(let a of [-1,1])lamp(x+a*1.123,2.414,-1.84,.156);
  if(i!==2)lamp(x,2.414,-1.84,.12);
  for(let s of [-1,1]){
   box(x+s*1.098,1.336,-4.103,.882,.058,.267,'cd8354');
   box(x+s*1.098,1.888,-4.103,.882,.058,.267,'cd8354')
  }
  for(let k=-2;k<=2;k++)for(let s of [-1,1]){
   const X=x+s*1.098+k*.143;
   drum(X,1.503,-4.093,.053,.278,[red,gold,'dfad71','82a642','259881'][k+2]);
   drum(X,1.669,-4.093,.036,.078,cream);
   drum(X,1.471,-4.093,.055,.081,'ffe995');
   drum(X,1.991,-4.122,.091,.161,'def0ce',1.23)
  }
  box(x,.48,-2.27,3.74,.89,.81,c);box(x,.18,-1.85,3.78,.09,.075,wood);
  for(let k=-8;k<=8;k++)box(x+k*.209,.534,-1.85,.025,.66,.023,wood);
  box(x,.945,-2.26,3.89,.12,.99,steel);box(x,.921,-1.753,3.9,.058,.026,'fff1c4');
  sign(x,.54,-1.813,2.7,.51,['芒果 · 番石榴','现磨豆浆','黄皮酱   卷筒粉','酸笋 · 豆豉','螺蛳鸭脚'][i],'ffe2aa',c,'Kai');
  for(let s of [-1,1]){
    const X=x+s*1.17;box(X,1.04,-2.23,.91,.07,.72,'827d74');box(X,1.075,-2.23,.87,.031,.68,'deded0');
    if(i===2)for(let a=-2;a<=2;a++)for(let j=-1;j<=1;j+=2)roll(X+.207*j,1.14,-2.22+a*.12,.34);
    else if(i===1)for(let k=-3;k<=3;k++)for(let d=-1;d<=1;d+=2)rod([X+k*.111+.023*d,1.14,-2.5],[X+k*.111+.023*d,1.2,-1.92],.035,d>0?'f5b534':'de841d');
    else for(let k=0;k<30;k++)facet(X+range(-.373,.373),range(1.147,1.201),-2.22+range(-.24,.24),.09,.09,.105,i===0?pick(['a4ba35','f58f29','f46054','ffd54a']):pick(['ca5c2c','feab41','efc476','b14427']));
  }
  if(i){const X=x-.258;
   drum(X,1.18,-2.29,.347,.354,'839ea7',1.035);for(let j=0;j<3;j++)drum(X,1.069+.125*j,-2.29,.362,.027,'ece0c2');
   drum(X,1.369,-2.29,.372,.045,steel);drum(X,1.39,-2.29,.338,.019,i<3?'fff4ce':'d2541c');
   if(i===2)for(let k=-1;k<=1;k++)roll(X,1.422,-2.29+.14*k,k?.39:.52);
   else for(let k=0;k<16;k++)oval(X+.267*cos(k*2.4),1.407,-2.29+.27*sin(k*2.4),.041,.016,.042,i===1?cream:pick([gold,red,'8fad48']));
   steamSources.push([X,1.4,-2.29,i===2?1:.68]);
   for(let s of [-1,1])rod([X+s*.34,1.306,-2.29],[X+s*.46,1.343,-2.29],.03,black);
   for(let j=0;j<6;j++)drum(X,1.041+j*.056,-2.29,.361,.011,'67787c');
   if(i===2){
    for(let j=0;j<18;j++){
     const a=j*TAU/18;
     drum(X+.302*cos(a),1.404,-2.29+.302*sin(a),.013,.008,'987742',1,undefined,6)
    }
    for(let j=-1;j<=1;j++)for(let s of [-1,1]){
     const Z=-2.29+.14*j,X2=X+s*(j?.151:.191);
     oval(X2,1.469,Z,.045,.011,.026,'dc6821');oval(X2+.018,1.483,Z+.007,.016,.01,.015,'7db33b')
    }
   }
  }else for(let k=0;k<7;k++)drum(x-.45+.147*k,1.21,-2.31,.069,.41,'fec34c',1.12);
  for(let k=0;k<5;k++)bowl(x+.413,1.016+.054*k,-2.04,.183,k);
  for(let k=0;k<3;k++){let X=x+.196+k*.156;drum(X,1.134,-2.56,.066,.25,[red,'a3572a',gold][k]);drum(X,1.294,-2.56,.044,.094,cream,.4)}
  for(let k=0;k<4;k++)drum(x+1.73,1.064+.065*k,-2.18,.11,.12,white,1.12);
 }
 for(let i=0;i<5;i++)stall(i);
 const lid=group(-.258,1.489,-2.29,0,()=>{drum(0,.041,0,.369,.084,'829caa',.71);drum(0,.009,0,.378,.032,'c7d6d3');drum(0,-.011,0,.342,.016,'607886');drum(0,.111,0,.064,.062,'453744',1.15)});
 // Perpendicular lane plate on the lamppost.
 for(const s of [-1,1]){
  const x=s*2.375;
  drum(x,2.04,-1.914,.054,4.08,'485765');drum(x,.33,-1.914,.095,.633,'526777');
  rod([x,4.035,-1.914],[x,4.035,-1.34],.041,dark);lamp(x,4.037,-1.34,.204);
  sign(x,2.388,-1.797,.424,1.61,s===-1?'卷筒粉':'老友粉',s===-1?'19756b':'c73622','fff2ba','Sign','',true);
  if(s<0){box(x,3.314,-1.728,1.81,.579,.102,black);sign(x,3.314,-1.668,1.789,.555,'建政南路','146397','ffffff','Sign','JIANZHENG NANLU')}
  planter(x,.06,-1.819,.31);
 }
 function table(x,z,r){shadow(x,z,2.4,1.84);drum(x,.741,z,r,.093,'e29548');drum(x,.689,z,r-.021,.056,'a15e37');
  for(let s of [-1,1])for(let k of [-1,1])rod([x+r*.6*s,0,z+r*.6*k],[x+r*.48*s,.7,z+r*.49*k],.044,steel);
  for(let j of [-1,1]){bowl(x+j*.281,.797,z,.168,j>0);rod([x+.24*j,.945,z-.03],[x+.48*j,1.16,z+.12],.009,wood);rod([x+.26*j,.945,z-.03],[x+.52*j,1.16,z+.087],.009,wood)}
  drum(x,.884,z-.285,.074,.181,red);drum(x,.997,z-.285,.064,.05,gold);drum(x,.874,z+.3,.113,.16,'138484');
 }
 for(let s of [-1,1]){table(s*3.64,2.95,.619);table(s*8.92,2.77,.698);table(s*7.65,5.66,.611)}
 // Outdoor lane edge. A flower border and idle mopeds along the cut edge.
 box(0,.147,7.08,22.99,.293,.83,'a6a19a');box(0,.282,7.12,22.97,.09,.66,'795a41');
 for(let x=-11.24;x<11.37;x+=.26){facet(x,.51,7.12,.42,range(.26,.64),.41,pick(['489949','37945e','84a345','17835a']));for(let j=0;j<2;j++)facet(x+range(-.18,.18),range(.65,.88),7+range(-.15,.26),.093,.1,.103,pick(['e94944','ffb42a','ee8064','7ebb50']))}
 for(let x of [-10.41,-6.46,6.46,10.41]){drum(x,1.81,5.7,.051,3.61,dark);lantern(x,3.19,5.7,.29)}
 for(let s of [-1,1])garland([s*10.41,3.61,5.7],[s*6.46,3.61,5.7],.41,9);
 const crowd=cast({group,box,oval,facet,rod,drum,shadow,glow,sign,range,pick});
 finish();
 // Steam is a depth-tested cluster of warm wisps. Their scale and opacity follow the lid.
 const steam=[];
 const mist=texture(128,c=>{for(let i=0;i<17;i++){
   const r=range(12,31),x=range(36,92),y=range(34,94);
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,'rgba(255,255,255,.65)');g.addColorStop(.73,'rgba(255,255,255,.27)');g.addColorStop(1,'rgba(255,255,255,0)');
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }});
 for(const [x,y,z,k] of steamSources)for(let i=0;i<14;i++){
   const material=new T.SpriteMaterial({map:mist,color:0xfff8e1,transparent:true,depthWrite:false});
   const puff=new T.Sprite(material);scene.add(puff);steam.push({puff,x,y,z,k,s:i/14,dx:range(-.18,.18),dz:range(-.135,.15)})
 }
 // Wide dusk, follow the rider, descend to the steam, pull around the diners and out again.
 // t, frame width, yaw, elevation, target X, Y, Z
 const keys=[[0,31,49,33,0,4.3,0],[1.45,28.32,45,32,-.71,4.08,0],[2.65,16.48,33,29,-4.1,2.47,-.16],[3.95,8.08,23,23,-3.6,1.86,-.45],[5.23,6.07,13,19,-1.61,1.77,-.84],[6.45,4.58,5,15,-.26,1.66,-1.51],[7.9,3.42,-8,13,.06,1.649,-2.04],[8.98,3.58,-15,16,.161,1.611,-2.1],[10.31,5.56,-24,22,1.63,1.45,-.27],[11.45,7.03,-32,27,2.53,1.56,.94],[12.31,11.55,-36,31,1.9,2.18,.51],[13.85,28.14,-44,35,.23,4.24,0],[15,31.15,-48,36,0,4.58,0]];
 function pose(t){let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;
  const a=keys[max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[min(keys.length-1,i+2)],dt=c[0]-b[0],u=(t-b[0])/dt;
  return b.map((v,j)=>v+(c[j]-v)*u*u*(3-2*u)+dt*u*(1-u)*((c[j]-a[j])*(1-u)/(c[0]-a[0])-(d[j]-b[j])*u/(d[0]-b[0]))).slice(1)
 }
 let lastTime=0;
 function frame(t){lastTime=t;night.value=smooth(t,.5,10.42);
   const lift=smooth(t,6.53,7.58)-smooth(t,9.53,10.84);
   lid.position.set(-.258+.671*lift,1.489+.361*lift,-2.29-.105*lift);lid.rotation.set(-.51*lift,0,-.765*lift);
   crowd(t,lift);lampMat.opacity=.31+night.value*.19;
   for(const {puff,x,y,z,k,s,dx,dz} of steam){const u=(t*(.583+.08*k)+s)%1,heat=k===1?.08+.92*lift:k;
    puff.position.set(x+dx+u*(.136*sin(t*3.1+u*5+s)-.262),y+.052+u*.919,z+dz+.115*sin(t*2.3+u*5));
    puff.scale.set(.166+.548*u,.261+.688*u,1);puff.material.rotation=.4*sin(t+u);
    puff.material.opacity=sin(u*PI)*.647*heat
   }
   const [w,yaw,pitch,x,y,z]=pose(t),a=yaw*rad,b=pitch*rad;
   camera.left=-w/2;camera.right=w/2;camera.top=w*8/9;camera.bottom=-camera.top;
   camera.position.set(x+80*sin(a)*cos(b),y+80*sin(b),z+80*cos(a)*cos(b));camera.lookAt(x,y,z);camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
 Promise.all(['Sign','Kai'].map(name=>document.fonts.load(`100px ${name}`))).then(()=>{for(const draw of signs)draw();frame(lastTime)});
 return frame
}

// North entrance facing down the pedestrian section of Zhongshan Road. Local +Z points to Minzu Blvd.
// Plan reference © OpenStreetMap contributors, ODbL, way 389877366, https://www.openstreetmap.org/copyright
// 2022 frontage, vendors and lanterns: Luo Jinsong, Nanguo Morning Post, https://v.gxnews.com.cn/sp/20972564
// A compressed memory of the old market. The gateway bears the film's title in place of the old 中山路美食街.
function nightMarket(canvas){
 const T=THREE,{PI,sin,cos,abs,min,max,floor,hypot}=Math,tau=2*PI,random=OM.random(90210),pick=a=>a[floor(random()*a.length)];
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(1080,1920,false);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,9/16,.1,370);
 const clock={value:0},far={value:100},haze={value:0};
 const halos=[];
 function light(x,y,z,r,c,gain){halos.push([x,y,z,r,c,gain])}
 const ink=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:clock,far:far,haze:haze},
 vertexShader:`attribute vec3 ink;varying vec3 col,world;varying float dist;
 void main(){vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;col=ink;vec4 v=viewMatrix*p;dist=-v.z;gl_Position=projectionMatrix*v;}`,
 fragmentShader:`uniform float t,far,haze;varying vec3 col,world;varying float dist;
 void main(){vec3 c=col;float x=abs(world.x);float z=world.z;
 float u=world.y;
 float edge=smoothstep(5.,9.,x)*.55+smoothstep(3.4,10.,u)*.5;
 c*=mix(vec3(.89,.85,.92),vec3(.55,.56,.72),min(edge,1.));
 if(col.r>.82)c+=col*vec3(.24,.17,.08);
 float market=smoothstep(-39.,-33.,z)*(1.-smoothstep(22.,26.,z));
 float strip=market*exp(-.28*(x-3.95)*(x-3.95)-.41*(u-1.69)*(u-1.69));
 float gateGlow=exp(-.16*(z-26.)*(z-26.)-.21*(u-4.97)*(u-4.97))*(1.-smoothstep(5.,7.,x));
 c+=vec3(.36,.16,.028)*(strip+.65*gateGlow)*(.23+col.r);
 if(u>1.1 && u<1.33 && x>3.56 && x<4.92)c+=vec3(.076,.028,.004)*market;
 if(world.y>-.03 && world.y<.035 && x<8.){
 float pool=length(vec2(x-3.55,mod(z+2.,4.)-2.));
 float lamp=exp(-pool*pool*.18)*smoothstep(-38.,-33.,z)*(1.-smoothstep(22.,26.,z));
 float gate=exp(-.15*(z-26.)*(z-26.))*(1.-smoothstep(5.,7.,x));
 c+=vec3(.57,.27,.073)*lamp+vec3(.35,.12,.035)*gate;}
 float f=smoothstep(far,far+52.,dist)*haze;
 gl_FragColor=vec4(mix(c,vec3(.21,.235,.355),f),1.);}`});
 const rgb=new Map();let pts=[],inks=[],indices=[];
 function face(p,c,k=1){let v=rgb.get(c);if(!v){let n=parseInt(c,16);v=[(n>>16)/255,((n>>8)&255)/255,(n&255)/255];rgb.set(c,v)}
  const b=pts.length/3;for(let i=0;i<p.length;i++){pts.push(...p[i]);inks.push(v[0]*k,v[1]*k,v[2]*k);if(i>1)indices.push(b,b+i-1,b+i)}
 }
 function bake(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('ink',new T.Float32BufferAttribute(inks,3));g.setIndex(indices);pts=[];inks=[];indices=[];const m=new T.Mesh(g,ink);scene.add(m);return m}
 function box(x,y,z,w,h,d,c,k=1){const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,t=y+h;
  const base=[[l,y,b],[r,y,b],[r,y,a],[l,y,a]],top=[[l,t,b],[r,t,b],[r,t,a],[l,t,a]];
  face(top,c,k*1.06);for(let i=0;i<4;i++){let j=(i+1)%4;face([base[i],base[j],top[j],top[i]],c,k*[.94,.8,.67,.87][i])}if(y>0)face(base,c,k*.57)
 }
 function rod(a,b,w,c){const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u).normalize(),side=new T.Vector3(0,abs(d.y)>.95?0:1,abs(d.y)>.95?1:0).cross(d).normalize().multiplyScalar(w*.65),up=d.clone().cross(side),r=[side,up,side.clone().negate(),up.clone().negate()];const at=(p,i)=>p.clone().add(r[i%4]).toArray();for(let i=0;i<4;i++)face([at(u,i),at(u,i+1),at(v,i+1),at(v,i)],c,[1,.82,.67,.91][i])}
 function ring(x,y,z,w,d,n,off=0){let p=[];for(let i=0;i<n;i++){let a=tau*i/n+off;p.push([x+w*sin(a),y,z+d*cos(a)])}return p}
 function skin(a,b,c,k=1){for(let i=0;i<a.length;i++){let j=(i+1)%a.length;face([a[i],a[j],b[j],b[i]],c,k*(.85+.15*cos(i*tau/a.length-.55)))}}
 function drum(x,y,z,r,R,h,c,n=8){const a=ring(x,y,z,r,r,n),b=ring(x,y+h,z,R,R,n);skin(a,b,c);face(b,c,1.09)}
 function egg(x,y,z,w,h,d,c,n=7){const a=ring(x,y-h*.82,z,w*.56,d*.56,n),b=ring(x,y-h*.11,z,w,d,n),e=ring(x,y+h*.64,z,w*.78,d*.78,n);skin(a,b,c,.79);skin(b,e,c,1.04);face(a,c,.66);for(let i=0;i<n;i++)face([e[i],e[(i+1)%n],[x,y+h,z]],c,1.14)}
 const gold='ffb750',cream='ffe1a2',bulb='fff4c3',wood='743d36',iron='43323c',teal='286c69',navy='232137',red='d63a2c';
 const signs=[],maps=new Map();
 function sign(x,y,z,w,h,yaw,text,bg,fg,style='Sign'){
  const key=[w,h,text,bg,fg,style].join('|');let mat=maps.get(key);
  if(!mat){const cv=document.createElement('canvas'),vert=h>w;cv.width=vert?144:text.length*128;cv.height=vert?text.length*144:144;
   const W=cv.width,H=cv.height,g=cv.getContext('2d'),texture=new T.CanvasTexture(cv);texture.anisotropy=4;
   const paint=()=>{g.fillStyle='#'+bg;g.fillRect(0,0,W,H);g.strokeStyle='#'+fg;g.lineWidth=3;g.strokeRect(6,6,W-12,H-12);g.textBaseline='middle';g.textAlign='center';g.font=`${style==='Kai'?112:99}px ${style},serif`;g.fillStyle='#'+fg;
    for(let i=0;i<text.length;i++){const m=(i+.5)/text.length;g.fillText(text[i],vert?W/2:W*(.043+.914*m),vert?H*(.036+.928*m):H*.55)}texture.needsUpdate=true};
   signs.push(paint);paint();mat=new T.MeshBasicMaterial({map:texture});maps.set(key,mat)
  }
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);mesh.position.set(x,y,z);mesh.rotation.y=yaw;scene.add(mesh)
 }
 Promise.all([document.fonts.load('112px Kai'),document.fonts.load('99px Sign')]).then(()=>{for(const paint of signs)paint();renderer.render(scene,camera)});
 // Layered clay base and staggered stone setts.
 box(0,-3.3,0,34,2.75,80,'774a47');box(0,-.73,0,34.1,.18,80.1,'b77b54');box(0,-.55,0,34,.51,80,'514353');box(0,-.04,0,34,.04,80,'463c49');
 for(let j=0;j<100;j++)for(let i=-7;i<7;i++){const x=i*1.16+(j%2)*.58,z=j*.8-39.6;face([[x-.574,.005,z-.394],[x+.574,.005,z-.394],[x+.574,.005,z+.394],[x-.574,.005,z+.394]],pick(['514653','564852','514552','564750','594d57']))}
 for(let j=0;j<650;j++){const x=random()*11-5.5,z=random()*61-36;face(ring(x,.008,z,.045+random()*.22,.012+random()*.022,6),pick(['76615b','7b6263','6f5660','463845']))}
 for(let i=-7;i<8;i++){box(i*.86,.01,35,.44,.01,3.7,'a39591')}
 function lantern(x,y,z,r){
  light(x,y,z+r*.95,r*2.06,'ff4014',.35);
  drum(x,y-r*.87,z,.34*r,.34*r,r*.19,gold,10);drum(x,y+r*.71,z,.35*r,.35*r,r*.17,gold,10);
  let a=ring(x,y-r*.73,z,.38*r,.38*r,16);
  for(const [s,b,c] of [[.83,-.51,'ee3924'],[1,0,'ff4d26'],[.87,.48,'ff682c'],[.4,.74,'ec3225']]){let q=ring(x,y+b*r,z,s*r,s*r,16);skin(a,q,c);if(r>.43)for(let i=0;i<16;i++)rod(a[i],q[i],r*.025,'ffaf43');a=q}
  drum(x,y-r*1.37,z,.08*r,.052*r,r*.51,'ff8f30',6)
 }
 function tree(x,z,h){drum(x,0,z,.22,.105,h*.78,'533643');for(let i=0;i<6;i++){let a=tau*i/6,xx=x+cos(a)*h*.2,zz=z+sin(a)*h*.2,y=h*(.66+random()*.25);rod([x,h*.4,z],[xx,y,zz],.16,'543338');egg(xx,y,zz,h*.19,h*.23,h*.21,pick(['275453','427053','45744b','30635a','436f50']))}egg(x,h,z,h*.22,h*.24,h*.24,'52825a')}
 // Hand-built timber gateway with fretwork, a red silk knot and four gold-ribbed lanterns.
 const gate=26;
 for(const s of [-1,1]){
  let x=s*5.92;box(x,0,gate,.96,.36,.96,'a48772');box(x,.36,gate,.74,.87,.74,'7f5860');box(x,1.2,gate,.56,6.96,.6,'975335');box(x,1.36,gate+.315,.35,5.83,.045,'8d2026');
  for(let y of [1.26,1.46,5.22,7.64,8.07])box(x,y,gate,.67,.1,.69,'e79544');
  for(let j=0;j<3;j++){let X=s*(5.38-j*.25);box(X,5.79+.16*j,gate,.087,1.54-.32*j,.13,gold);for(let d of [-1,1])box(X-s*.11,6.56+d*(.77-.16*j),gate,.28,.076,.12,gold)}
  rod([x,4.32,gate],[s*4.93,5.34,gate],.22,'b86637');rod([x,6.71,gate],[s*7.22,7.86,gate],.17,'b86637');
  egg(x,5.38,gate+.36,.29,.28,.24,'d62428');lantern(s*6.95,7.27,gate,.39);
  for(let i=0;i<2;i++)lantern(s*(1.36+2.73*i),4.54,gate,.79)
 }
 for(let y of [5.32,7.77]){box(0,y,gate,14.62,.25,.37,'ad6537');box(0,y+.18,gate,14.77,.07,.41,'ffc563')}
 for(let i=-4;i<=4;i++)box(i*1.09,5.5,gate,.105,2.29,.13,'bb7436');
 box(0,5.63,gate,9.19,1.91,.49,'e29545');box(0,5.7,gate+.05,9.03,1.77,.52,'66212a');sign(0,6.58,gate+.315,8.91,1.68,0,'中山路夜市','672328','ffdb6e','Kai');
 for(let i=0;i<8;i++)egg(.18*sin(i*PI/4),7.75+.18*cos(i*PI/4),gate+.4,.16,.15,.12,'ec2824');
 for(let s of [-1,1])for(let i=0;i<7;i++){let x=s*(.58+.64*i);box(x,7.96,gate,.08,.34+.13*cos(i),.12,'ffc967');box(x,8.19+.13*cos(i),gate,.52,.08,.15,'ffb550')}
 bake();
 // Arcade blocks follow the stagger in mapped frontages 1482145846–50 and 1482145855–58.
 const colors=[['a62d2a','ffdc7b'],['ffda85','9b2727'],['176465','ffef9c'],['89243c','ffd599'],['ffb949','8c2030'],['533443','ffb16a']];
 const shops=[['复记老友粉','中山粉饺','六叔烤鱼','五叔炒螺','粉虫','鲜榨果汁','烤生蚝','酸嘢'],['陈老太凉茶','霞姐瓦煲饭','老友炒粉','酸嘢','生榨米粉','卷筒粉','油条豆浆','芝麻糊','龟苓膏']];
 function arch(s,x,y,z,w,h,r,c){
  const p=(a,k)=>[s*x,y+h-r+k*sin(a),z+k*cos(a)];
  for(let i=0;i<10;i++){let a=i*PI/10,b=a+PI/10;face([p(a,r),p(a,r+w),p(b,r+w),p(b,r)],c);face([[s*(x+.015),y+h-r,z],p(a,r),p(b,r)],'42313f')}
 }
 function shop(s,z,d,n,level,name){const h=4.18+level*3.15,x=7.32+random()*.57,front=s*x,wall=pick(['aa7763','987767','997363','877179','ab8b71','736b73','81716f']),trim=pick(['c9a37c','968982','b08b70']);
  const block=(u,y,w,H,D,c,v=0)=>box(s*(x+u),y,z+v,w,H,D,c);
  block((16.7-x+1.76)/2,0,16.7-x-1.76,4.18,d-.04,'543544');block((16.7-x)/2,4.18,16.7-x,h-4.18,d-.04,wall);
  for(let i=0;i<5;i++)block(1.72,.19,.08,2.81,d/5-.11,pick(['efa356','c96638','f4bc75','5f3f41']),d*(i-2)/5);
  for(let j of [-1,1]){let v=j*(d/2-.25);block(.18,0,.52,4.25,.47,trim,v);for(let y of [.05,.67,2.87,3.1])block(.17,y,.71,.14,.61,trim,v);block(-.06,4.11,.23,h-4.07,.33,trim,v)}
  for(let j=0;j<2;j++){let v=(j-.5)*d/2;lantern(s*(x-.16),2.51,z+v,.32)}
  block(-.05,3.06,.37,1.12,d-.12,iron);sign(s*(x-.25),3.63,z,d-.26,1.03,-s*PI/2,name,...colors[n%6]);
  const bays=Math.max(2,Math.round(d/2.23));
  for(let k=0;k<level;k++){const y=4.18+k*3.15;block(-.09,y,.45,.18,d,trim);
   for(let j=0;j<bays;j++){let v=d*((j+.5)/bays-.5),pane=pick(['ffc174','ec975e','35374b','35374b','4e4556','6d5053']);
    block(-.06,y+.69,.15,1.82,1.3,'513b45',v);block(-.145,y+.75,.05,1.67,1.15,pane,v);
    for(let q of [-1,0,1])block(-.19,y+.71,.06,1.81,.056,'59454b',v+q*.59);
    block(-.19,y+1.97,.06,.068,1.24,'614746',v);block(-.16,y+.54,.42,.16,1.5,trim,v);
    if(n%3===1)arch(s,x-.21,y+.67,z+v,.12,2.35,.62,trim);else block(-.14,y+2.54,.48,.12,1.55,trim,v);
    if(random()<.23){block(-.32,y+.17,.57,.53,.85,'918887',v);for(let f=0;f<4;f++)block(-.62,y+.24+f*.094,.021,.044,.63,'534450',v)}
   }
   if((n+k)%3===0){block(-.47,y,.95,.14,d-.13,trim);for(let u=0;u<d-.2;u+=.29)block(-.89,y+.14,.058,.77,.06,iron,u-d/2+.1);block(-.9,y+.9,.11,.084,d,iron)}
  }
  for(let y of [h-.16,h+.12])block(0,y,.83,.2,d,trim);
  if(n%2===0){
   const ridge=11.86,Y=h+1.35;for(let v of [-1,1]){let ze=z+v*(d-.035)/2;face([[s*x,h,ze],[s*ridge,Y,ze],[s*16.7,h,ze]],wall)}
   for(let u of [x-.33,16.98]){const a=s*u,b=s*ridge;face([[a,h,z-d/2],[a,h,z+d/2],[b,Y,z+d/2],[b,Y,z-d/2]],'363849');for(let j=-d/2+.08;j<d/2;j+=.24)rod([a,h+.025,z+j],[b,Y+.025,z+j],.075,'5a5661')}
   block(ridge-x,Y,.22,.13,d,'74727c');
  }else{for(let j of [-1,1]){block((16.6-x)/2,h,16.6-x,.51,.19,trim,j*(d/2-.12));block(j===1?0:16.5-x,h,.22,.52,d,trim)}
   block(4.9,h,2,1.42,2.5,'615860');block(4.9,h+1.42,2.2,.14,2.7,'928280');drum(s*14,h,z+d*.3,.63,.63,1.34,'767581',12);drum(s*14,h+1.34,z+d*.3,.64,.26,.17,'8b8484',12);
   for(let j=-2;j<=2;j++){block(0,h+.42,.29,.88-.13*j*j,.77,wall,j*.75);block(0,h+1.3-.13*j*j,.38,.14,.79,trim,j*.75)}
  }
  // End walls face the cross street, with shaded reveals and timber grilles.
  const ze=z+d/2;for(let j=0;j<3;j++)for(let k=0;k<level;k++){let a=s*(x+1.62+j*2.93),y=4.97+k*3.15;
   box(a,y,ze,1.25,1.71,.09,pick(['473c4b','ffb565','614e57']));for(let f of [-1,0,1])box(a+f*.62,y,ze+.05,.07,1.76,.05,iron);box(a,y+1.2,ze+.05,1.32,.068,.057,iron);box(a,y-.12,ze,1.52,.16,.5,trim)}
  box(s*12.95,.17,ze,6.8,2.8,.1,'c0784a');for(let j=0;j<8;j++)box(s*(9.72+j*.91),.11,ze+.06,.08,2.89,.08,iron);
  if(n<2)sign(s*12.95,3.65,ze+.025,6.9,.98,0,name,...colors[(n+2)%6]);
  for(let j=0;j<level;j++)for(let k=0;k<3;k++){const u=16.734*s,v=z+d*(k-1)/3,y=4.91+j*3.15;
   box(u,y,v,.11,1.86,1.17,pick(['f59857','624558','404256','463e49']));box(u+.06*s,y,v,.06,1.87,.075,iron);box(u+.06*s,y+1.15,v,.06,.075,1.18,iron);box(u,y-.11,v,.35,.15,1.42,trim)}
  box(s*16.73,3.78,z,.19,.26,d,trim);
  const text=['老友粉','烤鱼','炒田螺','酸嘢','粉饺','烧烤','卷筒粉','甜品','凉茶'][n%9];
  const H=text.length*1.09,zz=z+d*.31;for(let j of [4.33,4.15+H])box(s*(x-.86),j,zz,1.95,.11,.13,iron);
  box(s*(x-1.23),4.11,zz,1.27,H+.2,.23,'673a41');sign(s*(x-1.23),4.2+H/2,zz+.122,1.18,H,0,text,...colors[(n+1)%6]);
  if(n%2===0)for(let j=0;j<H;j+=.32)box(s*(x-1.81),4.3+j,zz+.14,.075,.075,.06,bulb)
 }
 for(let s of [-1,1]){let z=s<0?13.9:26;const spans=s<0?[8,6,5.9,6.6,6.3,5.9,6.8,6.5]:[7.3,6.6,8.2,6.4,7.8,7.4,7,6.6,6.9];spans.forEach((d,j)=>{shop(s,z-d/2,d,j+(s>0?2:0),[2,1,2,3,2,2,1,2,3][j],shops[s<0?0:1][j]);z-=d});bake()}
 for(let s of [-1,1]){for(let j=0;j<5;j++)tree(s*(8.6+j*1.63),28+random()*2,4.7+random()*2.25);for(let j=0;j<6;j++)tree(s*(6.1+j*1.72),-38,4.5+random()*4);for(let z of [-28,-14,1,15])tree(s*6.29,z,4+random()*1.4)}
 tree(-10.3,21.5,7.4);tree(-15,21.5,6.1);tree(-13.8,16.5,5.65);
 for(let j=0;j<3;j++){let x=-9.7-j*2.59;box(x,0,17.7,2.45,2.18,2.49,'9a4634');box(x,1.12,18.97,2.13,.84,.06,'ffc269');box(x,2.13,17.7,2.62,.19,2.83,'c95731');sign(x,2.51,18.99,2.31,.52,0,['炒螺','老友粉','粉饺'][j],...colors[j])}
 bake();
 // Sagging light strings span the street. Keep a clear passage for the low tracking shot.
 for(let z of [20,12,-5,-15,-25,-34]){
  const p=i=>[i*.45,5.15+.007*i*i,z+.014*i];for(let i=-16;i<16;i++){
   const [x,y,Z]=p(i);rod(p(i),p(i+1),.038,navy);
   if(i%2===0){rod([x,y,Z],[x,y-.14,Z],.03,iron);egg(x,y-.2,Z,.092,.122,.092,bulb,6);light(x,y-.2,Z+.082,.46,'ffb650',.57)}
   else if(z===20||z===-15)face([[x-.21,y,Z],[x+.21,y,Z],[x+.06,y-.54,Z]],pick(['fa6a41','efb543','60b79b','f7685c']))
  }
  for(let x of [-4.95,4.95])lantern(x,5.48,z,.39)
 }
 const vapor=[];
 function cart(s,z,i,food){
  const x=4.23*s,w=3.87,front=3.54*s,[bg,fg]=colors[(i+(s>0?3:0))%6],kind=i%4;
  const B=(u,y,v,W,H,D,c)=>box(x+s*u,y,z+v,W,H,D,c);
  B(0,.11,0,1.26,.82,w,iron);B(-.62,.19,0,.078,.69,w-.11,bg);B(0,.93,0,1.45,.1,w+.05,'eac28e');
  for(let j of [-1,1]){
   for(let a of [-.57,.73])B(a,.09,j*1.87,.061,2.51,.067,'d59860');
   for(let k=0;k<2;k++)B(-.68,.29+k*.48,j*.93,.044,.04,1.68,gold);
   B(.25,2.52,j*1.87,1.84,.067,.075,'e1a861')
  }
  for(let j=-1;j<=1;j++)B(-.68,.28,1.82*j,.048,.51,.04,gold);
  B(-.64,2.23,0,.17,.69,w,'522f38');sign(s*3.493,2.57,z,w-.08,.61,-s*PI/2,food,bg,fg);
  B(.18,2.28,1.86,1.66,.58,.08,bg);sign(s*4.41,2.57,z+1.904,1.58,.52,0,food.slice(-2),bg,fg);
  const shade=pick(['c93635','bb462f','9e3430','e05534','31726e']);
  for(let j=0;j<14;j++){
   const a=z-w/2+j*w/14,b=a+w/14,cl=j%2===0||i%3===0?shade:'ffd391';
   for(let [p,q] of [[-.83,.41],[1.69,.41]]){
    const h=p<0?2.91:2.61;
    face([[x+s*p,h,a],[x+s*q,3.27,a],[x+s*q,3.27,b],[x+s*p,h,b]],cl,p<0?1:.75);
    face([[x+s*p,h,a],[x+s*p,h-.16,a],[x+s*p,h-.16,b],[x+s*p,h,b]],cl,.8)
   }
  }
  for(let j of [-1.48,-.48,.48,1.48]){
   drum(front,2.015,z+j,.143,.06,.182,'7e5150');drum(front,2.006,z+j,.124,.124,.023,bulb,8);egg(front,1.983,z+j,.081,.065,.081,bulb,6)
   light(front-s*.108,1.98,z+j,.6,'ffb944',.61)
  }
  // Trays full of skewers, greens, clay pots and candied fruit.
  for(let j=0;j<4;j++){
   let v=(j-1.5)*.88,task=(j+kind)%4;
   B(-.02,1.04,v,1.11,.061,.84,'b7a189');B(-.02,1.103,v,1.02,.036,.78,task===0?'ed5423':'493942');
   if(task===0||task===1){
    for(let k=0;k<7;k++){let a=v+(k-3)*.104;B(-.05,1.152,a,1.19,.021,.022,cream);
     let foodColor=pick(['ea7031','da5127','ffad43','ed6531','bc3720']);for(let f=0;f<4;f++)B(-.34+f*.165,1.139,a,.142,.08+random()*.04,.09,f===2&&k%3===0?'8bb83f':foodColor)
    }
    if(task===0||food==='炭烤肉串'){vapor.push([x-s*.29,z+v]);light(x-s*.25,1.29,z+v,.56,'ff5812',.49)}
   }else if(task===2){
    for(let k of [-1,1]){let xx=x+s*k*.236;drum(xx,1.13,z+v,.173,.217,.21,'915038');drum(xx,1.34,z+v,.23,.17,.06,'e79344');drum(xx,1.397,z+v,.046,.04,.044,wood)}
   }else for(let k=0;k<12;k++){const xx=x+s*(k%4-1.5)*.222;egg(xx,1.238,z+v+(floor(k/4)-1)*.217,.116,.127,.112,pick(['ffbb39','f86628','aad051','ffed98']),5)}
  }
  if(i%2===0)for(let j=0;j<5;j++){
   let a=z+1.61+.063*j,b=x-.39*s,top=b+s*(j-2)*.115;rod([b,1.06,a],[top,1.85,a],.022,cream);
   for(let k=0;k<5;k++)egg(b+(top-b)*(.45+.13*k),1.42+k*.101,a,.056,.062,.057,'ee3423',6)
  }
  for(let j=0;j<4;j++){const X=x+s*.46,Z=z-.15+j*.115;drum(X,1.03,Z,.046,.047,.26,j%2?'a52c19':'ffc236');drum(X,1.29,Z,.043,.011,.08,'f8edc5',6)}
 }
 const foods=['铁板鱿鱼','炭火烧烤','烤生蚝','老友烤鱼','炭烤肉串','五叔炒螺','烤鸡翅','瓦煲饭','香辣烤鱼','烤玉米','铁板豆腐','炒粉虫','老友炒粉','酸辣田螺','香辣虾'];
 for(let s of [-1,1])for(let i=0;i<15;i++){cart(s,22-i*4,i,foods[(i+(s>0?6:0))%15]);if(i%3===2)bake()}
 // Small jointed figures. The vertex rotation pivots at hips and shoulders, in each figure's own coordinates.
 const walkInk=new T.ShaderMaterial({side:T.DoubleSide,uniforms:ink.uniforms,fragmentShader:ink.fragmentShader,
 vertexShader:`attribute vec3 ink;varying vec3 col,world;varying float dist;uniform float t;
 void main(){vec3 q=position;float phase=t*6.6+modelMatrix[3].x*7.;float side=sign(q.x);
 bool arm=abs(q.x)>.236&&q.y<1.295;
 if(arm||q.y<.718){float pivot=arm?1.245:.716;float angle=side*sin(phase)*(arm?-.36:.4);float a=cos(angle),b=sin(angle);q.yz=mat2(a,b,-b,a)*(q.yz-vec2(pivot,0.))+vec2(pivot,0.);}
 q.y+=.032*abs(sin(phase));vec4 p=modelMatrix*vec4(q,1.);world=p.xyz;col=ink;vec4 v=viewMatrix*p;dist=-v.z;gl_Position=projectionMatrix*v;}`});
 const actors=[],shirts=['e56c4a','ffc152','f2dfb8','429694','709db4','ed8b70','d84238','d1cdb9','716ba0','27637b','ebe6cb'],hairColors=['392632','291e2a','403039','4f3030'];
 function person(x,z,yaw,speed=0,chef=false){
  const shirt=chef?pick(['fff1cd','dd4534','fff1cd']):pick(shirts),pants=pick(['35405a','44344b','385671','7f5147']),hair=pick(hairColors),skinTone=pick(['ecac7b','ffcd9c','efad78']),style=floor(random()*5);
  const tall=chef?1.02:.81+random()*.24,shoe=pick(['362a37','493742','ddd3bd']);
  for(let s of [-1,1]){
   box(s*.109,.074,0,.159,.69,.193,pants);box(s*.109,.008,.045,.179,.112,.29,shoe);
   const a=[s*.236,1.23,0],b=[s*.313,.96,.032],c=[s*.308,.765,chef?.344:.106];rod(a,b,.155,shirt);rod(b,c,.116,skinTone);egg(...c,.067,.075,.072,skinTone,5)
  }
  const low=ring(0,.72,0,.238,.158,8),high=ring(0,1.222,0,.24,.158,8);skin(low,high,shirt);skin(high,ring(0,1.314,0,.123,.118,8),shirt,1.13);
  if(chef){box(0,.67,.155,.38,.52,.037,'38404c');box(0,.83,.178,.25,.11,.018,'805549')}
  else if(style===2){box(0,.83,-.176,.365,.407,.164,'774841');box(0,.87,-.27,.292,.19,.061,'b06443')}
  else if(style===1){box(.312,.433,.077,.143,.28,.268,'f8b047');rod([.312,.706,-.024],[.312,.78,.081],.032,'fcd28b');rod([.312,.706,.18],[.312,.78,.081],.032,'fcd28b')}
  drum(0,1.276,0,.105,.097,.124,skinTone);egg(0,1.527,0,.217,.239,.208,skinTone,8);
  egg(0,1.635,-.041,.232,.19,.208,hair,8);egg(0,1.507,-.113,.207,.191,.138,hair,7);
  if(!chef&&style===1)egg(0,1.746,-.155,.116,.118,.122,hair,7);
  if(!chef&&style===3)egg(0,1.43,-.154,.236,.281,.131,hair);
  if(chef||style===4){const cap=chef?'fff0ca':shirt;drum(0,1.69,0,.232,.209,.148,cap,10);box(0,1.68,.177,.298,.036,.28,cap)}
  for(let i of [-1,1])box(i*.078,1.493,.193,.029,.046,.027,'462d2b');
  const m=bake();m.scale.setScalar(tall);m.rotation.y=yaw;m.position.set(x,.018,z);if(speed)m.material=walkInk;
  face(ring(0,.016,0,.36,.232,9),'292331');const shadow=bake();shadow.position.set(x,0,z);actors.push({m,shadow,speed,x,z,yaw,phase:random()*tau,chef})
 }
 for(let s of [-1,1])for(let i=0;i<15;i++){
  let z=22-i*4;person(s*5.25,z+.27,-s*PI/2,0,true);person(s*(2.79+random()*.17),z-1.22+random()*.44,s*PI/2+.26);
  if(i%4!==0)person(s*2.85,z+.84+random()*.39,s*PI/2-.3)
 }
 for(let j=0;j<6;j++){const dir=[-1,-1,1,-1,1,1][j];for(let i=0;i<26;i++){
  if(random()<.245)continue;
  person((j-2.5)*.822+random()*.33-.165,-31.5+i*2.46+random()*1.51,(dir>0?0:PI)+random()*.39-.195,dir*(.67+.095*(j%3)))
 }}
 for(let x of [-12,-9,9,12])for(let i=0;i<3;i++)person(x+random()*1.6,31.3+random()*1.37,random()*tau);
 // Parked battery scooters outside the pedestrian zone.
 for(const s of [-1,1])for(let j=0;j<4;j++){
  const x=(6.2+j*1.96)*s,z=32.9+random()*.48,body=pick(['d84b32','58a49a','eed7ac','527995']);
  for(let q of [-1,1]){egg(x+q*.54,.25,z,.25,.25,.112,navy,10);egg(x+q*.54,.25,z,.14,.14,.13,'ab8d7e',8)}
  box(x,.3,z,1.17,.14,.32,body);box(x-.34,.4,z,.7,.31,.43,body);box(x-.33,.71,z,.62,.117,.4,navy);
  rod([x+.5,.29,z],[x+.3,1.04,z],.235,body);rod([x+.31,1.04,z-.37],[x+.31,1.04,z+.37],.078,iron);
  egg(x+.42,1.05,z,.099,.1,.13,'ffcc77');box(x-.71,.57,z,.11,.12,.22,'e53426')
 }
 bake();
 // A distant street-level silhouette echoes the lit crown and paired apartment towers in the archive photo.
 for(let i=-5;i<=5;i++){
  let x=i*10+3,h=i===-1?27:(i===1||i===2)?22:10+random()*7,w=7+random()*2.5;
  box(x,-15,-97,w,h+15,7,'252945');box(x,h,-97,w+.16,.16,7.17,'ffa44f');box(x,h,-97,w*.72,1.48,5,'43415d');box(x,h+1.48,-97,w*.75,.17,5.2,'ffc670');
  if(i===-1){drum(x,h+1.48,-97,2.4,2.4,.78,'ffaa50',14);drum(x,h+2.26,-97,2.42,1.32,1.25,'886455',14)}
  for(let k=-3;k<=3;k++){box(x+k*1.03,0,-93.44,.056,h,.08,'797aa1');for(let j=0;j<floor(h/1.4);j++){if(random()<.7)continue;box(x+k*1.03,j*1.4,-93.39,.48,.6,.08,pick(['cb9974','ffc579','7977a3']))}}
 }
 const skyline=bake();skyline.material=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:{alpha:{value:0}},vertexShader:ink.vertexShader,fragmentShader:`varying vec3 col;uniform float alpha;void main(){gl_FragColor=vec4(mix(col,vec3(.16,.19,.31),.28),alpha);}`});
 // Single batched additive pass for the light around the wire bulbs, red silk and grills.
 const lampPos=[],lampUV=[],lampTint=[],lampIndices=[];
 for(let [x,y,z,r,c,gain] of halos){
  const n=parseInt(c,16),j=lampPos.length/3;
  for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){lampPos.push(x,y,z);lampUV.push(a,b,r);lampTint.push((n>>16)*gain/255,((n>>8)&255)*gain/255,(n&255)*gain/255)}
  lampIndices.push(j,j+1,j+2,j,j+2,j+3)
 }
 const lamps=new T.BufferGeometry();for(let [key,arr] of [['position',lampPos],['corner',lampUV],['tint',lampTint]])lamps.setAttribute(key,new T.Float32BufferAttribute(arr,3));lamps.setIndex(lampIndices);
 scene.add(new T.Mesh(lamps,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec3 corner,tint;varying vec2 q;varying vec3 color;void main(){q=corner.xy;color=tint;vec4 p=modelViewMatrix*vec4(position,1.);p.xy+=q*corner.z;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec2 q;varying vec3 color;void main(){float r=dot(q,q);gl_FragColor=vec4(color,exp(-5.*r)*.56+exp(-35.*r)*.44);}`})));
 // Soft billboards simulate drifting hot vapour. Depth-tested against the cart, lamps and passers-by.
 const puff=document.createElement('canvas');puff.width=puff.height=96;const g=puff.getContext('2d');
 for(let i=0;i<13;i++){let x=24+random()*48,y=24+random()*48,r=12+random()*12;const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,'rgba(255,236,207,.68)');grad.addColorStop(1,'rgba(255,225,203,0)');g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)}
 const cloudMap=new T.CanvasTexture(puff),clouds=[];
 for(let [x,z] of vapor)for(let j=0;j<8;j++){let m=new T.Sprite(new T.SpriteMaterial({map:cloudMap,depthWrite:false,transparent:true}));scene.add(m);clouds.push({m,x,z,offset:j/8+random()*.06})}
 // Time, camera, point of interest, vertical field of view. Hermite interpolation preserves velocity at joins.
 const keys=[
  [0,-44,78,117,4.25,10,-1,48],[1.5,-35,68,107,3.2,9,1,47],[2.6,-15,37,84,0,6,10,46],
  [3.55,-3.4,12.6,62,0,4.4,20,47],[4.28,-.55,5.5,54,0,4.1,24,50],
  [4.87,.12,3.32,46,0,3.1,22,54],[5.84,.23,2.37,25,0,2.32,10,65],
  [6.68,.44,2.72,17.8,-.44,2.1,6,65],[7.25,.95,3.11,14.4,-2.03,1.84,7.6,62],
  [8.05,1.33,2.78,10.28,-3.91,1.66,6.26,57],[8.92,.82,2.58,7.16,-3.93,1.68,5.21,58],
  [9.7,.72,2.85,5.59,-3.82,1.64,3.18,60],[10.56,.79,4.51,4.45,-1.89,1.9,-2.98,62],
  [11.23,.69,9.8,8.53,0,1,-8.64,59],[12.04,4.4,25,30,0,1.8,-3.4,51],
  [13.32,23,58,88,-2,8,0,48],[14.24,36,73,110,-3.6,10,-1,48],[15,41,78,116,-4.25,10,-1,48]
 ];
 function pose(t){
  let i=0;while(i<keys.length-2&&keys[i+1][0]<t)i++;
  const a=keys[max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[min(i+2,keys.length-1)],dt=c[0]-b[0],u=(t-b[0])/dt;
  return b.map((v,j)=>v+(c[j]-v)*u*u*(3-2*u)+u*(1-u)*dt*((c[j]-a[j])*(1-u)/(c[0]-a[0])-(d[j]-b[j])*u/(d[0]-b[0])))
 }
 return function draw(t){
  const [,cx,cy,cz,tx,ty,tz,fov]=pose(t);
  skyline.visible=cy<12;skyline.material.uniforms.alpha.value=max(0,min(.92,(12-cy)/6));
  camera.position.set(cx,cy,cz);camera.lookAt(tx,ty,tz);camera.fov=fov;camera.updateProjectionMatrix();clock.value=t;far.value=hypot(cx-tx,cy-ty,cz-tz)+2;haze.value=.33+.53*max(0,1-cy/30);
  for(let {m,shadow,x,z,speed,yaw,phase,chef} of actors){
   if(speed){const X=x+.074*sin(1.54*t+phase),Z=z+speed*(t-7.5);m.position.set(X,.019,Z);shadow.position.set(X,0,Z)}
   else{m.rotation.y=yaw+.19*sin(t*1.93+phase);m.rotation.x=(chef?.11:.033)*sin(t*2.61+phase)}
  }
  for(let {m,x,z,offset} of clouds){
   const u=(t*.59+offset+abs(z)*.133)%1,r=.35+1.27*u;
   m.position.set(x-Math.sign(x)*u*(.92+.32*sin(t*2.9+z+u*5)),1.15+u*1.86,z+u*.29*cos(t*3+u*8+z));
   m.scale.set(r,1.39*r,1);m.material.opacity=.54*sin(u*PI);m.material.rotation=offset*4+t*.42
  }
  renderer.render(scene,camera)
 }
}

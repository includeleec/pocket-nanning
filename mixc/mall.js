// North is +Z, west is +X. Plan after OpenStreetMap contributors (ODbL),
// https://www.openstreetmap.org/way/974187256 and RTKL's second-floor plan
// https://biz.ifeng.com/c/7q7Z4JGutvh . End bays and setback distances shortened
// to keep the intersection and both retail wings on one tabletop.
function buildMall(canvas){
 const T=THREE,{cos,sin,abs,min,max,floor,PI,hypot}=Math,tau=PI*2,rad=PI/180;
 const rng=OM.random(505),pick=a=>a[floor(rng()*a.length)],mix=(a,b,k)=>a+(b-a)*k;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-100,100,180,-180,1,1800);
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(1080,1920,false);
 const sun=new T.OrthographicCamera(-175,175,175,-175,1,850);sun.position.set(195,261,110);sun.lookAt(-32,0,0);sun.updateMatrixWorld();
 const depth=new T.WebGLRenderTarget(3072,3072,{depthTexture:new T.DepthTexture(3072,3072)});
 const U={shadowMap0:{value:depth.depthTexture},sunView:{value:new T.Matrix4().multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)},viewBearing:{value:0},time:{value:0}};
 const paint=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,
  vertexShader:`attribute vec4 tone;attribute float gait;uniform mat4 sunView;uniform float time;varying vec4 c;varying vec3 p,s;
  void main(){vec3 q=position;if(gait!=0.){float phase=sin(6.4*time+modelMatrix[3].x*.1+modelMatrix[3].z*.2);q.z+=gait*phase;q.y+=abs(gait)*.22*abs(phase);}
  vec4 world=modelMatrix*vec4(q,1.);p=world.xyz;s=(sunView*world).xyz*.5+.5;c=tone;gl_Position=projectionMatrix*viewMatrix*world;}`,
  fragmentShader:`uniform sampler2D shadowMap0;uniform float viewBearing;varying vec4 c;varying vec3 p,s;
  void main(){if(p.x < -149. || p.x > 81.001 || p.z < -118.001 || p.z > 112.001)discard;
  float v=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)v+=step(texture2D(shadowMap0,s.xy+vec2(float(i),float(j))/3072.).r,s.z-.00035);
  vec3 col=c.rgb*mix(vec3(1.025,1.,.975),vec3(.65,.745,.815),v/9.);
  if(c.w>0.){
   float u=(p.x-p.z)*.71-viewBearing*18.;float h=floor(u/5.);float roof=6.+fract(sin(h*48.2)*928.)*17.;
   float gleam=mod(u-p.y*.45+4.,30.);
   col=mix(col,vec3(.84,.93,.91),c.w*(.08+.24*smoothstep(12.,39.,p.y)+.12*step(roof,p.y)));
   col+=c.w*vec3(.11,.114,.1)*(step(27.,gleam)+.7*step(24.,gleam)*step(gleam,24.65));
  }
  gl_FragColor=vec4(col,1.);}`});
 let xyz=[],tone=[],gait=[],stride=0;const rgb=new Map();
 function face(P,c,k=1,glaze=0){let color=rgb.get(c);if(!color){let v=parseInt(c,16);color=[(v>>16)/255,(v>>8&255)/255,(v&255)/255];rgb.set(c,color)}
  for(let i=1;i<P.length-1;i++)for(const p of [P[0],P[i],P[i+1]]){xyz.push(...p);tone.push(color[0]*k,color[1]*k,color[2]*k,glaze);gait.push(stride)}
 }
 function mesh(){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('tone',new T.Float32BufferAttribute(tone,4));g.setAttribute('gait',new T.Float32BufferAttribute(gait,1));xyz=[];tone=[];gait=[];let m=new T.Mesh(g,paint);scene.add(m);return m}
 const cream='fff3d4',white='fffaf0',black='253a40',bronze='9b4b2d',copper='c76d40',stone='dbbf91',brass='e5b455',teal='397684';
 function rod(a,b,w,c){const A=new T.Vector3(...a),B=new T.Vector3(...b),D=B.clone().sub(A).normalize(),e=new T.Vector3(0,abs(D.y)>.9?0:1,abs(D.y)>.9?1:0).cross(D).normalize().multiplyScalar(w*.62),f=D.clone().cross(e),r=[e,f,e.clone().negate(),f.clone().negate()];const at=(u,i)=>u.clone().add(r[i%4]).toArray();for(let i=0;i<4;i++)face([at(A,i),at(B,i),at(B,i+1),at(A,i+1)],c,i<2?.84:1)}
 function frame(X,Z,degrees){const a=degrees*rad,C=cos(a),S=sin(a),p=(x,y,z)=>[X+x*C+z*S,y,Z-x*S+z*C];
  const wall=(x,z,w,y,h,c,k=1,g=0)=>face([p(x-w/2,y,z),p(x+w/2,y,z),p(x+w/2,y+h,z),p(x-w/2,y+h,z)],c,k,g);
  const tile=(x,z,w,d,y,c,k=1)=>face([p(x-w/2,y,z-d/2),p(x+w/2,y,z-d/2),p(x+w/2,y,z+d/2),p(x-w/2,y,z+d/2)],c,k);
  function box(x,z,w,d,y,h,c){let t=y+h,L=x-w/2,R=x+w/2,B=z-d/2,F=z+d/2;tile(x,z,w,d,t,c);wall(x,F,w,y,h,c,.87+.11*S);wall(x,B,w,y,h,c,.65);for(const side of [L,R])face([p(side,y,B),p(side,y,F),p(side,t,F),p(side,t,B)],c,side===R?.95-.22*S:.69+.13*S)}
  function decal(x,z,w,y,h,texture){const mat=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(...p(x,y+h/2,z));m.rotation.y=a;scene.add(m);return m}
  return {p,tile,wall,box,decal};
 }
 const {tile,box,p}=frame(0,0,0),entry=frame(0,0,45);
 function patch(P,y,c,holes=[]){const V=pts=>pts.map(([x,z])=>new T.Vector2(x,z)),poly=V(P),rings=holes.map(V),all=poly.concat(...rings);for(const tri of T.ShapeUtils.triangulateShape(poly,rings))face(tri.map(i=>[all[i].x,y,all[i].y]),c)}
 function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');draw(ctx);const m=new T.CanvasTexture(c);m.anisotropy=4;return m}
 // The suspended metal entrance sign: stacked 'the mixc' and a separate line of Chinese characters.
 const logo=texture(1280,380,g=>{
  for(let pass=0;pass<2;pass++){g.save();g.translate(pass?0:10,pass?0:13);g.fillStyle=pass?'#fff7df':'#443831';g.font='bold 96px Arial';g.fillText('the',15,110);
   g.font='900 298px Arial';g.fillText('mi',0,300);g.font='900 365px Arial';g.fillText('x',310,319);g.font='900 191px Arial';g.fillText('c',484,350);
   g.font='bold 205px "PingFang SC",sans-serif';g.fillText('万象城',625,206);g.restore()}
 });
 function word(s){return texture(768,128,g=>{g.fillStyle='#fff6df';g.textAlign='center';g.font='bold 85px Georgia,serif';g.fillText(s,384,97,737)})}
 // Twin advertising screens carry a pair of original botanical prints inspired by hibiscus.
 function poster(invert){return texture(960,432,g=>{
  g.fillStyle=invert?'#378485':'#e76a4c';g.fillRect(0,0,960,432);
  g.fillStyle=invert?'#fad487':'#ffd586';g.beginPath();g.arc(549,139,166,0,tau);g.fill();
  for(let j=0;j<16;j++){g.save();g.translate(j*83-60,468);g.rotate(-1.1+rng()*1.8);g.fillStyle=pick(['#136964','#317869','#98b36a','#b3c376']);g.beginPath();g.ellipse(0,-122,43,165,0,0,tau);g.fill();g.fillStyle='#f4d683';g.fillRect(0,-272,2,275);g.restore()}
  for(let j=0;j<3;j++){g.save();g.translate([14,809,330][j],[117,310,242][j]);g.scale([.92,.79,1.18][j],[.92,.79,1.18][j]);
   for(let k=0;k<6;k++){g.rotate(tau/6);g.fillStyle=(invert?!j:j)?'#ffefcc':'#f05940';g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-167,-99,-69,-215,-2,-174);g.bezierCurveTo(118,-205,103,-60,0,0);g.fill();g.strokeStyle='#b53c38';g.lineWidth=3;g.stroke();for(let n=-2;n<=2;n++){g.beginPath();g.moveTo(0,0);g.lineTo(n*20,-117+abs(n)*17);g.stroke()}}
   g.fillStyle='#af302e';g.beginPath();g.arc(0,0,32,0,tau);g.fill();g.fillStyle='#ffba3e';g.fillRect(0,-7,97,10);for(let i=0;i<17;i++){g.beginPath();g.arc(55+rng()*54,-20+rng()*33,6,0,tau);g.fill()}g.restore()}
 })}
 const greens=['387957','488855','72a04a','7aa644','538c48','296f55','90ac45','4d8943'];
 function crown(x,z,y,r,c,H=r){let prev;const off=rng()*tau;
  for(let j=0;j<4;j++){let pts=[];for(let k=0;k<7;k++){let a=k*tau/7+off+.26*j,R=r*[.19,.96,.8,.19][j]*(.87+.26*rng());pts.push([x+sin(a)*R,y+H*([-.8,-.29,.42,.82][j]+rng()*.15),z+cos(a)*R])}
   if(prev)for(let k=0;k<7;k++)face([prev[k],prev[(k+1)%7],pts[(k+1)%7],pts[k]],c,.51+j*.185+.14*cos(k*tau/7+off-1));prev=pts}face(prev,c,1.13)
 }
 function tree(x,z,h,y=0){let c=pick(greens);rod([x,y,z],[x,y+h*.74,z],h*.054,'735e44');crown(x,z,y+h*.75,h*.36,c);for(let j=0;j<3;j++){let a=j*tau/3+z,X=x+h*.27*sin(a),Z=z+h*.27*cos(a),Y=y+h*(.53+rng()*.27);rod([x,y+h*.32,z],[X,Y,Z],h*.028,'775e43');crown(X,Z,Y,h*.26,c)}}
 function palm(x,z,h){rod([x,0,z],[x,h,z],.48,'947552');for(let j=0;j<14;j++){
  let a=j*2.4,R=2.1+j*.16;for(let k=0;k<6;k++){
   function at(i,b){let f=i/6,width=.56*b*sin(f*PI);return [x+R*f*sin(a)+width*cos(a),h+f*(5.8-j*.29)-4.1*f*f-abs(width)*.47,z+R*f*cos(a)-width*sin(a)]}
   for(let b of [-1,1])face([at(k,0),at(k+1,0),at(k+1,b),at(k,b)],greens[j%greens.length],1-.15*b)
  }
 }}
 function flowers(x,z,y,r){crown(x,z,y,r,pick(greens),r*.75);for(let i=0;i<5;i++)crown(x+r*(rng()-.5)*1.46,z+r*(rng()-.5)*1.46,y+r*.56,r*.27,pick(['ed6554','e99453','f77a81','f6b746']))}
 // The open lower shopping level is surrounded by the paved street-level terrace.
 const border=[[-149,-118],[-149,112],[81,112],[81,-118]];
 const uv=(x,z)=>{const [X,,Z]=entry.p(x,0,z);return [X,Z]};
 const pit=[[-24,19],[24,19],[21,27],[15,31],[8,33],[-8,33],[-15,31],[-21,27]].map(q=>uv(...q));
 box(-34,-3,230,230,-18,9,'b38a63');box(-34,-3,230,230,-9,1,'dbc09b');patch(border,0,'e2d4bb',[pit,[[-85,72],[-85,98],[-7,98],[-7,72]]]);patch(pit,-4.17,'e6c993');
 for(let i=0;i<4;i++){const a=border[i],b=border[(i+1)%4];face([[a[0],-8,a[1]],[b[0],-8,b[1]],[b[0],0,b[1]],[a[0],0,a[1]]],i===1?'b89971':'d8b27e')}
 for(let i=0;i<pit.length;i++){
  const [x,z]=pit[i],[X,Z]=pit[(i+1)%pit.length],w=hypot(x-X,z-Z),f=frame((x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x)/rad);
  f.wall(0,0,w,-4.2,4.2,'628b87');f.box(0,0,w,.32,-.68,.7,'bc9e72');f.box(0,0,w,.33,.08,.13,white);f.box(0,0,w,.09,1.12,.1,black);
  for(let j=0;j<Math.ceil(w/2);j++){let dx=-w/2+j*w/Math.ceil(w/2);f.box(dx,0,.11,.12,-4.2,5.36,black);f.box(dx+.74,0,1.32,.07,-3.79,2.45,pick(['f1b160','f4cb8c','3b696a','d3814c']))}
 }
 for(let j=0;j<10;j++)entry.tile(0,1+j*1.87,63,.04,.018,'b9a98e');
 for(let i=-15;i<=15;i++)entry.tile(i*2,9.36,.04,18.7,.019,'baa98f');
 for(let i=-141;i<-31;i+=3)tile(i,37,.06,32,.016,'bfae94');
 for(let i=-103;i<-31;i+=3)tile(30,i,18,.06,.018,'bfae94');
 for(let i=0;i<7;i++){tile(-86,23+i*4,110,.07,.019,'bfae94');tile(23+i*2.5,-69,.07,74,.019,'bfae94')}
 // The retail wings follow the concave courtyard and diagonal skylight axis of the L2 plan.
 const mass=[[-140,21],[-140,-14],[-120,-15],[-94,-22],[-78,-30],[-62,-41],[-52,-54],[-43,-75],[-36,-106],[21,-106],[21,-32],uv(16,-14),uv(-16,-14),[-32,21]];
 patch(mass,36,'d1c4af');
 for(let i=0;i<mass.length;i++){
  const [x,z]=mass[i],[X,Z]=mass[(i+1)%mass.length],w=hypot(X-x,Z-z),f=frame((x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x)/rad);
  f.wall(0,0,w,0,36,stone);f.box(0,0,w,.65,36,.96,cream);if(i<9){for(let j=0;j<5;j++)f.box(0,0,w,.92,2+j*6,3.6,teal)}
 }
 // Shopfront glazing, display niches, suspended screens and bands of horizontal stone.
 function panes(f,w,y,H,n,m,z){const dx=w/n,dy=H/m;
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){let x=-w/2+(i+.5)*dx,Y=y+j*dy;let c=pick(['347080','427884','50898d','5b8d90','386677','356571']);
   f.wall(x,z,dx,Y,dy,c,.9+.12*j/m,1);f.wall(x,z+.024,dx,Y,.15,'293d41');f.wall(x,z+.026,dx,Y+.15,.064,'a0b5ac');
   if(j===0)f.box(x-dx/2,z+.08,.13,.18,y,H,'373e3f');
  }
 }
 function boutique(f,x,w,y,h,sign,C){f.box(x,.56,w,1.08,y,h,C);
  for(let i=0;i<7;i++){let X=x+w*(i-3)/7;f.wall(X,1.13,w/7-.08,y+.4,h-3.42,pick(['875136','c9915c','684638','d69a60','a26b47']),1,.24);
   f.box(X,1.19,w*.099,.13,y+.75,h-4.18,pick(['493e35','d7b477','659190','f0c995']));f.box(X,1.29,w*.05,.14,y+1,.91,'f8d99e');
   f.box(X,1.35,w*.027,.16,y+2,.62,pick(['e26f45','484e4f','fff9dc']));f.box(X-w/14,1.32,.105,.45,y,h-2.3,brass)
  }
  f.decal(x,1.17,w*.67,y+h-2.45,2.05,word(sign));
 }
 const prints=['#387c70','#e86a47','#446671'].map((color,i)=>texture(288,558,g=>{
  g.fillStyle=color;g.fillRect(0,0,288,558);g.fillStyle='#ffdc92';g.beginPath();g.arc(80+54*i,148,82,0,tau);g.fill();
  for(let j=0;j<5;j++){g.save();g.translate(142,553);g.rotate((j-2)*.51);g.fillStyle=['#203e42','#6d9c65','#efe0a6','#e89c50','#1c6059'][j];g.beginPath();g.ellipse(0,-171+19*((i+j)%3),41,164,0,0,tau);g.fill();g.restore()}
  g.strokeStyle='#fff0c6';g.lineWidth=4;g.strokeRect(12,12,264,534)
 }));
 const wings=[{f:frame(-86,21,0),w:108,n:4},{f:frame(21,-69,90),w:74,n:3}];
 for(const {f,w,n} of wings){
  const dx=w/n;
  for(let i=0;i<n;i++){const x=(i+.5)*dx-w/2,c=pick(['edd9b1','dcb88d','ddbd93','e5c99e']);
   boutique(f,x,dx-.1,0,11.9,['COACH','PRADA','HUGO BOSS','BURBERRY'][i],pick(['463933','303934','72513c']));
   f.box(x,.7,dx,1.42,12,23,c);for(let k=0;k<=11;k++)f.wall(x,1.44,dx,12.4+k*2,.058,'a38a71');
   for(let k=0;k<10;k++)f.wall(x-dx/2+k*dx/10,1.45,.048,12,23,'af9576');
   if(i===1){f.box(x,1.54,dx-.4,.65,11.8,23.8,'976647');for(let j=0;j<20;j++)f.box(x,2.04,dx-.5,.51,12.3+j*1.14,.39,'ecd091');f.decal(x,2.36,dx*.86,23,6.8,logo)}
   if(i===0){f.box(x,.9,dx-1,2.5,11.9,26,bronze);panes(frame(...(f===wings[0].f?[x-86,23.2,0]:[23.2,-69-x,90])),dx-4,14,20,9,5,0);
    for(let j=0;j<6;j++)f.box(x,3,dx-4,.45,15+j*3.5,.15,cream)}
   if(i>1){for(let j=-1;j<=1;j++){
    let X=x+dx*.27*j;f.box(X,1.65,dx*.23,.5,17,12,'856653');
    f.decal(X,1.94,dx*.21,17.3,11.4,prints[j+1]);
   }}
  }
  f.box(0,1.05,w,3.4,11.62,.51,cream);f.box(0,.5,w+1,2,35,1.07,bronze);f.box(0,0,w+1,1.95,36,1.31,cream);
  for(let j=0;j<6;j++)f.box(0,.51,w,1.05,31.4+.43*j,.21,'fbdb93');
  for(let j=0;j<Math.floor(w/9);j++){const x=-w/2+5+9*j;f.box(x,-11,7,10,36,.8,'b0af9f');f.box(x,-11,6.5,9,36.8,.62,'b7d2c9');for(let k=-2;k<=2;k++)f.box(x+k*1.3,-11,.12,9,37.42,.12,white)}
 }
 for(let s of [-1,1]){
  entry.box(s*16,-7,.56,17,11.8,29.9,copper);
  entry.box(s*26.48,-12.1,21.08,9.08,0,36.6,'c1a27c');
  const q=frame(...uv(s*26.48,-7.56),45);
  boutique(q,0,20.3,0,11.8,s<0?'GUCCI':'DOLCE & GABBANA','292c29');
  q.box(0,.78,20.7,1.55,11.8,24,'cfb18b');
  for(let k=0;k<4;k++)q.box(0,1.63,20.76,.32,12.41+1.21*k,.46,cream);
  q.box(0,1.3,19.1,1.8,17.88,10.08,'574338');q.decal(0,2.27,18.68,18.26,9.36,poster(s>0));
  for(let k=0;k<4;k++)q.box(0,1.67,20.77,.32,28.79+1.12*k,.38,'a98a6b');
  q.box(0,1.15,20.94,3.23,32.87,.78,bronze);q.box(0,0,21,2,35.7,1.25,cream);
 }
 // A projecting copper frame joins the two wings over the northwest entrance.
 entry.box(0,-23.2,31.9,42,0,36.2,'b28d6b');
 entry.box(0,-27,32.72,57.2,12.1,1.18,bronze);entry.box(0,-27,33,57.5,13.28,.3,'e89958');
 for(let s of [-1,1]){entry.box(s*15.5,-20.5,1.38,44,12.1,29.9,bronze);entry.box(s*15.51,1.48,1.31,.14,12.34,29.41,copper);
  entry.box(s*15.93,-6.64,.4,11.4,0,12.1,'b3a489');entry.box(s*14.7,-1.58,1.06,1.02,0,12.1,'e5d6b8')}
 entry.box(0,-26.8,32.9,57.7,40.8,1.48,bronze);entry.box(0,-26.8,33.07,57.9,42.28,.32,copper);
 entry.tile(0,-26.9,30.69,55.8,42.62,'b65c39');for(let i=-7;i<=7;i++)entry.tile(i*2,-26,.056,55.2,42.65,'d58359');
 for(let i=0;i<6;i++)entry.box(0,-57.4-i*1.86,15,1.78,36,.68,'a7c2bc');
 // Stepped light wells and parapet details along both arms of the roof.
 for(const [x,z,w,d] of [[-95,-5,80,12],[-61,-19,32,11],[-9,-77,22,44]]){
  box(x,z,w,d,36,.56,'a19988');box(x,z,w-.8,d-.8,36.56,.74,'c3d4cb');
  for(let j=-w/2+1;j<w/2;j+=2.4)box(x+j,z,.105,d-.41,37.3,.14,'eae4ca');
  for(let k=-d/2+1;k<d/2;k+=3.8)box(x,z+k,w-.42,.13,37.3,.15,'f4e6c6')
 }
 for(let i=0;i<8;i++){
  const x=-112+i*10.6,z=-14-i*i*.42;
  box(x,z,7.9,3.63,36,.4,'c2b39e');box(x,z,7.32,3.12,36.4,.43,'e3d7c4');
  for(let j=-3;j<=3;j++)box(x+j,z,.5,2.41,36.83,.08,'91a7a1')
 }
 panes(entry,29.64,13.57,27.2,12,8,.14);panes(entry,30,0,12.1,14,4,-1.53);
 for(let j=0;j<5;j++){
  const y=14.21+j*5.67;entry.wall(0,.185,29.8,y,.32,'c3c8b0');
  for(let i=-5;i<=5;i++){entry.wall(i*2.47,.2,1.76,y+.58,.39,'abc3b2',1,.6);entry.wall(i*2.47,.21,.83,y+.62,.19,'ffd489')}
 }
 for(let i=-6;i<=6;i++)entry.box(i*2.47,.38,.085,.16,13.57,27.18,'9caaa5');
 // Escalator silhouettes just behind the curtain wall.
 for(let j=0;j<4;j++){
  const low=15+j*5.67,sgn=j%2?1:-1,L=-6.4*sgn,R=-L;
  const line=(y,w,c)=>rod(entry.p(L,low+y,.221),entry.p(R,low+5.67+y,.221),w,c);
  line(-.21,.36,'8fb1ad');line(.96,.096,'b3cebf');
  for(let k=0;k<23;k++)entry.wall(mix(L,R,k/23),.232,.582,low+5.67*k/23,.113,'83a7a7')
 }
 for(let j=0;j<=8;j++)entry.box(0,.39,29.6,.15,13.56+3.4*j,.12,'293e42');
 entry.box(0,-1.15,13.65,.85,0,4.74,'ead3ae');
 for(let i=-4;i<=4;i++){entry.wall(i*1.45,-.68,1.34,0,4.33,i%3===0?'344c52':'628482',1,.6);entry.wall(i*1.45,-.65,1.36,1.15,.185,'a54a34');entry.box(i*1.45+.49,-.6,.069,.12,1.07,.83,white)}
 entry.decal(0,-1.19,11.52,5.78,3.88,logo);
 for(let i=-7;i<=7;i++){entry.box(i*2,.02,1.96,3.28,11.96,.166,'9a472c');entry.box(i*2,1.24,.19,.19,11.91,.13,cream)}
 for(let j of [-1,1]){for(let i=0;i<5;i++){let X=j*(11+i*1.48);entry.box(X,5.47,1.48,2,0,.68,stone);flowers(...uv(X,5.47),1.03,.88)}
  for(let i=0;i<4;i++){let X=j*(16.4+i*3);entry.box(X,13.2,2.98,2.2,0,.67,'c6ad82');flowers(...uv(X,13.2),1,.97);if(i===1)palm(...uv(X,13.2),8.5)}
 }
 // Minzu Avenue dives under the intersection; its two slip roads stay in daylight.
 const asphalt='747b79',lane='fff5d3';
 const grade=x=>.04-6.25*max(0,min(1,(x+85)/78));
 function ramp(x,X,z,d,c,y=0){face([[x,grade(x)+y,z-d/2],[X,grade(X)+y,z-d/2],[X,grade(X)+y,z+d/2],[x,grade(x)+y,z+d/2]],c)}
 for(let [u,v] of [[-149,-85],[-85,-7],[-7,81]]){
  ramp(u,v,85,26,asphalt);
  for(let z of [72.6,84,86,97.4])ramp(u,v,z,.22,lane,.03);
  for(let z of [76.4,80.2,89.8,93.6])for(let x=u;x<v-3;x+=8)ramp(x,x+3.7,z,.21,lane,.04);
  ramp(u,v,85,1.41,'a9ad8b',.24)
 }
 for(let z of [72,98]){
  face([[-85,.14,z],[-7,-6.31,z],[-7,.18,z],[-85,.18,z]],'afa798');
  box(-46,z,78,.6,.01,.69,cream);
  for(let x=-80;x<-10;x+=2.4)box(x,z,.12,.14,.68,.74,'657472');
  box(-46,z,78,.11,1.42,.11,'748386')
 }
 box(-6.8,85,.4,26.7,-1.1,1.3,'a6977c');
 tile(52,-3,22,230,.053,asphalt);tile(-34,63.6,230,8.83,.064,asphalt);tile(-34,104.61,230,8.44,.064,asphalt);
 for(let z of [59.55,67.62,100.8,108.26]){
  tile(-56,z,186,.15,.083,lane);tile(74,z,14,.15,.083,lane)
 }
 for(let x=-148;x<80;x+=8)if(x<33||x>66){for(let z of [63.6,104.65])tile(x+2,z,4,.16,.09,lane)}
 for(let z=-114;z<93;z+=8)if(z<52||z>70)for(let x of [46.45,57.55])tile(x,z,.2,3.77,.089,lane);
 for(let z of [48,74.6,95])for(let k=0;k<16;k++)tile(42+1.33*k,z,.66,4.62,.097,lane);
 for(let x of [36,68])for(let k=0;k<7;k++)tile(x,59.97+1.19*k,4.34,.6,.112,lane);
 for(let x of [51.6,52.4])tile(x,-37,.17,161,.09,'f3c550');
 box(52,-41,1.52,154,.08,.43,'cfcab6');
 for(let z=-116;z<35;z+=2.3)crown(52,z,.92,1.24,pick(greens),.78);
 for(const [x,z,w,d] of [[-59,53,180,7],[-59,70,180,3],[13,84.6,39,27],[72,84.6,17,27],[72,-35,17,166],[-34,110.6,230,2.8],[-34,-111,230,13]]){
  box(x,z,w,d,.02,.35,'bbb39b');tile(x,z,w-.56,d-.38,.38,'87a950')
 }
 for(let j=0;j<26;j++){
  let x=-145+j*7;tree(x,52,6+rng()*4,.34);if(j<21)tree(x,70,5+rng()*4,.37);
  tree(x,110,7+rng()*4,.36);
  if(j%2===0)flowers(x,50.1,.94,1.28)
 }
 for(let j=0;j<23;j++){tree(71,-113+j*7,9+rng()*5,.32);if(j<19)tree(37,-111+j*7,6+rng()*3);tree(-143+j*7,-111,9+rng()*6,.34)}
 for(let j=0;j<170;j++){let x=rng()*154-144,z=rng()*106-106;if((x<-50&&z<-42&&-z-x>134)||(x<-90&&z<-31))tree(x,z,9+7*rng())}
 for(let i=0;i<3;i++)for(let j=0;j<6;j++)tree(-1+j*5.6,76+8.71*i,6+rng()*5,.3);
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)tree(68+j*7,76+8.71*i,8+rng()*4,.3);
 for(let i=0;i<8;i++)tree(-145,-91+i*14,8+rng()*6);
 // Avenue lights and the smaller pedestrian lamps alternate with palm planters.
 function lamp(x,z,h,dx,dz){
  box(x,z,.6,.6,.08,.62,'414c48');box(x,z,.18,.18,.7,h-.7,'526160');
  rod([x,h-.81,z],[x+dx,h,z+dz],.19,'6e827e');box(x+dx,z+dz,.56+abs(dx)*.27,.55+abs(dz)*.27,h-.29,.28,'505958');box(x+dx,z+dz,.43+abs(dx)*.24,.43+abs(dz)*.24,h-.41,.12,cream)
 }
 for(let i=0;i<10;i++){let x=27-i*18;lamp(x,57,9,0,3.6);lamp(x,99.5,10,0,-3.3);lamp(39,44-i*17,8.6,2.9,0)}
 for(let i=0;i<11;i++){
  const x=-28-i*11;box(x,34.4,6.63,3.5,0,.62,'cfb38b');tile(x,34.4,6,3.1,.64,'7b9748');
  for(let j=-2;j<=2;j++)flowers(x+j*1.21,34.4,1.13,.93);
  palm(x,34.4,8.6+rng()*2.61);
  if(i%2===0)lamp(x-4,33.9,4.25,0,.11)
 }
 for(let i=0;i<6;i++){let z=-27-14*i;box(29,z,3.6,7.4,0,.64,'d0b793');palm(29,z,8+rng()*2);for(let j=-2;j<=2;j++)flowers(29,z+j*1.26,1.11,.98)}
 for(let i=0;i<7;i++){const x=-22+i*6.71;tree(x,44.8,6+rng()*4);flowers(x,44.8,.82,1.07)}
 for(let j=0;j<12;j++){
  const [x,z]=uv(-21.5+j*3.91,36.3);box(x,z,2,2,0,.52,stone);flowers(x,z,.93,1.26)
 }
 // A pair of glazed transit shelters and small umbrellas close to the shops.
 for(let x of [-91,-77]){
  for(let i=-2;i<=2;i++){box(x+i*3,56.3,.19,.21,.1,3.6,black);box(x+i*3,56.42,2.87,.09,.49,2.55,'6fa6a3')}
  box(x,57.24,14,2.57,3.58,.22,'425e5e');box(x,57.24,13.7,2.27,3.81,.08,'87bebc');box(x,57.23,10,.61,.5,.17,cream)
 }
 function umbrella(x,z,c){
  box(x,z,1.14,1.14,.91,.12,'e2b17c');box(x,z,.09,.1,0,3.6,'835437');
  for(let i=0;i<12;i++){const P=j=>[x+2.11*cos(j*tau/12),2.8,z+2.11*sin(j*tau/12)];face([P(i),P(i+1),[x,3.68,z]],i%2?cream:c,.89+.11*sin(i));if(i%3===0)box(x+1.14*cos(i*tau/12),z+1.14*sin(i*tau/12),.61,.61,.4,.2,c)}
 }
 for(let j=0;j<5;j++)umbrella(-52-j*6,41,'e05f36');for(let j=0;j<3;j++)umbrella(33,-65-j*6,'288073');
 mesh();
 // Bake only the fixed architecture and plants into the daylight shadow map.
 const labels=scene.children.filter(o=>o.material!==paint);for(const o of labels)o.visible=false;
 scene.overrideMaterial=new T.MeshDepthMaterial({side:T.DoubleSide});renderer.setRenderTarget(depth);renderer.render(scene,sun);renderer.setRenderTarget(null);scene.overrideMaterial.dispose();scene.overrideMaterial=null;
 for(const o of labels)o.visible=true;
 const people=[],cars=[];
 function person(x,z,angle,pace,phase){
  const shirt=pick(['e95c42','e6a133','196659','196f90','ffedc8','e9867d','eff1e5','39526b']),pants=pick(['414952','5e646c','f8e5c5','395e7e']),hair=pick(['3b3633','4a3022','231e1f']),skin='e8ab7c';
  const height=.79+.22*rng();const bag=rng()<.4;
  box(0,0,.53,.36,.78,.69,shirt);box(0,0,.31,.32,1.43,.17,skin);box(0,.015,.42,.43,1.56,.39,skin);
  box(0,-.039,.47,.47,1.84,.2,hair);box(0,-.172,.46,.21,1.62,.28,hair);if(rng()<.28){box(0,-.065,.62,.63,2,.089,shirt);box(0,0,.41,.45,2.02,.135,shirt)}
  for(let s of [-1,1]){
   stride=s*.09;box(s*.136,0,.2,.24,.43,.42,pants);stride=s*.212;box(s*.136,0,.184,.22,.12,.37,pants);
   box(s*.136,.048,.21,.34,0,.147,white);stride=-s*.071;box(s*.318,0,.142,.27,1.13,.31,shirt);
   stride=-s*.14;box(s*.322,.04,.136,.21,.76,.397,skin);
   if(s===1&&bag){box(.382,.068,.086,.071,.63,.21,bronze);box(.382,.068,.267,.47,.28,.39,pick([copper,cream,teal,'dc4640']))}
  }
  stride=0;let m=mesh();m.scale.setScalar(height);m.rotation.y=angle;
  face([[-.35,0,.11],[.21,0,.18],[-1.11,0,-.6],[-1.69,0,-.64]],'b6ab99');let shadow=mesh();people.push({m,shadow,x,z,dx:pace*sin(angle),dz:pace*cos(angle),phase})
 }
 for(let i=0;i<23;i++){const s=i%2?1:-1;let [x,z]=uv((rng()-.5)*27-s*6,i<15?7.35+rng()*4.24:15+rng()*2.9);person(x,z,PI/4+s*PI/2,.68+rng()*.46,i)}
 for(let i=0;i<10;i++){const s=i%2?1:-1;let [x,z]=uv((i-4.5)*1.22,s>0?.45+rng()*2.45:16.45-rng()*2);person(x,z,s>0?PI/4:PI*1.25,.72+rng()*.16,1.6*i)}
 for(let i=0;i<51;i++){let s=i%2?1:-1;person(-118+90*rng(),26+rng()*5.71,s*PI/2,.88+rng()*.38,i)}
 for(let i=0;i<27;i++)person(24.46+rng()*2.54,-86+rng()*59,i%2?0:PI,.91+rng()*.4,i);
 for(let i=0;i<27;i++)person(-116+rng()*75,45.1+rng()*3,i%2?PI/2:-PI/2,1+rng()*.35,i);
 // Local vehicle axes run longitudinally along +X.
 function vehicle(z,dir,speed,start,side,bus){
  let body=bus?'40ac98':pick(['f7f2e0','ce4e35','f3ac37','27847b','f8f7e9','486571','fff6dd','608799']),L=bus?11.7:4.79,W=bus?2.7:2.12;
  tile(-.3,-.22,L+.56,W+.33,.027,'555c5a');
  box(0,0,L,W,.4,bus?1.09:.57,body);box(0,0,L-.14,W-.06,.19,.24,'434947');
  if(bus){box(0,0,L-.07,W,1.43,1.55,'2c434d');box(0,0,L,W,2.98,.29,white);box(-1.32,0,5.6,1.86,3.25,.35,'c2d1c5');
   for(let i=0;i<8;i++)for(let s of [-1,1])box(-5.05+i*1.42,s*W/2,1.26,.06,1.54,1.26,pick(['41737c','54939c','5b8c90']));
   for(let s of [-1,1])box(0,s*W/2,L,.081,.79,.17,'f4ca62')
  }else{
   const outline=[[-1.91,.95],[-1.24,1.65],[.61,1.65],[1.58,.95]];
   for(let s of [-1,1]){face(outline.map(([x,y])=>[x,y,s*(y>1?.84:1)]),'355562',1,.4);rod([-.39,.95,s],[-.39,1.65,s*.84],.098,body)}
   for(let j of [0,2]){let [x,y]=outline[j],[X,Y]=outline[j+1];face([[x,y,-(y>1?.84:1)],[X,Y,-(Y>1?.84:1)],[X,Y,Y>1?.84:1],[x,y,y>1?.84:1]],'47757f',1,.54)}
   box(-.31,0,1.92,1.71,1.64,.085,body)
  }
  for(let s of [-1,1]){
   box(L/2,s*W*.32,.09,.49,.61,.22,cream);box(-L/2,s*W*.34,.098,.38,.62,.21,'df4334');
   for(let sign of [-1,1]){let x=sign*L*.315;const wheel=(r,c,d)=>{const a=[];for(let i=0;i<10;i++)a.push([x+r*cos(i*tau/10),.38+r*sin(i*tau/10),s*(W/2+d)]);face(a,c)};wheel(.37,'26333b',.05);wheel(.187,'bfc6c1',.062)}
  }
  const m=mesh();m.rotation.y=(side?-PI/2:0)+(dir<0?PI:0);cars.push({m,z,dir,speed,start,side})
 }
 for(let j=0;j<6;j++)for(let i=0;i<7;i++)vehicle([74.5,78.23,81.94,88,91.77,95.64][j],j<3?-1:1,11.4+j%3*1.7,i*35.7+rng()*12,false,false);
 for(let j=0;j<4;j++)for(let i=0;i<6;i++)vehicle([61.48,65.59,102.66,106.41][j],j<2?-1:1,7.6+j%2*1.64,i*41.6+16+rng()*11,false,j===0&&i%3===1);
 for(let j=0;j<4;j++)for(let i=0;i<6;i++)vehicle([43.77,49.25,54.77,60.2][j],j<2?1:-1,6.1+(j%2)*1.14,i*49+rng()*10,true,false);
 return (t,width,yaw,pitch,x,y,z)=>{
  const a=yaw*rad,b=pitch*rad;U.viewBearing.value=a;U.time.value=t;
  for(let {m,shadow,x,z,dx,dz,phase} of people){let X=x+dx*t,Z=z+dz*t;m.position.set(X,.04+.038*abs(sin(phase+6.4*t)),Z);shadow.position.set(X,.032,Z)}
  for(let {m,z,dir,speed,start,side} of cars){
   if(side){
    // Vehicles travelling north queue at the lights; the opposite stream departs southward.
    const q=dir>0?42-start+(t-15)*speed:42-start-t*speed;
    m.visible=q>-123;m.position.set(z,.12,q)
   }else{
    const q=(start+t*speed*dir+250)%250-159,below=z>72&&z<98;
    m.visible=!below||q<2;m.position.set(q,below?grade(q)+.075:.114,z);m.rotation.z=below&&q>-85&&q<-7?-.08*dir:0
   }
  }
  camera.position.set(x+700*sin(a)*cos(b),y+700*sin(b),z+700*cos(a)*cos(b));camera.lookAt(x,y,z);camera.left=-width/2;camera.right=width/2;camera.top=width*8/9;camera.bottom=-camera.top;camera.updateProjectionMatrix();renderer.render(scene,camera)
 };
}

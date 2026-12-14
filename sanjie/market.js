// Map © OpenStreetMap contributors (ODbL), https://www.openstreetmap.org/copyright
// From pocket-city-nanning/work/scene.json, origin 22.81695,108.31592. Align to way 908428564.
// x = .958*(east-42.72)+.2868*(north-.11)+8, z = .2868*(east-42.72)-.958*(north-.11).
// Local plan is simplified around the temple. Silver Lion Lane z=53, western lane x=-14,
// Golden Lion Lane z=-8. Shop lots, roof heights, produce and morning crowds are illustrative.
// Temple and grey stucco reference: https://www.meipian.cn/5pxdsiwi
// Arcades, tile ends, shop types: https://jxpub.nntv.cn/a/202509/05/AP68ba38f95e0e4095577f37f0.html
function market(canvas){
 const T=THREE, {sin,cos,PI,abs,min,max,floor}=Math, tau=PI*2,rad=PI/180,rand=OM.random(563),pick=a=>a[floor(rand()*a.length)];
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(1080,1920,false);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,9/16,.2,800);
 const sun=new T.OrthographicCamera(-84,84,84,-84,1,355);sun.position.set(115,147,67);sun.lookAt(0,0,13);sun.updateMatrixWorld();
 const depth=new T.WebGLRenderTarget(3072,3072,{depthTexture:new T.DepthTexture(3072,3072)});
 const U={shadowMapTex:{value:depth.depthTexture},shadowMatrix:{value:new T.Matrix4().multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)},morning:{value:0}};
 const ink=new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:`attribute vec4 paint;varying vec4 tint;varying vec3 P,S;uniform mat4 shadowMatrix;
 void main(){vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;tint=paint;S=(shadowMatrix*p).xyz*.5+.5;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 P,S;varying vec4 tint;uniform float morning;uniform sampler2D shadowMapTex;
 float grain(vec2 p){vec3 a=fract(p.xyx*vec3(.103,.107,.097));a+=dot(a,a.yzx+31.32);return fract((a.x+a.y)*a.z);}
 void main(){vec3 c=tint.rgb;float s=0.;
 vec3 N=normalize(cross(dFdx(P),dFdy(P)));float incidence=abs(dot(N,normalize(vec3(115.,147.,54.))));
 float bias=.00013+.000235/max(.12,incidence);
 for(int i=0;i<2;i++)for(int j=0;j<2;j++)s+=step(texture2D(shadowMapTex,S.xy+(vec2(float(i),float(j))-.5)/3072.).r,S.z-bias);
 if(tint.w==1.||tint.w==2.){
 bool ground=tint.w==1.;vec2 uv=ground?P.xz*vec2(.69,1.49):vec2((P.x+P.z)*2.1,P.y*5.7);
 vec2 edge=max(fwidth(uv),vec2(.00001));uv.x+=mod(floor(uv.y),2.)*.5;vec2 l=abs(fract(uv)-.5);
 float joint=max(smoothstep(.465-edge.x*.4,.49+edge.x*.5,l.x),smoothstep(.455-edge.y*.4,.49+edge.y*.5,l.y));
 c*=1.+(1.-smoothstep(.42,1.4,max(edge.x,edge.y)))*((grain(floor(uv))-.5)*.15+joint*(ground?-.108:.12));}
 if(tint.w==3.){float h=P.x*3.9;float stripe=cos(6.28318*h);float seam=smoothstep(.82,.97,fract(P.z*2.9));c*=1.+(stripe*.13-.088*seam)*(1.-smoothstep(.21,.63,fwidth(h)));}
 float shade=s*.25;c*=mix(vec3(1.),vec3(.679,.749,.838),shade);
 c=mix(c*vec3(1.12,.93,.80)+vec3(.048,.024,.026),c*vec3(1.035,1.015,1.),morning);
 if(tint.w==4.)c+=vec3(.18,.065,.01)*(1.-morning*.68);
 gl_FragColor=vec4(c,1.);}`});
 let xyz=[],paint=[];const rgb=new Map();
 function face(points,color,k=1,surface=0){let c=rgb.get(color);if(!c){let v=parseInt(color,16);c=[(v>>16)/255,((v>>8)&255)/255,(v&255)/255];rgb.set(color,c)}
  for(let i=1;i<points.length-1;i++)for(let p of [points[0],points[i],points[i+1]]){xyz.push(...p);paint.push(k*c[0],k*c[1],k*c[2],surface)}}
 function batch(x=0,y=0,z=0,yaw=0){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('paint',new T.Float32BufferAttribute(paint,4));xyz=[];paint=[];
  let m=new T.Mesh(g,ink);m.position.set(x,y,z);m.rotation.y=yaw;scene.add(m);return m}
 function slab(x,z,w,d,y,c,s=0){let l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2;face([[l,y,b],[r,y,b],[r,y,f],[l,y,f]],c,1,s)}
 function box(x,z,w,d,y,h,c,s=0){let l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2,t=y+h;slab(x,z,w,d,t,c);let p=[[l,y,f],[r,y,f],[r,y,b],[l,y,b]];
  for(let i=0;i<4;i++){let a=p[i],b=p[(i+1)%4];face([a,b,[b[0],t,b[2]],[a[0],t,a[2]]],c,[.92,1,.78,.79][i],s)}}
 function beam(a,b,w,c){let A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A).normalize(),p=new T.Vector3(0,abs(d.y)>.96?0:1,abs(d.y)>.96?1:0).cross(d).normalize().multiplyScalar(w*.5),q=d.clone().cross(p),r=[p,q,p.clone().negate(),q.clone().negate()];
  const at=(v,i)=>v.clone().add(r[i%4]).toArray();for(let i=0;i<4;i++)face([at(A,i),at(B,i),at(B,i+1),at(A,i+1)],c,i<2?1:.76)}
 function lathe(x,y,z,r,h,profile,c,n=8,s=0){let prev;for(let [a,b,k=1] of profile){let row=[];for(let j=0;j<n;j++){let u=tau*j/n;row.push([x+r*a*sin(u),y+b*h,z+r*a*cos(u)])}
   if(prev)for(let j=0;j<n;j++){let next=(j+1)%n;face([prev[j],prev[next],row[next],row[j]],c,k*(.87+.14*cos((j+.5)*tau/n-.8)),s)}prev=row}face(prev,c,1,s)}
 const ball=(x,y,z,r,h,c,n=7)=>lathe(x,y,z,r,h,[[.18,-1],[.83,-.53,.83],[1,.13],[.73,.68,1.07],[.21,1,1.12]],c,n);
 const cyl=(x,y,z,r,h,c,n=10)=>lathe(x,y,z,r,h,[[1,0],[1,1]],c,n);
 const roofInk='39484e',tile='526268',jade='367c73',bronze='d49b4f',gold='f2c878',red='d53222',wood='7a3a28',mahogany='532f26',dark='333237',grey='868e8a',sand='eadac0',ivory='fff0cf';
 // Locally typeset signboards have their own planes, including the vertical tablet above the gate.
 const signs=[];
 function label(text,x,y,z,w,h,bg,fg,vertical=false){const sheet=document.createElement('canvas');sheet.width=vertical?160:640;sheet.height=vertical?540:160;
  const map=new T.CanvasTexture(sheet);map.anisotropy=4;const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));plane.position.set(x,y,z);scene.add(plane);
  signs.push(()=>{let a=sheet.getContext('2d'),W=sheet.width,H=sheet.height;a.fillStyle='#'+bg;a.fillRect(0,0,W,H);a.strokeStyle='#'+fg;a.lineWidth=4;a.strokeRect(6,6,W-12,H-12);a.lineWidth=1.5;a.strokeRect(12,12,W-24,H-24);
   a.font=(vertical&&text.length>3?'88':'125')+'px Kai,serif';a.textAlign='center';a.textBaseline='middle';a.fillStyle='#'+fg;
   for(let i=0;i<text.length;i++){let f=(i+.5)/text.length;a.fillText(text[i],vertical?80:46+548*f,vertical?27+486*f:81,130)}map.needsUpdate=true})}
 function lantern(x,y,z,r){const h=1.16*r;lathe(x,y,z,r,h,[[.48,-.92],[.86,-.62,.82],[1,0],[.86,.62,1.08],[.48,.92,.98]],red,12,4);
  for(let s of [-1,1]){cyl(x,y+s*.94*h-.05,z,r*.49,.1,bronze);cyl(x,y+s*.78*h-.016,z,.69*r,.032,gold)}
  cyl(x,y-1.17*h,z,.03,.22*h,gold,5);lathe(x,y-1.7*h,z,.114*r,.6*h,[[1.5,0],[.78,1]],'b92116',6)}
 function roof(x,z,w,d,y,rise,ornate=false,c=tile){const a=w/2,b=d/2,steps=ornate?9:3;
  for(let s of [-1,1]){const pt=(dx,t)=>[x+dx,y+rise*(1-t)*(.98-.39*t),z+s*b*t];
   for(let j=0;j<steps;j++){let u=j/steps,v=(j+1)/steps;face([pt(-a,u),pt(a,u),pt(a,v),pt(-a,v)],c,(s<0?.82:1)*(.94+.09*v),3);
    for(let k of [-1,1]){let A=pt(k*a,u),B=pt(k*a,v);face([A,B,[B[0],y-.12,B[2]],[A[0],y-.12,A[2]]],grey,1,2);beam(A,B,ornate?.31:.18,ornate?'c6c1a9':roofInk)}}
   box(x,z+s*b,w+.15,.21,y-.27,.29,roofInk);box(x,z+s*(b+.09),w+.13,.09,y-.22,.075,ornate?jade:'748387');
   if(ornate){const n=Math.round(w/.26);for(let j=0;j<n;j++){let u=x-a+(j+.5)*w/n;box(u,z+s*(b+.125),.17,.14,y-.13,.14,'758484');if(s===1)box(u,z+b+.202,.11,.024,y-.18,.1,'aeb7aa')}
    for(let q of [-1,1]){const X=x+q*a;for(let j=0;j<6;j++)beam([X,y+rise*.98+.04+j*.11,z+s*j*.27],[X,y+rise*.98+.15+j*.11,z+s*(j+1)*.27],.22,'d9d6c2')}}}
  const top=y+rise*.98;box(x,z,w+.18,.4,top-.08,.3,roofInk);
  if(ornate){box(x,z,w-.25,.43,top+.16,.72,'c1bda5');box(x,z,w-.12,.52,top+.88,.14,'ece2c9');
   for(let q of [-1,1]){for(let j=0;j<4;j++){let X=x+q*(a-.36-j*.4);box(X,z,.41,.65,top+.15,1.04-.17*j,'e1dcca');ball(X,top+1.22-.17*j,z,.215,.23,'a9b7ad')}
    for(let i=0;i<4;i++){let X=x+q*(a-.85)*(i+.5)/4;box(X,z+.22,(a-.85)/4-.13,.09,top+.23,.56,'749b90');
     for(let j=-2;j<=2;j++){let X2=X+j*.31;ball(X2,top+.51+.078*cos(j*2),z+.28,.185,.15,j===0?gold:'ddd4b5',5)}}}
   for(let j=0;j<14;j++)ball(x+(j-6.5)*.22,top+.75+.43*sin(PI*j/13),z,.18,.18,j%2?'73968a':'eee3c9',6);
   ball(x,top+1.42,z,.29,.34,bronze)}}
 // The section is 110 m square, with stone setts and darker inlaid borders following the alleys.
 box(0,13,110,110,-10.6,8.8,'b79773');box(0,13,110,110,-1.8,1.36,'d9b88a');box(0,13,110,110,-.44,.39,'928d7b');slab(0,13,110,110,0,'d2c7b5',1);
 for(let z of [45.2,46,54,55,-9.3,-6.9,21,23])slab(z<25?-34:0,z,z<25?42:110,.38,.009,'a19e90',1);
 for(let x of [-15.5,-13.2,30.5,32.4])slab(x,6,.4,95,.012,'a2a296',1);
 slab(0,54,4.4,27,.025,'a9b5ad',1);for(let s of [-1,1])slab(s*2.37,54,.22,27,.03,'828e87',1);
 batch();
 function hall(z,w,d,h,title){let f=z+d/2;box(0,z,w,d,.02,.79,'bdb7a7');
  for(let j=0;j<5;j++)box(0,f+1.7-.32*j,w-1,.36,.02,.16*(j+1),'d0c5af');
  for(let side of [-1,1]){let x=side*(w/2-1.27);beam([x,.1,f+1.94],[x,.9,f+.03],.75,'a8a492');
   box(side*(w/4+1),z-.7,w/2-2,d-1.6,.8,h-.79,'717a79',2);box(side*(w/2-.14),z,.28,d,.76,h-.7,'848e8d',2);
   for(let dx of [w*.17,w*.476]){let X=dx*side;box(X,f-.35,.75,.75,.8,.26,'807d73');box(X,f-.35,.56,.56,1.06,.34,'d7cbb3');box(X,f-.35,.4,.4,1.4,h-1.4,'e3d7bb');
    for(let j=0;j<3;j++)box(X,f-.35,.63+j*.38,.66+j*.13,h-1.34+j*.24,.23,j===1?'aca08e':'d5c9ab');
    box(X,f-.12,.29,.09,1.72,h-3.32,'a99c86');for(let j=0;j<10;j++)box(X,f-.067,.13,.03,1.95+j*.296,.13,'655c4c')}
   for(let x of [0,side*w*.32]){if(!x&&side===1)continue;const Z=f-1.46,width=x?2.3:3.48;
    for(let q of [-1,1])box(x+q*width/2,Z,.36,.48,.81,3.87,sand);box(x,Z,width+.4,.48,4.6,.4,sand);
    if(x){box(x,Z,width-.33,.15,.82,3.8,'742d20');box(x,Z+.08,.05,.05,.82,3.79,mahogany);for(let q of [-1,1]){
     ball(x+q*.24,2.33,Z+.13,.09,.11,bronze);for(let j=0;j<4;j++)for(let k=0;k<3;k++)ball(x+q*(.17+k*.3),1.2+.99*j,Z+.1,.039,.043,bronze,6)}}
    else{box(0,Z-.14,4,.43,4.85,h-4.84,'767e78',2);
     for(let q of [-1,1]){
      box(q*1.81,z, .32,d-3.5,.85,3.87,wood);
      box(q*1.5,z-2,.34,.35,.83,4.68,mahogany);
      for(let j=0;j<4;j++)box(q*1.57,z-2.9+1.56*j,.21,.26,.88,3.84,bronze);
      if(title==='城隍庙')label(q>0?'是是非非地':'明明白白天',q*2.37,2.72,Z+.19,.54,3.08,'c7beac','4d5348',true)}
     for(let j=0;j<5;j++)box(0,z-3.9+1.76*j,4,.22,4.39,.38,wood);
     for(let j=-6;j<=6;j++)box(j*.23,z-3.88,.11,.19,3.9,.55,mahogany);
     box(0,z-3.88,3.2,.2,3.86,.12,bronze);slab(0,z,3.4,d-.05,.826,'ab997c',1)}}
   for(let j=0;j<5;j++){let X=side*(4+j*1.1);box(X,f-.45,.24,1.5,h-.54,.36,wood);box(X,f-.41,.62,.37,h-.83,.3,mahogany)}
   lantern(side*w*.245,h-1.86,f+.06,.51);box(side*w*.245,f+.06,.06,.06,h-1.35,1.1,mahogany)}
  box(0,f-.36,w,.49,h-.88,.56,mahogany);box(0,f-.088,w,.07,h-.77,.08,bronze);
  box(0,f-.04,1.65,.32,h-2.75,2.55,mahogany);box(0,f+.09,1.95,.25,h-.49,.31,bronze);
  label(title,0,h-1.515,f+.137,1.23,2.43,'234648','ffdf91',true);
  for(let s of [-1,1]){box(.698*s,f+.135,.125,.12,h-2.79,2.33,'b79657');ball(.71*s,h-2.82,f+.147,.128,.17,bronze);for(let j=0;j<5;j++)ball(s*(.7+j*.13),h-.46+.075*sin(.93*j),f+.18,.156,.14,gold);
    for(let d of [w*.17,w*.476])for(let q of [-1,1]){const X=d*s;beam([X,h-1.82,f-.26],[X+.85*q,h-.98,f-.26],.17,'b6a580');box(X+q*.45,f-.31,.25,.16,h-1.37,.32,'9e8a64')}}
  roof(0,z,w+.9,d+1.6,h,3.19,true,'536569');}
 hall(33,18.8,12,7.8,'城隍庙');hall(2.8,19.4,14,9.1,'城隍殿');hall(-31,18.7,14,8,'寝殿');
 for(let s of [-1,1]){for(let [a,b] of [[-24,-4],[10,27]]){const Z=(a+b)/2;box(s*11,Z,3.1,b-a,.05,4.25,'828783',2);box(s*10.9,Z,4.9,b-a,4.18,.31,roofInk);box(s*10.9,Z,2.7,b-a,4.5,.58,tile);box(s*10.9,Z,.4,b-a,5.08,.27,grey);
   for(let z=a;z<b;z+=2.7)box(s*8.76,z,.24,.24,0,4.19,wood)}
  box(s*11,33,3.2,11,0,5.33,grey,2);roof(s*11,33,3.4,11.7,5.27,2);
  for(let z of [17,-16]){box(s*4.5,z,1.1,1.1,0,.5,'aca797');cyl(s*4.5,.5,z,.32,1.56,'665647');lathe(s*4.5,2,z,.85,.72,[[1,0],[.26,1]],jade)}}
 batch();
 // Shuttered shops, with recessed porticoes, arched fanlights and projecting cornices.
 const shutters=[];
 function shop(x,z,w,d,n,style,front=1){let y=4.35+(n-1)*3.26,f=z+d/2*front,Z=f-front*1.54;const wall=pick(['d9cba9','dfd4b7','bfc6b4','e3c7a5','a2a9a2','d2d0b8']);
  const trim=style===1?'ebdbb8':'c6bfae',frame=pick([wood,mahogany,'355e5b','3e5149']);
  box(x,z-front*.97,w-.1,d-1.94,0,4.33,'898f87',2);box(x,z,w-.04,d,4.32,y-4.32,style===1?wall:'9da59d',style===1?0:2);
  box(x,z,w-.02,d+.3,0,.17,'beb39c');box(x,f,w+.01,.55,4.15,.32,trim);
  for(let s of [-1,1]){let X=x+s*(w/2-.28);box(X,f,.44,.59,.16,y-.17,trim);box(X,f,.64,.72,.16,.56,grey);box(X,f,.63,.7,3.71,.42,trim);box(X,f,.66,.77,y-.45,.63,trim)}
  for(let j=1;j<n;j++){let h=4.35+(j-1)*3.26;box(x,f,w,.36,h+.22,.18,trim);
   for(let k=-1;k<=1;k++){let X=x+k*w*.28,ww=w*.22;box(X,f,ww+.15,.21,h+.72,2.15,trim);box(X,f+.127*front,ww,.21,h+.84,1.95,frame);
    for(let s of [-1,1]){box(X+s*ww*.222,f+.247*front,ww*.39,.065,h+.97,1.58,'526c69');box(X+s*ww*.222,f+.29*front,.047,.07,h+.97,1.58,frame)}
    for(let yy of [1.41,2.1])box(X,f+.31*front,ww,.08,h+yy,.085,frame);box(X,f+.23*front,ww+.25,.43,h+.68,.13,trim);
    if(!k&&style===1){for(let i=0;i<14;i++){const p=(i,r)=>[X+r*cos(i*PI/14),h+2.55+r*.78*sin(i*PI/14),f+.35*front];let r=ww/2;
      face([p(i,0),p(i,r),p(i+1,r)],frame);face([p(i,r),p(i,r+.135),p(i+1,r+.135),p(i+1,r)],ivory)}}}
   if(style===1||j===1){box(x,f+.45*front,w-.6,1,h+.52,.16,trim);box(x,f+.89*front,w-.7,.11,h+1.44,.1,frame);
    for(let i=-9;i<=9;i++)box(x+i*(w-.8)/18,f+.89*front,.067,.08,h+.6,.81,frame)}}
  box(x,f,w+.1,.57,y,.19,trim);roof(x,z,w-.05,d+.62,y+.15,1.98,false,pick(['596769','455961','637170','465958']));
  if(style===1){box(x,f,w,.4,y+.12,.48,trim);box(x,f,w*.61,.44,y+.58,.45,trim);box(x,f,w*.39,.45,y+1,.28,trim);box(x,f,w*.36,.51,y+.68,.34,wall)}
  box(x,Z,w*.81,.19,.17,3.52,'3c302a');box(x,Z+.13*front,w*.7,.1,.87,1.74,'c38045');for(let i=-3;i<=3;i++)box(x+i*w*.11,Z+.22*front,.08,.14,.17,3.52,mahogany);
  for(let j=0;j<3;j++)box(x,Z+.29*front,w*.76,.23,.89+.53*j,.08,wood);
  box(x,f+.16*front,w*.64,.28,3.21,.95,frame);
  for(let s of [-1,1]){let X=x+s*(w/2-1.1);lantern(X,2.96,f+.41*front,.415);box(X,f+.41*front,.055,.055,3.37,.84,mahogany)}
 }
 for(let [x,name] of [[-48,'茶馆'],[-39,'芝麻糊'],[-30,'酸嘢'],[-21,'老友粉'],[15.9,'茶馆'],[24,'米粉'],[38.5,'糖水'],[48,'糕点']]){
  const z=x>0?32:36,w=x>0&&x<30?7:8.8,d=12;shop(x,z,w,d,x===-30||x===24?3:2,x===-21||x===-30||x===38.5?1:0);
  label(name,x,3.685,z+6.31,w*.6,.88,x===-21?'80351f':'314644','ffe095');
  if(x===-21||x===-30)for(let k=-3;k<=3;k++)for(let j=0;j<3;j++)cyl(x+k*.82,.98+j*.53,z+4.84,.14,.24,pick([ivory,bronze,'b54229','639e70']),6);
  batch();
  if(x===-21||x===-30)for(let s of [-1,1]){let half=w*.19;box(s*half,0,half*2,.14,.19,3.14,wood);
   for(let i=0;i<8;i++)box(s*half*(i+.5)/4,.09,.026,.05,.22,3.1,'a7663d');for(let j of [.34,1.5,3.11])box(s*half,.11,half*2,.08,j,.13,mahogany);
   ball(s*.19,1.41,.18,.08,.093,gold);shutters.push({m:batch(),x,z:z+5,s,at:x===-21?4.45:2.95})}
 }
 for(let x of [-49,-40,-31,-22,-13,-5,5,14,23,32,41,50]){shop(x,62,abs(x)===5?7.3:8.4,10,2,x%2?1:0,-1);batch()}
 for(let x of [-48,-37,-26,-15,-4,7,18,29,40,50])for(let z of [-39]){if(abs(x)<14)continue;shop(x,z+3.5,x===50?8.6:10,11,2,0);batch()}
 function terrace(x,z,w,d,h){box(x,z,w,d,.02,h,'9ca49b',2);box(x,z,w+.06,d+.07,h-.2,.19,sand);
  for(let side of [-1,1])for(let j=1;j+1<h;j+=3.4)for(let dx=-w/2+1.4;dx<w/2-.7;dx+=2.2){box(x+dx,z+side*d*.5,1.31,.2,j,1.65,'40575a');box(x+dx,z+side*(d*.5+.11),.08,.1,j,1.65,wood);box(x+dx,z+side*(d*.5+.16),1.51,.33,j-.11,.16,sand)}
  roof(x,z,w+.1,d+.36,h,1.7,false,pick(['4c595f','5a6a72','55676b','657476']));}
 for(let x of [-49,-39,-29,-20])for(let z of [-23,-14,-.5,9,17.5,26]){terrace(x,z,8.2,z===-.5?9:7.4,pick([4.2,6.7,7.5,8.2]));if(z===17.5)batch()}
 for(let x of [21,30,39,48])for(let z of [-23,-14,-3,7,17,24.5]){if((x===21&&z>-9)||(x===30&&z>7))continue;terrace(x,z,8,z===24.5?5.6:8.2,pick([4.7,7.5,9.7]));if(z===7)batch()}
 batch();
 // Banyan foliage and planters, interspersed with paper flowers.
 function tree(x,z,h){const w=h*.32;beam([x,.07,z],[x-.23,h*.72,z+.1],h*.09,'67503a');const c=pick(['528741','609746','39794f','437a3e','81a741']);
  for(let i=0;i<6;i++){const a=i*tau/6+.2,r=w*.8;let X=x+sin(a)*r,Z=z+cos(a)*r,Y=h*(.64+.18*rand());beam([x,h*.35,z],[X,Y,Z],.22,'705237');ball(X,Y,Z,w*(.61+rand()*.24),w*.74,c)}
  ball(x,h*.88,z,w,w*.75,c);for(let i=0;i<13;i++){let a=i*2.4;ball(x+sin(a)*w*1.2,h*(.59+.32*rand()),z+cos(a)*w*1.16,w*.38,w*.34,pick([c,'80a949','648f3e']))}}
 function planter(x,z,r){lathe(x,.02,z,r,r*1.5,[[.68,0],[1,.87],[1.08,.91],[1.08,1]],'a56943');for(let j=0;j<9;j++)ball(x+.83*r*cos(j*2.4),1.9*r+rand()*r,z+.83*r*sin(j*2.4),r*.63,r*.74,pick(['52874b','6c9d47','507750','87a443']));
  for(let j=0;j<8;j++)ball(x+r*cos(j*2.4),r*(2.6+rand()*.65),z+r*sin(j*2.4),r*.32,r*.27,pick(['e75454','f37d68','f7a17c']),5)}
 for(let x of [-53,-43,-34,-26,-17,-9,8,20,29,36,46,53])for(let z of [-29,-8,20,55]){if(z===55&&abs(x)<26||abs(x)<13&&z!==20)continue;tree(x===-26&&z===55?-30.5:x,z,5.3+rand()*5.1)}
 for(let [x,z,h] of [[-13,39,8.5],[10.8,40.2,7.9],[-34,43,7],[31,42,10],[-52,49,8],[31,31,10],[16,4,8],[16,-8,11],[14,-15,7],[-15,-36,8],[-15,9,7]])tree(x,z,h);
 for(let x of [-32,-27,-25,-17,-12,-9.4,-7.5,7.5,9.4,12,17,24,31])planter(x,42.7,.45);
 for(let s of [-1,1])for(let j=0;j<3;j++)planter(s*(7.55+j*.74),41,.36);
 // Tiled window boxes, louvres and balcony flowers on the two focal tenements.
 for(let x of [-30,-21])for(let s of [-1,1]){
  const X=x+s*2.44;
  box(X,42.54,1.75,.56,4.98,.39,'8f5132');box(X,42.56,1.82,.62,5.3,.09,'b7774b');
  for(let j=-4;j<=4;j++){
   const x0=X+j*.183;ball(x0,5.46+.061*cos(j*2),42.55,.18,.22,j%2?'528442':'638b3b',6);
   for(let k=0;k<2;k++)ball(x0+k*.09,5.64+.096*cos(j*2.7+k),42.62,.081,.098,k?'ec674e':'f6ab7e',5)}
  for(let k of [-1,1]){box(X+k*.95,42.18,.09,.21,5.16,1.91,'976242');box(x+s*3.62,42.02,.18,.17,5.18,2.16,'e3ccac')}
  for(let j=0;j<6;j++)box(x+s*(.4+.44*j),42.25,.21,.12,7.9,.19,'f2d7ad');
  box(x+s*3.94,42.04,.26,.31,4.52,2.86,'f2d7ad');box(x+s*3.98,42.05,.62,.46,7.29,.26,'dcb88e');
 }
 for(let x of [-42,-31,-19,-3,19,30,42])for(let j=0;j<3;j++)tree(x+2*j-2,-40.1,6.8+1.4*sin(x+j));
 batch();
 // Catenaries along the lane. Lanterns sit below the lowest point of each cord.
 for(let x of [-49,-39,-29,-14,13,23,35,46]){let last;
  const end=x===-14?48.7:57;
  for(let j=0;j<=24;j++){let u=j/24,p=[x+.32*sin(PI*u),7.6-1.86*sin(PI*u),38+(end-38)*u];if(last)beam(last,p,.045,mahogany);if(j%2===1){lantern(p[0],p[1]-.55,p[2],x===-14?.31:.395);box(p[0],p[2],.025,.025,p[1]-.21,.21,wood)}last=p}
  if(x===-14){box(x,38,.145,.145,.02,7.62,wood);beam([x,7.6,end],[-14,6.24,56.8],.046,wood);}}
 for(let x of [-41,-31,-21,-11,-1,9,19,29,39]){let last;for(let j=0;j<=12;j++){let p=[x+j*10/12,6.9-1.1*sin(PI*j/12),56.8];if(last)beam(last,p,.04,wood);if(j%2)lantern(p[0],p[1]-.4,p[2],.36);last=p}box(x,56.8,.11,.11,.02,6.9,wood)}box(49,56.8,.11,.11,.02,6.9,wood);
 batch();
 // Woven baskets, market stalls and bamboo steamers on the bright side of the street.
 function produce(x,y,z,r,c){lathe(x,y,z,r,r*.54,[[.76,0],[1,.95],[1.05,1]],'c69352',12);cyl(x,y+.52*r,z,r*1.05,.055,'82522b',12);
  for(let i=0;i<15;i++){let a=i*2.4,d=.76*r*Math.sqrt(i/15);ball(x+d*cos(a),y+r*(.94-.34*i/15),z+d*sin(a),r*.225,r*.23,c,5)}}
 function stall(x,z,c,canopy=true){let w=3.85;box(x,z,w,1.55,.12,.76,'915839');box(x,z,w+.13,1.72,.88,.14,'deb576');
  for(let i=0;i<16;i++)box(x+(i-7.5)*.23,z+.81,.18,.1,.25,.56,'c18c51');
  for(let s of [-1,1]){for(let q of [-1,1])box(x+s*1.82,z+q*.7,.092,.092,.03,canopy?2.71:.91,'85542e');
   if(canopy)for(let j=0;j<12;j++){let left=x-w*.56+j*w*1.12/12,right=left+w*1.12/12,col=j%3===1?ivory:c;
    face([[left,3.4,z],[right,3.4,z],[right,2.74,z+1.23*s],[left,2.74,z+1.23*s]],col,s===1?1:.84);
    face([[left,2.74,z+1.23*s],[right,2.74,z+1.23*s],[right,2.54,z+1.23*s],[(left+right)*.5,2.46,z+1.23*s],[left,2.54,z+1.23*s]],col,.9)}}
  for(let j=-1;j<=1;j++)produce(x+j*1.17,1.02,z+.17,.55,pick(['ef852d','d53b2c','9cc24a','f3ce61','de5f38']));}
 for(let [x,z,c] of [[-46,46,'bb4231'],[-36,46,'e9ad58'],[-28.4,45,'3f9384'],[-10.5,45,'deb36a'],[10.4,45,'cb4a39'],[17.4,45,'549587'],[25,45,'d69e50'],[39,45,'c75739'],[46,45,'3e9181']])stall(x,z,c);
 stall(-16.3,44.3,wood,false);
 box(-23.12,44,3.1,1.3,.07,.9,'9a5931');box(-23.12,44,3.36,1.43,.96,.14,'d2a064');
 for(let j=0;j<8;j++)box(-24.48+j*.39,44.68,.34,.054,.19,.66,'b57c46');
 for(let j=0;j<4;j++){cyl(-22.54,1.1+j*.182,44.19,.5,.16,'d8a15c',18);cyl(-22.54,1.26+j*.182,44.19,.515,.024,'996134',18)}
 for(let i=0;i<7;i++)ball(-22.54+.31*cos(i*2.4),1.845,44.19+.31*sin(i*2.4),.135,.107,ivory);
 for(let j=0;j<3;j++)for(let k=0;k<4;k++)lathe(-24.22+j*.4,1.1+k*.083,44.3,.18,.13,[[.53,0],[1,1]],ivory);
 for(let x of [-19.6,-20.55,-18.68])produce(x,.02,43.54,.43,pick(['86b842','f3b338','d53925']));
 for(let x of [-38,-32,-6,5,22,36]){const z=53.6;box(x,z,.088,.088,.03,2.9,wood);for(let j=0;j<16;j++){let p=i=>[x+1.86*sin(i*tau/16),2.56,z+1.86*cos(i*tau/16)];face([[x,3.44,z],p(j),p(j+1)],j%2?'edaa52':'f5c970');beam(p(j),[x,3.45,z],.045,bronze)}
  cyl(x,.68,z,.8,.1,'b27843');for(let s of [-1,1])box(x+1.06*s,z,.48,.48,0,.5,wood)}
 batch();
 scene.overrideMaterial=new T.MeshDepthMaterial({side:T.DoubleSide});renderer.setRenderTarget(depth);renderer.render(scene,sun);renderer.setRenderTarget(null);scene.overrideMaterial.dispose();scene.overrideMaterial=null;
 // Small articulated figures. Each gait shares a clock with its basket and opposite arm.
 const people=[];
 function person(x,z,vx,vz,yaw,hat=false,bag=false){
  const phase=rand()*tau,shirt=pick(['d75a37','287f72','465679','f7d59c','f5af38','f5765c','5a9570','b34138','efc7ad']),pants=pick(['30404c','535966','67463b']),skin='e9b38a';
  const tall=.94+rand()*.18;
  lathe(0,.68,0,.27,.67,[[.93,0],[.86,.68],[1,.86],[.56,1]],shirt);
  ball(0,1.52,0,.201,.237,skin);ball(0,1.645,-.042,.221,.184,'3b302c');
  for(let s of [-1,1])ball(s*.072,1.54,.185,.017,.021,'4b3025',5);
  if(hat){lathe(0,1.68,0,.45,.32,[[1,0],[.12,1]],'eaba6d',12);cyl(0,1.67,0,.455,.03,'bc873f',12)}
  else if(rand()<.4)ball(0,1.76,-.13,.116,.127,'372f29');
  if(bag){beam([-.2,1.31,.09],[.22,.84,.17],.061,wood);box(.21,.14,.26,.22,.7,.23,'ae6d37')}
  const torso=batch(),limbs=[];
  for(let s of [-1,1]){
   cyl(0,-.641,0,.089,.67,pants,6);box(0,.052,.176,.269,-.719,.12,'483d3a');let leg=batch();
   cyl(0,-.357,0,.085,.38,shirt,6);beam([0,-.35,0],[0,-.56,.06],.142,skin);ball(0,-.569,.065,.071,.09,skin,5);
   if(bag&&s===-1){lathe(0,-.968,.09,.216,.27,[[.72,0],[1,1]],'ce9352');for(let q of [-1,1])beam([q*.18,-.72,.09],[0,-.56,.06],.03,wood)}
   limbs.push({leg,arm:batch(),s})}
  const disk=[];for(let i=0;i<12;i++){let a=i*tau/12;disk.push([.42*sin(a)-.39+.5*cos(a),0,.26*cos(a)-.19])}face(disk,'968d7c');const shadow=batch();
  people.push({x,z,vx,vz,phase,torso,limbs,shadow,yaw,tall});
 }
 for(let i=0;i<36;i++){
  let lane=i%4,s=lane%2?-1:1;
  person(-37+floor(i/4)*9.05+rand()*3,46.9+lane*1.29,s*(.77+rand()*.28),0,s*PI/2,i%7===2,i%3===1)}
 for(let [x,z] of [[-45,45],[-34.7,45],[-28,44],[-23,43],[-15.9,43.36],[-10,44],[10,44],[18,44],[25,44],[39,44],[46,44]])person(x,z,0,0,.22,true);
 for(let x of [-52,-43,-34,-28,-8,7,16,23,32,39,48])person(x,46.29,0,0,PI+.3,false,true);
 for(let i=0;i<16;i++){let s=i%2?1:-1;person(s<0?-14.88:31.6,-23+i*3.19,0,.78,0,i%3===1)}
 for(const [x,z,vx,vz,a,hat,bag] of [[-5,42.3,0,0,.95,0,1],[-4.2,42.8,0,0,-2.4,1,0],[4.8,43.1,0,0,2.83,0,1],[4.05,43.5,0,0,2.76,0,0],[1.3,41.3,-.14,.52,-.27,1,1],[-2.1,41.8,-.19,.45,-.4,0,0],[3.15,42.3,.32,.37,.71,0,1]])person(x,z,vx,vz,a,hat,bag);
 const steam=document.createElement('canvas');steam.width=steam.height=96;
 const ctx=steam.getContext('2d'),fog=ctx.createRadialGradient(48,48,0,48,48,48);
 fog.addColorStop(0,'#fffbdf');fog.addColorStop(.48,'rgba(255,253,238,.49)');fog.addColorStop(1,'rgba(255,253,238,0)');
 ctx.fillStyle=fog;ctx.fillRect(0,0,96,96);const vapor=new T.CanvasTexture(steam),wisps=[];
 for(let j=0;j<18;j++){let m=new T.Sprite(new T.SpriteMaterial({map:vapor,transparent:true,depthWrite:false}));scene.add(m);wisps.push(m)}
 function draw(t,morning,width,yaw,tilt,x,y,z,distance){
  U.morning.value=morning;
  for(const o of shutters)o.m.position.set(o.x+o.s*2.81*smooth(o.at,o.at+1.85,t),.02,o.z);
  for(let p of people){
   const {vx,vz,tall,phase,yaw}=p,X=p.x+vx*t,Z=p.z+vz*t,walk=min(1,Math.hypot(vx,vz)*1.2),a=phase+t*(walk*3.9+1.54),swing=.51*walk*sin(a);
   const Y=.059+tall*.044*abs(sin(a))*walk;
   p.torso.position.set(X,Y,Z);p.torso.scale.setScalar(tall);p.torso.rotation.y=yaw+.055*sin(a);
   p.shadow.position.set(X,.044,Z);
   for(const {leg,arm,s} of p.limbs){
    leg.position.set(X+s*.113*cos(yaw)*tall,Y+.72*tall,Z-s*.113*sin(yaw)*tall);
    arm.position.set(X+s*.258*cos(yaw)*tall,Y+1.227*tall,Z-s*.258*sin(yaw)*tall);
    leg.rotation.set(s*swing,yaw,0,'YXZ');arm.rotation.set(-s*swing*.78-.18-.12*cos(a),yaw,s*.105,'YXZ');
    leg.scale.setScalar(tall);arm.scale.setScalar(tall)}
  }
  for(let i=0;i<wisps.length;i++){const m=wisps[i],u=(t*.53+i/18)%1;
   m.position.set(-22.54+.2*sin(i*1.34)+u*(.37*sin(3*t+u*8+i*.16)+.28),1.84+u*2.58,44.22+.15*cos(i*1.8));
   m.scale.set(.33+u*1.03,.42+u*1.38,1);m.material.opacity=.29*sin(PI*u)**.71}
  const a=yaw*rad,b=tilt*rad;
  cam.fov=2*Math.atan(width*8/(9*distance))/rad;cam.near=max(.12,distance-100);
  cam.position.set(x+distance*sin(a)*cos(b),y+distance*sin(b),z+distance*cos(a)*cos(b));cam.lookAt(x,y,z);cam.updateProjectionMatrix();renderer.render(scene,cam)
 }
 draw.letter=()=>signs.forEach(paint=>paint());draw.letter();return draw;
}

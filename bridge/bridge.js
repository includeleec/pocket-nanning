// Metres. +x east, +z toward Liangqing along the bridge chord. The model uses
// OPAC's elevation, transverse section and approach spans (opacengineers.com/features/Nanning)
// and the finished rib angles and radius in Wei et al., bridgeweb.com/Taking-flight/1640.
// Banks follow OSM ways 77972028 and 1530494331, local axes rotated 7.6 degrees.
// Map data © OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright
function buildBridge(canvas,sky){
 const T=THREE,{sin,cos,tan,atan,PI,hypot,abs,pow,sqrt,min,max,floor,cosh,sinh}=Math;
 const rng=OM.random(902716),pick=a=>a[floor(rng()*a.length)],tau=2*PI,deg=PI/180,signs=[-1,1];
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(1080,1920,false);
 const world=new T.Scene(), model=new T.Group();world.add(model);
 const cam=new T.PerspectiveCamera(35,9/16,.6,8500), sun=new T.OrthographicCamera(-330,330,330,-330,1,1700);
 sun.position.set(-708,448,-233);sun.lookAt(0,0,0);sun.updateMatrixWorld();
 const depth=new T.WebGLRenderTarget(2048,2048,{depthTexture:new T.DepthTexture(2048,2048)}),mirror=new T.WebGLRenderTarget(540,960);
 const U={time:{value:0},dusk:{value:0},wide:{value:0},flip:{value:1},sunX:{value:0},boat:{value:new T.Vector2()},lightView:{value:new T.Matrix4().multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)},shadowMap:{value:depth.depthTexture},mirror:{value:mirror.texture}};
 const ink=new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:`
 attribute vec3 paint;varying vec3 color,shade,pos;uniform mat4 lightView;uniform float flip;
 void main(){vec4 w=modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*w;w.y*=flip;pos=w.xyz;color=paint;shade=(lightView*w).xyz*.5+.5;}`,
 fragmentShader:`varying vec3 color,shade,pos;uniform sampler2D shadowMap;uniform float dusk,wide,flip;
 void main(){if(flip<0.&&pos.y<0.)discard;
 float occlusion=0.;if(all(lessThan(abs(shade.xy-.5),vec2(.499)))){
 for(int i=0;i<2;i++)for(int j=0;j<2;j++)occlusion+=step(texture2D(shadowMap,shade.xy+(vec2(float(i),float(j))-.5)/2048.).r,shade.z-.00031)*.25;}
 vec3 c=color*mix(vec3(1.05,1.,.91),vec3(1.13,.824,.72),dusk);
 c*=mix(vec3(1.),vec3(.63,.71,.82),occlusion);c+=vec3(.04,.01,.04)*dusk;
 c+=smoothstep(.71,.95,color.g)*vec3(.04,.115,.096)*dusk;
 float haze=wide*smoothstep(400.,1110.,length(pos.xz));
 c=mix(c,mix(vec3(.95,.908,.765),vec3(.87,.658,.531),dusk),haze*.82);
 gl_FragColor=vec4(c,1.);}`});
 let xyz=[],pigment=[];const colors=new Map();
 function face(points,col,k=1){let c=colors.get(col);if(!c){const n=parseInt(col,16);c=[(n>>16)/255,((n>>8)&255)/255,(n&255)/255];colors.set(col,c)}
  for(let j=1;j<points.length-1;j++)for(const p of [points[0],points[j],points[j+1]]){xyz.push(...p);pigment.push(c[0]*k,c[1]*k,c[2]*k)}
 }
 function mesh(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('paint',new T.Float32BufferAttribute(pigment,3));xyz=[];pigment=[];const m=new T.Mesh(g,ink);model.add(m);return m}
 function skin(a,b,col,shades){for(let j=0;j<a.length;j++){let n=(j+1)%a.length;face([a[j],b[j],b[n],a[n]],col,shades[j])}}
 function rect(x,y,z,w,d){return [[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]]}
 const sides=[.92,.71,.79,.96];
 function block(x,y,z,w,h,d,col){let a=rect(x,y,z,w,d),b=rect(x,y+h,z,w,d);skin(a,b,col,sides);face(b,col);face(a,col,.57)}
 function beam(a,b,r,col){const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A).normalize();
  const p=new T.Vector3(0,abs(dir.y)>.96?0:1,abs(dir.y)>.96?1:0).cross(dir).normalize().multiplyScalar(r/2),q=dir.clone().cross(p);
  const seq=[p,q,p.clone().negate(),q.clone().negate()];skin(seq.map(v=>v.clone().add(A).toArray()),seq.map(v=>v.clone().add(B).toArray()),col,[1,.84,.70,.90]);
 }
 const mix=(a,b,t)=>a+(b-a)*t,blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
 const white='fff8ed',rail='eee8da',steel='738589',asphalt='666575',ivory='f4f3ec';
 const half=296, cx=z=>sqrt(1500**2-z*z)-sqrt(1500**2-150**2),cy=z=>25.3-z*z/18000;
 function road(z,x,y=0){return [cx(z)+x,cy(z)+y,z]}
 // Independent, outward-leaning catenaries. The concrete haunch curves into each footing.
 for(const s of signs){
  const angle=(s===1?69.72:66.54)*deg,base=s*13.5,high=s===1?76.6:78.6;
  const archX=y=>base+s*y/tan(angle),amp=(high-24)/(cosh(1.16)-1);
  const elevation=z=>high-amp*(cosh(1.16*z/141)-1);
  function rib(z){
   const y=elevation(z),slope=-amp*sinh(z*1.16/141)*1.16/141/sin(angle),l=hypot(1,slope);
   const w=3.7,h=2.8+2.2*pow(z/141,2),corner=.59;
   const point=(a,b)=>[archX(y)+a*sin(angle)+s*b*cos(angle)/l,y-s*a*cos(angle)+b*sin(angle)/l,z-slope*b/l];
   return [[-w+corner,h],[w-corner,h],[w,h-corner],[w,-h+corner],[w-corner,-h],[-w+corner,-h],[-w,-h+corner],[-w,h-corner]].map(([a,b])=>point(a,b));
  }
  const shade=[1.04,.94,.88,.69,.56,.70,.99,1.08];
  let prev=rib(-141);
  for(let j=1;j<=168;j++){
   const z=141*(j/84-1),next=rib(z);skin(prev,next,ivory,shade);
   for(const k of [0,1]){
    const lift=(a,h)=>[a[0],a[1]+h,a[2]];
    beam(lift(prev[k],.65),lift(next[k],.65),.13,steel);
    beam(prev[k],next[k],.17,'a0afb1');if(j%2===0)beam(next[k],lift(next[k],.68),.12,steel);
   }
   if(j%12===6)for(const k of [2,6])beam(next[k],next[k+1],.075,'abbcc0');prev=next;
  }
  for(const end of signs){
   let r=rib(141*end),a=r;
   for(let i=1;i<=16;i++){
    const u=i/16,y=24*(1-u),z=end*(141+18*u-4*u*u);
    const b=r.map((p,j)=>{const d=[-1,1,1,1,1,-1,-1,-1][j];const v=[1,1,1,-1,-1,-1,-1,1][j];
     return [archX(y)+mix(p[0]-archX(24),4.2*d,u),y+(p[1]-24)*(1-u),z+mix(p[2]-end*141,end*v*7.05,u)]});
    skin(a,b,'e8e7db',shade);a=b;
   }
  }
  // Paired suspender ropes at eight metre intervals, with boots and deck anchors.
  for(let z=-128;z<=128;z+=8){
   let y=elevation(z),x=archX(y);
   block(cx(z)+s*17.5,cy(z)-1,z,1.18,1.5,1.48,'aca49a');
   for(const delta of [-.23,.23]){
    const A=road(z,17.5*s+delta,.24),B=[x+delta,y,z];beam(A,B,.235,'d8e2e2');beam(A,blend(A,B,.053),.42,'657a83');beam(blend(A,B,.92),B,.39,'879797');
   }
  }
 }
 for(const s of signs){
  block(0,-1,s*155,38,2.2,17,'bcb39c');block(0,.95,s*155,35,2.2,15,'ddd9ca');
  for(let x=-9;x<9;x+=1){const h=4+7*pow((abs(x+.5)/9),2);block(x+.5,2.7,s*154.4,1.01,h,13,'dfded3')}
  block(cx(s*143),cy(143)-4.7,s*143,44,3.8,12,'d6d4c6');
  for(const d of [205,255])for(const k of signs){const z=s*d,x=cx(z)+k*8;
   block(x,-.8,z,6,14.8,4.5,'d5d1bc');let a=rect(x,14,z,6,4.5);
   for(let j=1;j<=6;j++){let u=j/6,b=rect(x,mix(14,cy(z)-2,u),z,6+9*u*u,4.5+u*2);skin(a,b,'e1dccc',sides);a=b}
  }
 }
 for(let z=-half;z<half;z+=4){
  const A=(x,y)=>road(z,x,y),B=(x,y)=>road(z+4,x,y);
  const strip=(x,X,y,Y,col)=>face([A(x,y),B(x,y),B(X,Y),A(X,Y)],col);
  strip(-10.5,10.5,-3.5,-3.5,'707a80');strip(-11.5,11.5,0,0,asphalt);
  for(const s of signs){
   strip(10.5*s,17.5*s,-3.5,-1,'8e99a0');strip(17.5*s,17.5*s,-1,.2,'d1d2c9');
   strip(11.5*s,15*s,.08,.08,'968f87');strip(15*s,17.5*s,.18,.18,'e5dbbc');
   strip(11.5*s,11.5*s,0,.08,rail);strip(15*s,15*s,.08,.18,rail);
   for(let j=0;j<4;j++)face([road(z+j,15*s,.19),road(z+j+.045,15*s,.19),road(z+j+.045,17.5*s,.19),road(z+j,17.5*s,.19)],'b3a88e');
   for(const x of [4.16,7.7])if(z%8===0)strip(x*s,(x+.18)*s,.038,.038,'eee7d3');
   strip(11.16*s,11.37*s,.03,.03,white);strip(.55*s,.7*s,.03,.03,'efb641');
   for(const [x,h] of [[17.19,1.43],[11.58,1.06]]){
    for(let j=0;j<4;j+=2)beam(road(z+j,x*s),road(z+j,x*s,h),.16,rail);
    for(const y of [h,.54*h])beam(A(x*s,y),B(x*s,y),.16,rail);
   }
   beam(A(17.5*s,-.76),B(17.5*s,-.76),.20,steel);
   if(z%8===0)block(cx(z)+s*17.72,cy(z)-.34,z,.38,.34,.88,'ffd98a');
  }
  beam(A(0,.40),B(0,.4),.17,rail);beam(A(0,.89),B(0,.89),.15,white);beam(A(0,0),A(0,.94),.21,steel);
  if(abs(z)>155&&z%28===0){beam(A(0,0),A(0,9.5),.28,steel);for(const s of signs){beam(A(0,8.8),A(s*3,10.5),.23,steel);block(cx(z)+s*3,cy(z)+10.42,z,1.64,.24,.48,white)}}
 }
 mesh();
 // River park paths and terraces. Simplified local samples from the OSM water polygon.
 const north=[[-419,141],[-164,191],[-125,199],[-75,191],[-49,189],[30,190],[176,193],[227,184],[268,174],[335,163]];
 const south=[[-242,324],[-167,293],[-69,249],[-45,241],[6,242],[51,229],[285,166],[341,155]];
 function coast(x,s){const line=s===1?south:north;let j=0;while(j<line.length-2&&x>line[j+1][0])j++;
  const [a,z]=line[j],[b,Z]=line[j+1];return mix(z,Z,min(1,max(0,(x-a)/(b-a))))+1.06*sin(x*.127)+.63*cos(x*.25)}
 const leaves=['185f4a','27774a','488846','84a245','749737','287a58','80a257','42764d','6d9346'];
 function crown(x,y,z,r,h,col){
  const offset=tau*rng(),layer=(k,t)=>Array.from({length:6},(_,j)=>{const a=j*PI/3+offset+.33*t;return [x+sin(a)*r*k,y+h*(t+rng()*.18),z+cos(a)*r*k]});
  let a=layer(.57,-.69);for(const [k,t] of [[1,.08],[.62,.73]]){let b=layer(k,t);skin(a,b,col,[.84,.93,.77,.68,.72,.95]);a=b}face(a,col,1.13)
 }
 function tree(x,y,z,h){
  const r=h*(.28+.16*rng()),col=pick(leaves);beam([x,y-.3,z],[x,y+.76*h,z],.58,'795438');
  crown(x,y+h*.6,z,r,h*.43,col);
  for(let j=0;j<3;j++){const a=j*tau/3+x;crown(x+sin(a)*r*.7,y+h*(.52+.25*rng()),z+cos(a)*r*.72,r*.72,h*.3,j===0?pick(leaves):col)}
 }
 function palm(x,y,z,h){
  beam([x,y,z],[x+.46,y+h,z],.6,'98713f');
  for(let j=0;j<11;j++){let a=j*2.4,b=1.2+1.5*rng(),L=3+rng()*2,C=pick(leaves);
   const pt=(r,H,w)=>[x+.46+L*r*sin(a)+w*cos(a),y+h+H,z+L*r*cos(a)-w*sin(a)];
   const root=pt(0,0,0),tip=pt(1,b-2.6,0),mid=pt(.55,b,0);
   for(const s of signs){const e=pt(.5,b-.7,s*.78);face([root,e,mid],C);face([mid,e,tip],C,.84)}
  }
 }
 const strata=[[0,-.3,'b7af80'],[2,.8,'d9c28d'],[6,2,'7a994b'],[9,3,'c7a174'],[15,3,'eed7a5'],[19,4,'87a74b'],[35,6,'92ad55'],[47,7,'729746'],[49,7,'c0ae86'],[53,7,'e3ce9e'],[65,8,'749a48'],[100,11,'7da053'],[170,12,'6d994f']];
 function bank(s,l,r,limit,far){
  const point=(x,d,y)=>[x,y,s*min(limit,coast(x,s)+d)];
  for(let x=l;x<r;x+=8){
   for(let i=1;i<strata.length;i++){
    const [u,h]=strata[i-1],[v,H,col]=strata[i];if(coast(x,s)+u>=limit&&coast(x+8,s)+u>=limit)break;
    face([point(x,u,h),point(x+8,u,h),point(x+8,v,H),point(x,v,H)],col,.94+rng()*.09);
   }
   for(let j=0;j<(far?3:14);j++){
    const d=4+rng()*min(115,limit-coast(x,s)),X=x+rng()*8,z=s*(coast(X,s)+d);
    if(abs(z)>limit-4||abs(X-cx(z))<20||(d>7&&d<17)||(d>44&&d<56))continue;
    let y=1.5+min(9,d*.095);
    if(far&&X<0)crown(X,y+6,z,9,9,pick(leaves));
    else if(far&&d>20)tree(X,y,z,7+8*rng());
    else if(d<8)crown(X,y-.46,z,1.6,1.5,pick(leaves));
    else if(j%3===0&&d<28)palm(X,y,z,8+4*rng());
    else tree(X,y,z,5+12*rng());
   }
   if((x+half)%24===0&&coast(x,s)+11<limit){
    let [X,y,z]=point(x,9,3);beam([X,y,z],[X,y+5,z],.23,'585d50');block(X,y+5,z,.74,.61,.74,'ffdc8c');block(X,y+5.61,z,.9,.15,.9,'456759');
   }
  }
 }
 for(const s of signs)bank(s,-half,half,half,false);
 mesh();
 for(const s of signs){
  for(let i=-half;i<half;i+=8){
   const bottom=-42,C=coast(i,s),H=half>C?min(11,(half-C)*.1+2):0;
   const P=coast(i+8,s),K=half>P?min(11,(half-P)*.1+2):0;
   const edge=(x,h)=>[x,h,half*s];
   face([edge(i,H),edge(i+8,K),edge(i+8,bottom),edge(i,bottom)],'b28d60',.88+.04*rng());
   const side=(z,h)=>[s*half,h,z],height=z=>abs(z)>coast(half*s,z>0?1:-1)?max(1,abs(z)-coast(half*s,z>0?1:-1))*.08+1:0;
   const water=height(i)===0;
   face([side(i,height(i)),side(i+8,height(i+8)),side(i+8,-14),side(i,-14)],water?'368880':'b69564',.9+.07*rng());
   face([side(i,-14),side(i+8,-14),side(i+8,bottom),side(i,bottom)],'987b5a',.89+.04*rng());
  }
 }
 const edge=mesh();
 for(const s of signs){bank(s,-1200,-half,350,true);bank(s,half,1200,350,true)}
 const distant=mesh();distant.visible=false;
 world.overrideMaterial=new T.MeshDepthMaterial({side:T.DoubleSide});renderer.setRenderTarget(depth);renderer.render(world,sun);renderer.setRenderTarget(null);world.overrideMaterial.dispose();world.overrideMaterial=null;
 const river=new T.Mesh(new T.PlaneGeometry(half*2,half*2),riverMaterial(U));river.rotation.x=-PI/2;world.add(river);
 // The right-hand traffic follows both the plan curvature and vertical crest.
 const cars=[],people=[];
 function car(col,bus){
  const w=bus?2.58:1.91,l=bus?10.7:4.6,glass='2d4757';
  face(rect(.42,.065,.12,w+1.1,l+.41),'484451');
  block(0,.28,0,w,.69,l,col);block(0,.24,0,w+.03,.13,l+.05,'333a43');
  if(bus){
   block(0,.97,0,w,1.83,l,'f7f3d9');block(0,1.18,0,w+.035,1.29,l+.03,glass);
   block(0,2.8,0,w,.17,l,white);block(0,2.97,-1.55,1.76,.25,2.7,'c5ccc1');
   for(let j=-4;j<=4;j++)block(0,1.18,j,w+.06,1.31,.075,'d4d2b9');
   for(const sign of signs)block(sign*.7,2.46,l*.5,.35,.21,.13,'ff9b40');
  }else{
   const lo=rect(0,.97,-.28,w*.94,3.16),top=rect(0,1.65,-.35,w*.79,1.92);
   skin(lo,top,glass,[1.15,.9,1.4,.95]);block(0,1.65,-.35,w*.80,.1,1.93,col);
   for(let j=0;j<4;j++)beam(lo[j],top[j],.096,col);
   for(const sign of signs)beam([sign*w*.47,.97,-.4],[sign*w*.4,1.65,-.4],.12,col);
  }
  for(const s of signs){
   for(const k of signs){block(s*w*.468,.065,k*l*.313,.22,.59,.65,'282a2b');block(s*w*.516,.22,k*l*.313,.06,.27,.32,'a4aaa5')}
   block(s*w*.343,.6,l/2,.46,.23,.09,'fff7b7');block(s*w*.35,.55,-l/2,.44,.24,.1,'ec402b');
  }
  block(0,.39,-l/2,.53,.16,.08,'335989');block(0,.39,l/2,.54,.18,.08,'28547a');
  return mesh();
 }
 for(const dir of signs)for(let j=0;j<3;j++){
  const length=half*2,v=dir*(13.7-j*1.5),gap=length/22;
  for(let k=0;k<22;k++){
   const bus=j===2&&k%8===0,hero=dir===-1&&k===0&&j===2;
   const z0=152+k*gap+(hero?0:rng()*11-5)+j*6+dir*36;
   const m=car(bus?(hero?'f49d27':'239a8b'):pick(['e9dfc1','db4839','f6f9f1','267f82','faf4e9','375368','697888','e3a82b','cbe4d5']),bus);
   cars.push({m,v,z0,x:-dir*(2.41+3.54*j),dir});
  }
 }
 for(let i=0;i<51;i++){
  const s=pick(signs),z=rng()*446-223,speed=pick(signs)*(i%3===0?5:1),bike=abs(speed)>1;
  block(0,.68,0,.54,.7,.38,pick(['db5340','ffae45','e5e4bb','32798a','437974']));block(0,1.38,0,.4,.38,.43,'e0ab7c');block(0,1.66,0,.42,.19,.44,bike?'fff5de':'34353d');
  for(const k of signs){block(k*.14,.05,0,.21,.66,.25,'38435b');if(bike)block(0,.08,k*.52,.19,.48,.51,'3a4244')}
  if(bike)block(0,.49,0,.57,.24,1.45,'de5f50');
  people.push({m:mesh(),x:s*(bike?13.1:16.1),z,speed,bike});
 }
 // A two-deck excursion boat, cream gunwales, turquoise cabin and copper roof.
 function hull(y,w,l){return [[-l*.48,y,-w*.38],[-l*.39,y,-w*.5],[l*.32,y,-w*.5],[l*.46,y,-w*.31],[l*.53,y,0],[l*.46,y,w*.31],[l*.32,y,w*.5],[-l*.39,y,w*.5],[-l*.48,y,w*.38]]}
 const boot=hull(-.31,5.55,22),lip=hull(.5,6.3,22.7),rim=hull(1.7,6.9,23.5),hullShade=[.86,.88,.77,.92,.83,.72,.79,.88,.77];
 skin(boot,lip,'9d4633',hullShade);skin(lip,rim,'f8e7b9',hullShade);face(rim,'d5995e');
 for(let j=0;j<rim.length;j++)beam(rim[j],rim[(j+1)%rim.length],.32,'274f58');
 for(let j=0;j<2;j++){
  const y=1.71+j*2.7,l=17-j*3.6,w=5.45-j*.78;
  block(-.8,y,0,l,2.48,w,'14656c');block(-.8,y+.58,0,l+.08,1.64,w+.05,'284c57');
  for(let i=0;i<=9;i++)block(-.8-l/2+i*l/9,y+.51,0,.15,1.93,w+.13,white);
  block(-.8,y+2.46,0,l+1.43,.29,w+1,white);
  for(const s of signs){block(-.8,y+.21,s*(w/2+.12),l,.14,.18,'dfa44a');beam([-10+j*3,y+.9,s*(w/2+.4)],[8-j,y+.9,s*(w/2+.4)],.15,white)}
 }
 block(-.8,7.16,0,14.7,.32,5.6,'d06938');block(-2.1,7.48,0,2.5,.5,1.7,white);
 beam([2,7.4,0],[2,10.32,0],.2,white);face([[2,10.2,0],[-.6,9.94,0],[-.53,8.74,0],[2,8.93,0]],'d63e29');
  const boat=mesh();
 const birds=[];
 for(let j=0;j<8;j++){
  const body=new T.Group();model.add(body);const wings=[];
  beam([-.94,0,0],[.68,.16,0],.33,'fff5dc');beam([.38,.12,0],[1.16,.32,0],.14,'dab35e');body.add(mesh());
  for(const s of signs){face([[-.61,0,0],[.35,.08,0],[.2,.12,s*1.16],[-.8,.05,s*1.26]],'fff7dc');face([[-.8,.05,s*1.26],[.2,.12,s*1.16],[-.62,-.27,s*2.26]],'ffe9c4');const wing=mesh();body.add(wing);wings.push(wing)}
  birds.push({body,wings,x:rng()*21,y:rng()*6,z:j*5.4});
 }
 return (t,width,yaw,pitch,fov,x,y,z)=>{
  const yawR=yaw*deg,pitchR=pitch*deg,d=width*8/9/tan(fov*deg/2);
  cam.fov=fov;cam.position.set(x+d*sin(yawR)*cos(pitchR),y+d*sin(pitchR),z+d*cos(yawR)*cos(pitchR));cam.lookAt(x,y,z);cam.updateProjectionMatrix();
  const wide=smooth(t,2.4,4.2),dusk=smooth(t,3.4,14.93);
  U.sunX.value=sky(t,yaw,pitch,fov,dusk,wide,d,y)/1080;U.time.value=t;U.wide.value=wide;U.dusk.value=dusk;
  for(const a of cars){let Z=((a.z0+a.v*t+3*half)%(2*half))-half;a.m.position.set(cx(Z)+a.x,cy(Z),Z);a.m.rotation.order='YXZ';a.m.rotation.y=atan(-Z/1500)+(a.dir===1?0:PI);a.m.rotation.x=a.dir*Z/9000}
  for(const a of people){let Z=a.z+a.speed*t;a.m.position.set(cx(Z)+a.x,cy(Z)+(a.bike?.11:.2+.06*abs(sin(6*t+a.z))),Z)}
  boat.position.set(14+t*5.4,.11*sin(t*2.4),-64+t*.75);boat.rotation.y=-.139;boat.rotation.z=.012*sin(t*1.8);U.boat.value.set(boat.position.x,boat.position.z);
  for(const b of birds){b.body.position.set(b.x+56+5*t,b.y+38+sin(t*2+b.z)*.66,117-12*t+b.z);b.body.rotation.y=1.19;b.wings[0].rotation.x=.66*sin(8*t+b.z);b.wings[1].rotation.x=-b.wings[0].rotation.x}
  edge.visible=t<3.4;distant.visible=!edge.visible;river.scale.set(edge.visible?1:11,edge.visible?1:1.13,1);
  river.visible=false;model.scale.y=-1;U.flip.value=-1;renderer.setRenderTarget(mirror);renderer.render(world,cam);
  river.visible=true;model.scale.y=1;U.flip.value=1;renderer.setRenderTarget(null);renderer.render(world,cam);
 };
}

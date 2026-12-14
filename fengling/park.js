// Fengling Children's Park. Local metres about OSM node 7828139401, Y up, east +X and south +Z.
// Map © OpenStreetMap contributors, ODbL. Eastern drive from ways 1005279021/23.
// https://www.openstreetmap.org/node/7828139401
// Truss and night lighting studied from https://gs.ctrip.com/html5/you/sight/nanning166/1417575.html
// Height and count from https://travel.sina.cn/domestic/pages/2014-11-18/detail-ifxprqea5039776.d.html
// Paths, plantings and attractions are condensed into one miniature. Time is accelerated.
function buildPark(canvas){
 const T=THREE,{PI,sin,cos,min,max,hypot,floor,abs}=Math, tau=2*PI,rad=PI/180,rand=OM.random(7321),pick=a=>a[floor(rand()*a.length)];
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(1080,1920,false);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-110,110,190,-190,.1,900);
 const sun=new T.OrthographicCamera(-107,107,114,-114,1,600);sun.position.set(166,168,82);sun.lookAt(0,20,12);sun.updateMatrixWorld();
 const target=new T.WebGLRenderTarget(2048,2048,{depthTexture:new T.DepthTexture(2048,2048)});
 const uniforms={shadow:{value:target.depthTexture},sunMatrix:{value:new T.Matrix4().multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)},time:{value:0},night:{value:0},pixels:{value:5}};
 const paint=new T.ShaderMaterial({side:T.DoubleSide,uniforms,vertexShader:`
   attribute vec3 pigment,lit;
   varying vec3 world,d,n,shadowPos;
   uniform mat4 sunMatrix;
   void main(){
     vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;d=pigment;n=lit;
     shadowPos=(sunMatrix*p).xyz*.5+.5;
     gl_Position=projectionMatrix*viewMatrix*p;
   }`,fragmentShader:`
   varying vec3 world,d,n,shadowPos;
   uniform sampler2D shadow;uniform float time,night;
   void main(){
     float s=0.;
     for(int i=0;i<=1;i++)for(int j=0;j<=1;j++)s+=step(texture2D(shadow,shadowPos.xy+(vec2(float(i),float(j))-.5)/2048.).r,shadowPos.z-.00025);
     vec3 day=d*mix(vec3(1.08,1.01,.9),vec3(.70,.73,.81),s*.25);
     day+=vec3(.028,.009,.015);
     day=mix(day,day*vec3(1.03,.84,.8)+vec3(.052,.02,.039),smoothstep(1.,6.,time));
     vec3 c=mix(day,n,night);
     if(n.x<0.){
       vec2 q=world.xy-vec2(0.,58.);float r=length(q);float a=atan(q.y,q.x);
       float on=smoothstep(6.62,7.3,time-abs(a+1.57-6.283*step(1.57,a))*.85-.015*(50.-r));
       vec3 spectrum=.72+.29*cos(vec3(0.,2.095,4.19)+a*1.32+time*.93-r*.062);
       spectrum=mix(vec3(1.,.75,.54),spectrum,smoothstep(2.,18.,r));
       c=mix(mix(day,vec3(.21,.31,.47),night),spectrum*(-n.x),on);
     }else if(world.y<3.8 && world.y>-.2){
       vec2 q=vec2(abs(world.x)-6.7,mod(world.z-16.+5.,10.)-5.);
       float pool=max(0.,1.-length(q)/7.)*smoothstep(11.,21.,world.z);
       float tent=max(0.,1.-length(world.xz-vec2(-24.,37.))/17.);
       c+=night*vec3(.69,.37,.13)*(pool*pool+tent*tent);
     }
     gl_FragColor=vec4(c,1.);
   }`});
 const rgb=new Map();function tint(c){if(!rgb.has(c)){let v=parseInt(c,16);rgb.set(c,[(v>>16)/255,((v>>8)&255)/255,(v&255)/255])}return rgb.get(c)}
 const pts=[],pig=[],lit=[],sparks=[],colors=[],sizes=[];
 function face(p,c,k=1,n){
   const [r,g,b]=tint(c),night=n&&typeof n==='string'?tint(n):null;
   const R=night?night[0]:typeof n==='number'?-n:r*k*.31+.023,G=night?night[1]:g*k*.44+.038,B=night?night[2]:b*k*.59+.096;
   for(let i=1;i<p.length-1;i++)for(const a of [p[0],p[i],p[i+1]]){pts.push(...a);pig.push(r*k,g*k,b*k);lit.push(R,G,B)}
 }
 function flush(parent=scene){
   const geo=new T.BufferGeometry();
   for(const [name,arr] of [['position',pts],['pigment',pig],['lit',lit]]){geo.setAttribute(name,new T.Float32BufferAttribute(arr,3));arr.length=0}
   const m=new T.Mesh(geo,paint);parent.add(m);return m;
 }
 function spark(p,c,w){sparks.push(...p);colors.push(...tint(c));sizes.push(w)}
 const halo=new T.ShaderMaterial({uniforms,blending:T.AdditiveBlending,transparent:true,depthWrite:false,vertexShader:`
   attribute vec3 tint;attribute float diameter;uniform float pixels,time,night;varying vec3 ink;
   void main(){vec4 p=modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*p;
     gl_Position.z-=.003;gl_PointSize=pixels*diameter;ink=tint*night;
     if(p.y>26.){
       float a=atan(p.y-58.,p.x);float on=smoothstep(6.62,7.3,time-abs(a+1.57-6.283*step(1.57,a))*.85);
       ink*=on*(.72+.28*cos(vec3(0.,2.095,4.19)+a*1.32+time*.93-3.1));
     }
   }`,fragmentShader:`varying vec3 ink; void main(){
     float strength=max(ink.r,max(ink.g,ink.b));
     if(strength<=0.) discard;
     float r=length(gl_PointCoord-.5)*2.;
     gl_FragColor=vec4(ink/strength,strength*.67*pow(max(0.,1.-r),3.));
   }`});
 function lights(parent){const g=new T.BufferGeometry();for(const [key,arr,num] of [['position',sparks,3],['tint',colors,3],['diameter',sizes,1]]){g.setAttribute(key,new T.Float32BufferAttribute(arr,num));arr.length=0}parent.add(new T.Points(g,halo))}
 const ivory='fffae2',white='f4eee3',blue='2b7997',red='e44739',gold='efab34',dark='294054',jade='168678',lamp='ffdb84';
 const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const polar=(a,r,y,x=0,z=0)=>[x+r*sin(a),y,z+r*cos(a)];
 function ring(x,y,z,r,N=12,offset=0){return Array.from({length:N},(_,i)=>polar(i*tau/N+offset,r,y,x,z))}
 function wrap(a,b,c,n){for(let i=0;i<a.length;i++){const j=(i+1)%a.length;face([a[i],a[j],b[j],b[i]],c,.84+.16*sin((i+.5)*tau/a.length+.57),n)}}
 function tube(x,y,z,r,R,h,c,n,N=12){const a=ring(x,y,z,r,N),b=ring(x,y+h,z,R,N);wrap(a,b,c,n);face(b,c,1,n);face(a,c,.64,n)}
 function box(x,y,z,w,h,d,c,n){const rect=Y=>[[x-w/2,Y,z+d/2],[x+w/2,Y,z+d/2],[x+w/2,Y,z-d/2],[x-w/2,Y,z-d/2]];const a=rect(y),b=rect(y+h);wrap(a,b,c,n);face(b,c,1,n);face(a,c,.66,n)}
 function beam(a,b,w,c,n,N=4){
   const axis=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize(),u=new T.Vector3(0,abs(axis.y)>.94?0:1,abs(axis.y)>.94?1:0).cross(axis).normalize(),v=axis.clone().cross(u);
   const ends=[[],[]];for(let i=0;i<N;i++){
     const k=(i+.5)*tau/N,S=sin(k)*w*.56,C=cos(k)*w*.56,dx=u.x*C+v.x*S,dy=u.y*C+v.y*S,dz=u.z*C+v.z*S;
     ends[0].push([a[0]+dx,a[1]+dy,a[2]+dz]);ends[1].push([b[0]+dx,b[1]+dy,b[2]+dz]);
   }
   wrap(...ends,c,n);if(N>4){face(ends[0],c,.78,n);face(ends[1],c,1,n)}
 }
 function gem(x,y,z,w,h,c,n,N=7){const a=ring(x,y-h*.32,z,w*.84,N),b=ring(x,y+h*.22,z,w,N,.29);wrap(a,b,c,n);wrap(b,ring(x,y+h*.57,z,w*.4,N),c,n);face(ring(x,y+h*.57,z,w*.4,N),c,1,n);face(a,c,.73,n)}
 // Two staggered lattice faces, each made of 30 triangular bays. The axle stays fixed.
 const R=50,Y=58,steel='d0c8b7';
 const pt=(a,r,z)=>[r*cos(a),r*sin(a),z];
 for(let i=0;i<30;i++){
   const a=i*tau/30,b=a+tau/30,m=(a+b)/2;
   for(const sign of [-1,1]){
     const p=(theta,r)=>pt(theta,r,sign*(3.5-r*.036));
     const led=sign>0?1.14:.56;
     for(const [r,s] of [[1,13],[13,20],[20,28],[28,35],[35,41],[41,48]])beam(p(a,r),p(a,s),.28,ivory,led);
     for(const r of [13,20,28,35,41,48]){
       beam(p(a,r),p(b,r),r===48?.48:.24,ivory,led);
       beam(p(a,r),pt(a,r,-sign*(3.5-r*.036)),.19,steel);
     }
     for(const [r,s] of [[13,20],[28,35],[35,41],[41,48]]){
       beam(p(a,r),p(m,s),.2,white,led*.96);beam(p(b,r),p(m,s),.2,white,led*.96);
     }
     for(const theta of [a,m]){
       beam(p(theta,48),pt(theta,R,sign*1.65),.32,steel);
       beam(pt(theta,R,sign*1.65),pt(theta+PI/30,R,sign*1.65),.24,ivory,led);
       beam(pt(theta,48,sign*1.77),pt(theta+PI/30,50,sign*1.65),.16,white);
     }
     if(i%2===0){
       const center=p(m,44.5);for(let h=0;h<10;h++){
         const star=j=>[center[0]+sin(j*PI/5)*(j%2?.7:1.57),center[1]+cos(j*PI/5)*(j%2?.7:1.57),sign*2.19];
         face([[center[0],center[1],sign*2.19],star(h),star(h+1)],gold,1,'ffe082');
       }
     }
   }
   for(const theta of [a,m]){
     beam(pt(theta,R,-1.88),pt(theta,R,1.88),.4,steel,undefined,7);
     for(let j=0;j<4;j++)spark(pt(theta+j*PI/120,R,1.9),'ffffff',4.2);
     spark(pt(theta,41,2.1),'e5eaff',4.9);
   }
 }
 const wheel=flush();wheel.position.y=Y;
 const wheelLights=new T.Group();wheelLights.position.y=Y;scene.add(wheelLights);lights(wheelLights);
 // The axles travel with the rim. Each enclosed cabin has a separate gravity-aligned frame.
 const capsules=[];
 for(let i=0;i<60;i++){
   const color=['de4140','f09531','12a699','3286b7','d54c68'][floor(i/3)%5];
   tube(0,-3.72,0,.91,1.47,.51,color);tube(0,-3.21,0,1.47,1.54,.42,color);
   tube(0,-2.79,0,1.56,1.56,.1,ivory,'ffe3a0');tube(0,-2.69,0,1.54,1.54,1.36,'39627b','e99451');
   tube(0,-1.33,0,1.55,1.31,.52,'618a96','ffc275');tube(0,-.81,0,1.39,.87,.32,color);
   tube(0,-.5,0,.84,.6,.12,white,'ffdda1');
   for(let j=0;j<12;j++){
     const a=j*tau/12;beam(polar(a,1.56,-2.7),polar(a,1.56,-1.31),.078,ivory);
     beam(polar(a,1.56,-1.31),polar(a,1.32,-.81),.082,ivory);
     if(j%3===0){const q=polar(a,1.54,-3.05);gem(...q,.09,.19,ivory,'fffbc4',5)}
   }
   for(const s of [-1,1]){
     beam([0,.01,s*1.24],[.64,-.93,s*1.24],.17,steel);beam([0,.01,s*1.24],[-.64,-.93,s*1.24],.17,steel);
     for(const dx of [-.39,.39]){
       const z=s*1.5;gem(dx,-1.99,z,.2,.4,'303439','623849');box(dx,-2.67,z,.52,.54,.21,dark,'7e4346');
     }
   }
   capsules.push(flush());
 }
 for(const s of [-1,1]){
   for(const side of [-1,1]){
     const foot=[side*25,.65,12*s],peak=[side*1.1,Y,s*5.4];
     box(foot[0],0,foot[2],5,1.8,5,'c4b3a1');
     beam(foot,peak,2.1,white,'bdabc0',8);
     beam([side*26,1,13.3*s],[side*1.8,Y,s*6.1],.32,ivory,'ffbd8a');
     beam([side*22,1,13*s],[0,Y,s*6.3],.7,white);
     for(let j=1;j<=5;j++)beam(lerp(foot,peak,j/6),lerp(foot,peak,j/6+.025),2.21,steel,undefined,8);
   }
   for(let j=0;j<4;j++){
     const level=(i,k)=>lerp([i*25,.65,12*s],[i*1.1,Y,s*5.4],k/5);
     for(const k of [j+1,j+1.16])beam(level(-1,k),level(1,k),.48,white,'cbacc5');
     if(j>0)for(const i of [-1,1])beam(level(0,j+.17),level(i,j+1),.42,white,'edb880');
   }
 }
 beam([0,Y,-7],[0,Y,7],4.45,steel,undefined,24);
 beam([0,Y,6.9],[0,Y,7.45],4.05,ivory,'ffbc67',24);beam([0,Y,7.44],[0,Y,7.56],2.7,gold,'fff7af',20);
 // Garden layers and the eastern lane. Path bends follow the local OSM centre line.
 for(const [h,u,c] of [[-10,6,'b88658'],[-4,2.8,'d6b47b'],[-1.2,.92,'7f9245'],[-.28,.28,'97b85e']])box(0,h,15,136,u,136,c);
 const paths=[];
 function ribbon(path,width,y,c,trim){
   const points=new T.CatmullRomCurve3(path.map(([x,z])=>new T.Vector3(x,0,z))).getPoints(80);
   let last;
   for(let i=0;i<points.length;i++){
     const {x,z}=points[i],a=points[max(0,i-1)],b=points[min(i+1,points.length-1)],w=width/2/hypot(b.x-a.x,b.z-a.z);
     const pair=[-1,1].map(s=>[x+s*w*(b.z-a.z),y,z-s*w*(b.x-a.x)]);
     if(last){face([last[0],last[1],pair[1],pair[0]],c);if(trim)for(const j of [0,1])beam(last[j],pair[j],.21,trim)}
     last=pair;paths.push([x,z,width/2]);
   }
 }
 ribbon([[34,-51],[41,-36],[52,-20],[60,2],[56,14],[55,30],[58,58],[63,82]],7,.025,'b6a38c',ivory);
 ribbon([[-65,16],[-49,19],[-30,22],[0,20],[32,17],[57,21]],9,.07,'e8cd9b',white);
 ribbon([[-63,66],[-38,60],[-17,65],[0,70],[25,64],[43,61],[60,66]],6,.08,'e9c899',white);
 ribbon([[-49,20],[-46,37],[-39,51],[-24,57],[0,49],[24,54],[43,47],[52,30],[55,27]],6,.09,'f3d8a5',white);
 ribbon([[-65,-34],[-38,-27],[-12,-21],[20,-26],[45,-36]],6,.07,'edce9f',white);
 ribbon([[0,11],[0,82.8]],13,.12,'efd5b4',white);
 for(let i=0;i<40;i++)for(const s of [-1,1])box(s*5.3,.124,14+i*1.73,1.1,.023,1.66,i%2?'c79678':'d5ae83');
 for(const [x,z,r] of [[-24,37,15],[31,32,13],[0,49,14],[0,8,24]]){
   tube(x,.14,z,r,r,.06,'b98161',undefined,48);tube(x,.2,z,r-1,r-1,.035,'e4bd8d',undefined,48);
   tube(x,.235,z,r-2,r-2,.015,ivory,undefined,48);tube(x,.25,z,r-2.3,r-2.3,.015,'ebd3ae',undefined,48);
 }
 // Boarding deck, open stairs and tiled gables.
 for(let i=0;i<12;i++)box(0,.24+i*.24,10-i*.52,15,.26,1.05,'d7c5ad');
 box(0,.2,0,34,2.93,9,'c2a48b');box(0,3.13,0,34.8,.35,9.8,ivory);
 for(const s of [-1,1])for(let x=8;x<17;x+=1){box(s*x,3.47,4.87,.09,1,.09,jade);box(s*x,4.4,4.87,1.01,.1,.11,jade)}
 function cottage(x,z,w,d,h,c,roof){
   box(x,.28,z,w,h,d,c);box(x,h,z,w+.5,.5,d+.46,white,'ffbb63');
   for(const s of [-1,1]){
     const f=z+s*(d/2+.025);
     face([[x-w/2,h+.49,f],[x,h+4,f],[x+w/2,h+.49,f]],c);
     for(const X of [-.32,0,.32]){
       const a=x+w*X;box(a,1.26,f,w*.21,h-2,.14,ivory);box(a,1.53,f,w*.17,h-2.55,.22,dark,'ffbf62');
       box(a,1.54,f,.11,h-2.55,.25,white);box(a,h*.67,f,w*.18,.12,.26,white);
     }
     const ridge=[x,h+4.22,f+s*.73],eave=[x+s*(w/2+.73),h+.14,f+s*.73];
     face([ridge,eave,[eave[0],eave[1],z-s*(d/2+.75)],[x,ridge[1],z-s*(d/2+.75)]],roof,s<0?.76:1);
     for(const i of [-1,1])beam(ridge,[x+i*(w/2+.73),h+.14,f+s*.73],.31,white,'ffce83');
     for(let i=0;i<11;i++){const Z=z-d/2+i*d/10;beam([x,h+4.25,Z],[eave[0],h+.16,Z],.135,roof)}
   }
 }
 for(const s of [-1,1]){
   cottage(s*14,11,11,7,6.7,s>0?'ee9d5b':'f3c782',blue);
   cottage(s*36,9,10,9,6.2,s>0?'efc275':'ef9870',red);
   const x=s*8.1,z=12;
   tube(x,.27,z,2.8,2.8,9.6,'ffdfa3');tube(x,9.87,z,3,3,.64,ivory,'ffc87d');tube(x,10.51,z,3.52,.13,6.35,blue,'387eae');
   for(let i=0;i<8;i++){const [a,_,b]=polar(i*PI/4,2.73,0,x,z);tube(a,6.8,b,.49,.49,2,dark,'ffad44',7)}
   beam([x,16.6,z],[x,19,z],.13,gold);face([[x,17.3,z],[x,19,z],[x+2.6,18.6,z]],red,1,'ff7264');
 }
 // Two rides flank the promenade. Fluted carousel, brass rails and carved horses.
 tube(-24,.27,37,11.7,11.7,.63,'bf6650',undefined,44);
 flush();
 tube(0,.9,0,11.1,11.1,.45,gold,lamp,40);tube(0,1.35,0,10.9,10.9,.22,ivory,undefined,40);
 tube(0,1.57,0,3.4,3.4,6.57,'e67d50','e47641',16);
 for(let i=0;i<24;i++){
   const a=i*tau/24,b=a+tau/24,c=i%2?ivory:red;
   const A=polar(a,11.9,9.2),B=polar(b,11.9,9.2),C=polar(b,4,12.3),D=polar(a,4,12.3);
   face([A,B,C,D],c,1,i%2?'ffc983':'db4047');face([C,D,[0,15.2,0]],c,1,i%2?'ffdf9a':'f86351');
   beam(A,D,.17,gold,'ffe699');beam(D,[0,15.2,0],.17,gold,'ffe699');
   const E=polar(a,11.9,7.95),F=polar(b,11.9,7.95),G=polar((a+b)/2,11.9,7.32);
   face([A,B,F,G,E],i%2?red:'c43c39',1,'c73f38');beam(A,B,.21,gold,lamp);beam(E,G,.2,gold,lamp);beam(G,F,.2,gold,lamp);
   gem(...polar((a+b)/2,11.9,8.42),.34,.67,ivory,'fff7be');
   const [x,_,z]=polar(a,i%2?5.6:8.8,0);tube(x,1.57,z,.13,.13,8.3,gold,'ffbf5b',6);
   const h=i%2?3.3:2.9,horse=i%3?ivory:'a35936';
   const q=(k,H)=>[x+k*cos(a),h+H,z-k*sin(a)];
   beam(q(-.91,0),q(.84,.14),1,horse,undefined,8);beam(q(.68,0),q(.91,.88),.64,horse,undefined,6);beam(q(.8,1),q(1.5,.68),.56,horse,undefined,6);
   beam(q(-.85,.14),q(-1.45,-.67),.33,'8e472e');beam(q(-.44,.27),q(.39,.31),.86,i%2?blue:red,undefined,6);
   for(const s of [-1,1]){beam(q(s*.59,-.11),q(s*1.12,-.61),.29,horse);beam(q(s*1.12,-.61),q(s*1.17,-1.07),.24,horse)}
 }
 tube(0,14.7,0,.2,.2,3.73,gold,lamp);gem(0,15.4,0,.66,1.3,gold,lamp);face([[0,16,0],[0,18.4,0],[3.76,17.9,0]],red,1,'ff6150');
 const carousel=flush();carousel.position.set(-24,0,37);
 tube(31,.27,32,9.8,9.8,.54,'47a4ad','358a9d',32);tube(31,.8,32,1.4,1,26.5,jade,'1b95ba',18);
 for(let i=0;i<96;i++)beam(polar(i*.26,1.33,.88+i*.265,31,32),polar(i*.26+.26,1.33,.88+(i+1)*.265,31,32),.38,gold,lamp);
 flush();
 tube(0,0,0,6.9,7.1,.9,red,'eb5d52',24);tube(0,.9,0,7.2,.71,3.7,gold,'fcab53',24);gem(0,4.6,0,.86,1.75,red,'ffe698');
 for(let i=0;i<12;i++){
   const a=i*PI/6,[x,,z]=polar(a,9.15,0);
   for(const s of [-1,1])beam(polar(a+s*.05,6.62,.16),polar(a+s*.048,9.15,-10),.1,dark,'b8c4da');
   const c=i%2?red:gold;
   box(x,-10,z,1.32,.73,1.29,c,i%2?'fa7958':'ffce62');gem(x,-8.98,z,.33,.59,dark);gem(...polar(a,7.08,.53),.33,.63,ivory,'fff5b9');
   beam(polar(a,7.1,.92),[0,5,0],.28,ivory,'ffde93');
 }
 const swing=flush();swing.position.set(31,23,32);
 // Small reflecting fountain and illuminated paving.
 tube(0,.27,49,6.2,6.2,.84,'d09870',undefined,36);tube(0,1.11,49,6.4,6.4,.32,ivory,lamp,36);
 tube(0,1.44,49,5.94,5.94,.02,'53b9c0','367bac',36);tube(0,1.46,49,1.5,.8,2.8,'d59964');
 tube(0,4.26,49,.93,2.52,.8,white,'6fbfee',24);tube(0,5,49,.45,.17,2.7,gold,'ffba65');
 for(let i=0;i<16;i++){
   const jet=t=>polar(i*PI/8,2.1+3.1*t,5.1+4.7*t-8.27*t*t,0,49);
   for(let j=0;j<12;j++)beam(jet(j/12),jet((j+1)/12),.135,'b7ebeb','b6f9ff');
 }
 const leaves=['448446','65a04a','9db846','2c7654','669e43','518c43','59943b','316b50'];
 function tree(x,z,H){
   const c=pick(leaves);beam([x,.01,z],[x,H*.8,z],H*.063,'795335',undefined,6);
   for(let j=0;j<4;j++){
     const a=j*2.1+x,r=j===3?0:H*.19,h=j===3?.86:.57+.13*rand();
     const end=polar(a,r,h*H,x,z);beam([x,H*.29,z],end,H*.049,'84562f');
     gem(...end,H*(.22+.09*rand()),H*(.47+.18*rand()),j%2?c:pick(leaves));
   }
 }
 function bed(x,z,r){
   tube(x,.16,z,r,r,.51,'bc8057');tube(x,.67,z,r+.11,r+.11,.21,'fff0bc');
   for(let i=0;i<12;i++){
     const a=i*tau/12,q=polar(a,r*.73,1.05,x,z);
     gem(...q,.67,1.18,pick(leaves),undefined,5);
     for(let j=0;j<3;j++)gem(q[0]+rand()*.51,1.54+.38*rand(),q[2]+rand()*.61,.22,.53,pick(['f05140','ff9061','f7c037','fff7c2']),undefined,5);
   }
   tree(x,z,5.6+rand()*3.4);
 }
 for(const s of [-1,1])for(const z of [27,36,65,75])bed(s*10,z,2.7);
 for(let x=-64;x<66;x+=5.3)for(let z=-49;z<81;z+=5.2){
   const X=x+rand()*3,Z=z+rand()*3;
   if((Z>-19&&Z<18&&abs(X)<45)||hypot(X-31,Z-32)<15||hypot(X+24,Z-37)<16||hypot(X,Z-49)<15||paths.some(([a,b,r])=>hypot(a-X,b-Z)<r+2.35))continue;
   if(Z>17&&abs(X)<14)continue;
   tree(X,Z,(5.3+rand()*7.2)*(Z>48?.74:1));
 }
 for(const s of [-1,1])for(const z of [16,26,36,46,56,66,76]){
   const x=s*(z===46||z===56?13.5:6.7);
   tube(x,.17,z,.22,.12,4.34,dark);tube(x,.15,z,.46,.34,.68,jade);tube(x,4.42,z,.55,.71,.3,gold);
   gem(x,5.1,z,.65,1.34,ivory,'fff0b9');tube(x,5.68,z,.78,.07,.64,jade);
   spark([x,5.09,z],lamp,8);
 }
 for(const s of [-1,1])for(let i=0;i<2;i++){
   const p=t=>[s*6.7,4.83-1.8*sin(PI*t),56+10*i+10*t];
   for(let j=0;j<12;j++){
     beam(p(j/12),p((j+1)/12),.064,dark);gem(...p(j/12),.18,.47,ivory,j%2?lamp:'ff8065');
   }
 }
 flush();
 scene.overrideMaterial=new T.MeshDepthMaterial({side:T.DoubleSide});renderer.setRenderTarget(target);
 wheel.visible=wheelLights.visible=false;for(const cabin of capsules)cabin.visible=false;
 renderer.render(scene,sun);renderer.setRenderTarget(null);scene.overrideMaterial.dispose();scene.overrideMaterial=null;
 wheel.visible=wheelLights.visible=true;for(const cabin of capsules)cabin.visible=true;
 lights(scene);
 // Guests move along the path, splitting around the fountain. Children carry balloons.
 const guests=[];
 for(let i=0;i<93;i++){
   const s=i%2?1:-1,side=rand()<.5?-1:1,phase=rand()*tau,scale=i%4===0?.73:1,shirt=pick(['d35441','ffbc42','32849b','f49b79','ffedbc','31a68b']),lane=1.1+rand()*3.4;
   const crossing=i>=58;
   const origin=crossing?(rand()-.5)*63:9+rand()*57;
   box(0,.7,0,.53,.64,.38,shirt);gem(0,1.56,0,.27,.51,'e5af7d');gem(0,1.75,-.04,.3,.36,'44302d');
   for(const v of [-1,1]){beam([v*.26,1.25,0],[v*.36,.67,.05],.21,shirt);box(v*.14,.06,v*.09,.17,.69,.22,'324353')}
   if(i%8===0){beam([.33,.94,0],[.83,3.26,0],.036,dark);gem(.83,3.73,0,.44,1.04,shirt,'ffbb83')}
   const m=flush();m.scale.setScalar(scale);guests.push({m,s,side,lane,phase,origin,crossing});
 }
 return function draw(t,night,width,yaw,pitch,x,y,z){
   uniforms.time.value=t;uniforms.night.value=night;uniforms.pixels.value=1080/width;
   const turn=t*tau/91;wheel.rotation.z=wheelLights.rotation.z=turn;
   for(let i=0;i<capsules.length;i++){const a=i*tau/60+turn;capsules[i].position.set(R*cos(a),Y+R*sin(a),0)}
   carousel.rotation.y=t*.45;swing.rotation.y=t*.75;swing.position.y=22+2.3*sin(.72*t);
   for(const {m,s,side,lane,phase,origin,crossing} of guests){
     const d=origin+s*(t-7.5)*.93;
     const offset=Math.max(0,1-((d-49)/12)**2);
     const X=crossing?d:side*(lane+6.45*offset**2),Z=crossing?19+side*lane*.56:d;
     m.position.set(X,.26+.066*abs(sin(t*5.2+phase)),Z);m.rotation.y=(s<0?PI:0)+(crossing?PI*.5:Math.atan(-side*offset*(d-49)*.179));
   }
   const a=yaw*rad,b=pitch*rad;camera.position.set(x+420*sin(a)*cos(b),y+420*sin(b),z+420*cos(a)*cos(b));camera.lookAt(x,y,z);
   camera.left=-width/2;camera.right=width/2;camera.top=width*8/9;camera.bottom=-camera.top;camera.updateProjectionMatrix();renderer.render(scene,camera);
 };
}

// Tingzi Wharf, viewed from the Yong. The waterfront points toward +Z.
// Footprints and paths: © OpenStreetMap contributors, ODbL, https://www.openstreetmap.org/way/1423783186
// Aerial views: https://www.gx.chinanews.com.cn/sh/2023-05-28/detail-ihcpswxf4323137.shtml
// Illumination, promenade and vessels: https://jxpub.nntv.cn/a/202508/11/AP68994f7c5e0ead3cefa00cf8.html
// The park and berths are compressed toward the tower. Vertical dimensions and motion are illustrative.
function marina(canvas){
 const T=THREE,renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(1080,1920,false);
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-100,100,178,-178,1,950),world=new T.Group();scene.add(world);
 const {cos,sin,PI,floor,abs,sqrt}=Math,tau=2*PI,rad=PI/180,rnd=OM.random(305),pick=a=>a[floor(rnd()*a.length)];
 const mirror=new T.WebGLRenderTarget(540,960),U={time:{value:0},span:{value:200},boat:{value:0},reflection:{value:mirror.texture}};
 const ink=new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:`attribute vec3 pigment;varying vec3 paint,p;
 void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;paint=pigment;gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`varying vec3 paint,p;
 void main(){vec3 c=paint;float h=abs(p.y);
 if(h<8.1){float d=abs(mod(p.x+6.,12.)-6.);float l=length(vec2(d,min(abs(p.z-17.4),min(abs(p.z+.8),abs(p.z+9.)))));
 c+=vec3(.42,.26,.10)*pow(max(0.,1.-l*.16),2.)*smoothstep(1.2,1.7,h);
 c+=vec3(.23,.12,.05)*(1.-smoothstep(0.,5.,abs(p.z+12.)))*step(7.,h);}
 gl_FragColor=vec4(c,1.);}`});
 const palette=new Map();function rgb(c){let a=palette.get(c);if(!a){let n=parseInt(c,16);a=[(n>>16)/255,((n>>8)&255)/255,(n&255)/255];palette.set(c,a)}return a}
 let pos=[],col=[];
 function face(p,c,s=1){const [r,g,b]=rgb(c);for(let i=1;i<p.length-1;i++)for(const q of [p[0],p[i],p[i+1]]){pos.push(q[0],q[1],q[2]);col.push(r*s,g*s,b*s)}}
 function flush(parent=world){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('pigment',new T.Float32BufferAttribute(col,3));pos=[];col=[];const m=new T.Mesh(g,ink);parent.add(m);return m}
 const center=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rect=(x,y,z,w,d)=>[[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2]];
 function skin(a,b,c,s=1){for(let i=0;i<a.length;i++){const j=(i+1)%a.length;face([a[i],a[j],b[j],b[i]],c,s*(a.length===4?[1,.66,.7,.87][i]:.84+.16*cos((i+.5)*tau/a.length+.6)))}}
 function box(x,y,z,w,h,d,c){const a=rect(x,y,z,w,d),b=rect(x,y+h,z,w,d);skin(a,b,c);face(b,c,1.03)}
 function slab(x,y,z,w,d,c){face(rect(x,y,z,w,d),c)}
 function beam(a,b,w,c){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize(),q=new T.Vector3(0,abs(v.y)>.95?0:1,abs(v.y)>.95?1:0).cross(v).normalize().multiplyScalar(w*.64),p=v.clone().cross(q),ring=[q,p,q.clone().negate(),p.clone().negate()];skin(ring.map(d=>A.clone().add(d).toArray()),ring.map(d=>B.clone().add(d).toArray()),c)}
 const loop=(x,y,z,r,n=10,theta=0)=>Array.from({length:n},(_,i)=>[x+r*sin(tau*i/n+theta),y,z+r*cos(tau*i/n+theta)]);
 function drum(x,y,z,r,R,h,c,n=10){let a=loop(x,y,z,r,n),b=loop(x,y+h,z,R,n);skin(a,b,c);face(b,c,1.09)}
 const ivory='fff0cf',cream='f1cf9d',gold='ffcc64',glow='fff7b1',stone='b48b78',bronze='735069',blue='354168',dark='202b49',night='132341',red='ce4e40',aqua='9aeafe';
 const lamps=[],lightTint=[],radii=[];
 function lamp(x,y,z,r,c='ffac48'){lamps.push(x,y,z);lightTint.push(...rgb(c));radii.push(r)}
 function halo(parent){const g=new T.BufferGeometry();for(const [key,arr,n] of [['position',lamps,3],['colorGlow',lightTint,3],['radius',radii,1]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n));lamps.length=lightTint.length=radii.length=0;
 const mat=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:U,vertexShader:`attribute float radius;attribute vec3 colorGlow;uniform float span;varying vec3 v;
 void main(){v=colorGlow;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.001;gl_PointSize=clamp(radius*1080./span,3.,142.);}`,
 fragmentShader:`varying vec3 v;void main(){float r=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-r);gl_FragColor=vec4(v,.4*a*a);}`});parent.add(new T.Points(g,mat))}
 // Cut block and two terraced promenades, including the red switchback stairs.
 for(const [y,h,c] of [[-10.6,1.2,'19213c'],[-9.4,5.8,'5c4762'],[-3.6,.35,'b68068'],[-3.25,3.24,'263556']])box(0,y,0,150,h,150,c);
 const base=flush(scene);
 box(0,0,-27.5,150,1.94,95,'655f75');box(0,1.94,-36,150,2.42,77,'645165');box(0,4.36,-41,150,3.64,67,'74596b');
 for(const [y,z,d,c] of [[1.95,11.25,17.5,'6a6375'],[4.37,-2.5,10,'746677'],[8.01,-41,67,'817484']]){
 slab(0,y,z,150,d,c);for(let i=-74;i<75;i+=2)slab(i,y+.006,z,.027,d,'544f69');for(let j=z-d/2+1;j<z+d/2;j+=1.5)slab(0,y+.009,j,150,.025,'544f69');
 for(const [offset,h,color] of [[.14,.22,cream],[.38,.105,glow],[.59,.23,bronze]])box(0,y-offset,z+d/2,150,h,.22,color);
 if(y>3)for(let i=-74;i<=74;i+=4)box(i,y-2.42,z+d/2+.03,.32,2.05,.25,'b18475');
 }
 function railing(a,b,count,c='c89d71',light=glow){const lift=(p,h)=>[p[0],p[1]+h,p[2]];for(let i=0;i<=count;i++){const p=center(a,b,i/count);beam(p,lift(p,1),.097,c)}for(let h of [.38,.68,1])beam(lift(a,h),lift(b,h),h===1?.115:.076,h===1?light:c)}
 for(const s of [-1,1]){
 for(let i=0;i<19;i++)box(19*s,4.37,-1.35-i*.34,5,(i+1)*.192,.356,i%2?stone:'d7a174');
 for(let i=0;i<14;i++)box((19-i*.36)*s,1.95,4.45,.37,(14-i)*.173,3.8,'d49c70');
 for(const k of [-1,1]){railing([19*s+2.48*k,4.4,-1.2],[19*s+2.48*k,8.1,-7.7],14,bronze,gold);const a=[19.2*s,4.38,4.45+k*1.87],b=[14*s,1.96,4.45+k*1.87];railing(a,b,10,red,'ff7047');beam(a,b,.34,'fc5f39')}
 for(const [a,b] of [[0,16.25],[21.75,74.8]])railing([a*s,8.07,-7.8],[b*s,8.07,-7.8],Math.ceil((b-a)/1.15));
 for(const [a,b] of [[0,16.2],[21.8,74.8]])railing([a*s,4.41,2.3],[b*s,4.41,2.3],Math.ceil((b-a)/1.2));
 }
 for(const [a,b] of [[-75,-57],[-53,-21],[-17,75]])railing([a,2,19.73],[b,2,19.73],b-a,'77849c',ivory);
 function lamppost(x,y,z){drum(x,y,z,.22,.14,.7,dark,6);drum(x,y+.7,z,.098,.064,2.56,dark,6);drum(x,y+3.23,z,.18,.34,.63,glow,6);drum(x,y+3.86,z,.42,.03,.27,night,6);lamp(x,y+3.5,z,5)}
 for(let x=-72;x<=72;x+=12){lamppost(x,1.97,17.4);lamppost(x,4.39,-.8);lamppost(x,8.06,-9)}
 for(let x=-71;x<=71;x+=3){box(x,1.13,20.05,.7,.28,.22,glow);lamp(x,1.23,20.25,2.8)}
 flush();
 // Each elevation has its own (horizontal, height, outward) coordinate frame.
 function front(x,z,side){const a=side*PI/2;return (u,y,d=0)=>[x+u*cos(a)+d*sin(a),y,z-u*sin(a)+d*cos(a)]}
 function panel(f,u,y,d,w,h,c){face([f(u-w/2,y,d),f(u+w/2,y,d),f(u+w/2,y+h,d),f(u-w/2,y+h,d)],c)}
 function windowArch(f,u,y,w,h,pointed=false,glass=night,frame=cream){
 const r=w*.5,spring=y+h-(pointed?w*.81:r),path=R=>{
 const p=[f(u-R,y,.085+R*.02)];for(let j=0;j<=12;j++){const a=PI*j/12;const dx=pointed?R*(j/6-1):-R*cos(a),dh=pointed?R*1.62*Math.pow(1-abs(dx)/R,.65):R*sin(a);p.push(f(u+dx,spring+dh,.085+R*.02))}p.push(f(u+R,y,.085+R*.02));return p};
 const p=path(r),q=path(r+.16);face(p,glass);for(let i=1;i<p.length;i++)face([p[i-1],q[i-1],q[i],p[i]],frame,i%3===0?.84:1);
 panel(f,u,y,.16,.077,h-.04,bronze);panel(f,u,spring,.16,w,.088,bronze);panel(f,u,y-.15,.16,w+.55,.17,frame);
 if(w>1.2){for(let k of [-1,1])panel(f,u+k*w*.25,y,.16,.06,spring-y,bronze);panel(f,u,y+(spring-y)*.53,.16,w,.074,bronze);for(let k of [-1,1])beam(f(u,spring,.17),f(u+k*.7*r,spring+(pointed?.72:.7)*r,.17),.07,bronze)}
 }
 function cornice(x,y,z,w,d){for(const [Y,e,h,c] of [[-.61,.15,.36,stone],[-.27,.51,.26,cream],[0,.69,.13,glow],[.14,.3,.12,bronze]])box(x,y+Y,z,w+e,h,d+e,c)}
 function hip(x,y,z,w,d,h,c=red){const a=rect(x,y,z,w,d),b=rect(x,y+h,z,Math.max(.12,w-d),.1);skin(a,b,c);for(let i=0;i<4;i++)beam(a[i],b[i],.13,'fa955a');beam(b[0],b[1],.14,gold);box(x,y-.19,z,w,.19,d,gold)}
 // Main arcade, five portals. The real tower has lancets in place of clock faces.
 const tz=-20;
 box(0,8.02,tz,26,8.12,12,'d39d76');cornice(0,16.16,tz,26,12);
 for(let k=0;k<4;k++){
 const f=front(...[[0,-14],[13,tz],[0,-26],[-13,tz]][k],k),n=k%2?2:5,bay=(k%2?12:26)/n;
 for(let j=0;j<n;j++){
 const u=(j-(n-1)/2)*bay;windowArch(f,u,8.1,3.63,6.12,false,j%2?'523e50':'292943',ivory);
 for(let i=-1;i<=1;i++){
 const v=u+i*.91;panel(f,v,8.12,.19,.81,2.62,i===0?'a35d4d':'774456');
 panel(f,v,8.86,.2,.65,1.67,i===0?'ffc587':'ae6064');
 panel(f,v,8.23,.2,.63,.51,'562e42');panel(f,v,8.86,.22,.044,1.66,bronze);panel(f,v,9.93,.23,.67,.054,bronze);
 }
 panel(f,u,10.75,.22,2.93,.13,gold);
 panel(f,u,14.12,.22,.55,.86,ivory);panel(f,u,14.97,.23,3.82,.114,glow);
 }
 for(let j=0;j<=n;j++){
 const u=(j-n/2)*bay;for(const [y,h,w,c] of [[8.05,.85,1.06,cream],[8.9,5.18,.62,ivory],[14.08,.53,.95,cream],[14.61,.16,1.1,glow]]){const [X,,Z]=f(u,y,.2);box(X,y,Z,k%2?.43:w,h,k%2?w:.43,c)}
 lamp(...f(u,14.7,.8),4.4);
 }
 }
 for(let k=0;k<2;k++){
 const y=16.42+7.35*k;box(0,y,tz,9.5,7.36,9.5,'e0d5ce');cornice(0,y+7.13,tz,9.66,9.66);
 for(let j=0;j<4;j++){
 const f=front(...[[0,tz+4.75],[4.75,tz],[0,tz-4.75],[-4.75,tz]][j],j);
 windowArch(f,0,y+.18,2.84,5.52,false,'272b4a',ivory);for(const s of [-1,1]){
 panel(f,3.13*s,y,.14,1.01,6.52,'d4b9a5');panel(f,3.13*s,y,.18,.64,6.54,'fff3d4');
 for(const level of [.27,5.98])panel(f,3.13*s,y+level,.21,.98,.26,cream);
 panel(f,2.27*s,y+.3,.16,.07,5.92,'ae8d91');
 }
 for(let row=0;row<7;row++)panel(f,0,y+.37+row*.49,.2,2.7,.062,'705974');
 for(let i=-4;i<=4;i++)panel(f,i*.85,y+6.38,.25,.32,.21,ivory);
 }
 }
 function steeple(x,z,y,w,h,tip,main){
 const half=w*.5;
 box(x,y,z,w,h,w,main?'d7d9ed':'ebe2e0');cornice(x,y+.34,z,w,w);
 for(let k=0;k<4;k++){
 const f=front(...[[x,z+half],[x+half,z],[x,z-half],[x-half,z]][k],k);
 for(const s of [-1,1]){
 const u=s*w*.198;
 windowArch(f,u,y+1,w*.231,h*.58,true,main?'828bb3':'69c8e3',ivory);
 face([f(u-w*.195,y+h-.08,.16),f(u+w*.195,y+h-.08,.16),f(u,y+h+w*.29,.16)],'edf2fe');
 for(let p of [-1,1])beam(f(u+p*w*.19,y+h,.24),f(u,y+h+w*.29,.24),.145,ivory);
 face(Array.from({length:12},(_,i)=>f(u+w*.058*sin(i*tau/12),y+h*.86+w*.058*cos(i*tau/12),.24)),'71a1bb');
 }
 panel(f,0,y+.7,.16,.21,h-.5,ivory);
 }
 for(const a of [-1,1])for(const b of [-1,1]){
 const X=x+a*(half-.12),Z=z+b*(half-.12),base=main?16.5:y,H=y+h-base,sw=w*.131;
 box(X,base,Z,sw,H,sw,'5a516e');box(X+a*sw*.37,base,Z+b*sw*.38,sw*.3,H,sw*.3,'83748a');
 for(let j=0;j<H;j+=1.06)box(X,base+j,Z,sw+.022,.084,sw+.022,'ad94a2');
 for(const L of main?[23.5,30.9,y+h-.24]:[y+h-.24])box(X,L,Z,sw+.3,.26,sw+.3,ivory);
 const p=[X,y+h+w*.54,Z];skin(rect(X,y+h,Z,sw*1.12,sw*1.12),Array(4).fill(p),'504869');beam(p,[X,p[1]+.52,Z],.085,glow);
 }
 const a=loop(x,y+h-.01,z,w*.548,8,PI/8),p=[x,y+h+tip,z];
 for(let j=0;j<a.length;j++){face([a[j],a[(j+1)%8],p],['c64b46','a23c4a','80374a','a3434f','94334a','b74945','ec6951','ef7054'][j]);beam(a[j],p,w*.012,'ff9866')}
 drum(x,p[1],z,.128,.03,.91,gold,6);lamp(x,p[1]+.88,z,2.05);
 }
 steeple(0,tz,31.22,9.5,9.87,18,true);for(const s of [-1,1])steeple(s*9.1,tz,16.49,5.43,6.52,10,false);
 flush();
 // Red hipped roofs and colonnaded shops behind the market. The theatre is to the right.
 function hall(x,z,w,d,n,floors,base=8.04,roof=true){
 const h=5.16*floors;box(x,base,z,w,h,d,pick(['caa48d','bf8a76','cb9a85']));
 for(let i=0;i<floors;i++){
 const y=base+i*5.16;cornice(x,y+5.03,z,w,d);
 for(const k of [0,1,3]){const f=front(...[[x,z+d/2],[x+w/2,z],[],[x-w/2,z]][k],k),N=k?Math.max(2,Math.round(d/4)):n,bay=(k?d:w)/N;
 for(let j=0;j<N;j++){
 const u=(j-(N-1)/2)*bay;windowArch(f,u,y+.4,bay*.62,3.56,false,pick([night,'9b5a59','f8b058','343654','ffcb78','284162']),cream);
 panel(f,u-bay/2,y,.19,.38,4.67,ivory);
 if(i===0){const p=f(u,y+3.36,.2);lamp(...p,3);if(k===0){const c=pick(['d35748','267069','ca624d']);for(let a=0;a<7;a++){const v=u+(a-3)*bay*.12;face([f(v-.061*bay,y+3.45,.23),f(v+.061*bay,y+3.45,.23),f(v+.061*bay,y+2.89,1.41),f(v-.061*bay,y+2.89,1.41)],a%2?ivory:c)}}}
 }} }
 if(roof)hip(x,base+h+.24,z,w+.5,d+.5,4.1,'a84947');else{slab(x,base+h+.31,z,w,d,blue);for(let i=-1;i<=1;i++)box(x+i*4,base+h+.32,z,3,.9,2.5,'72728a')}
 }
 hall(-39,-56,42,16,11,2);hall(-10,-53,12,14,3,2);hall(9,-52,17,14,4,2);hall(-39,-33,31,10,8,2,8.04,false);
 hall(45,-43,41,30,9,3,8.04,false);hall(45,-28,22,12,5,3);hall(45,-46,26,20,6,4);
 for(let i=-2;i<=2;i++)box(45+i*4.2,8.1,-21.52,.73,10.08,1.04,ivory);
 const gable=front(45,-20.95,0);face([gable(-11,18.4),gable(11,18.4),gable(0,22.3)],stone);for(const s of [-1,1])beam(gable(11*s,18.4,.1),gable(0,22.3,.1),.32,cream);
 // Circular waterside colonnade with blue-grey cupola.
 const rx=-63,rz=-21;drum(rx,8.04,rz,8.32,8.32,6.2,'424563',24);
 for(let j=0;j<20;j++){const a=j*tau/20,x=rx+9.3*sin(a),z=rz+9.3*cos(a);drum(x,8.05,z,.33,.28,6.52,ivory,7);drum(x,8.05,z,.55,.55,.74,cream,7);lamp(x,8.9,z,3)}
 drum(rx,14.1,rz,10,10,.62,cream,32);drum(rx,14.72,rz,10.05,10.05,.2,glow,32);
 for(let i=0;i<9;i++)drum(rx,14.93+6*sin(i*PI/18),rz,9.8*cos(i*PI/18),9.8*cos((i+1)*PI/18),6*(sin((i+1)*PI/18)-sin(i*PI/18)),i<3?'526786':'688399',24);
 for(let i=0;i<24;i++){const a=i*tau/24;let p;for(let j=0;j<=8;j++){const r=9.87*cos(j*PI/16),q=[rx+r*sin(a),15+6*sin(j*PI/16),rz+r*cos(a)];if(p)beam(p,q,.08,gold);p=q}}
 drum(rx,20.9,rz,.57,.12,1.7,glow,8);
 flush();
 function festoon(a,b,n,drop){
 const point=i=>{let p=center(a,b,i/n);p[1]-=4*drop*(i/n)*(1-i/n);return p};
 for(let i=1;i<=n;i++){let p=point(i);beam(point(i-1),p,.04,bronze);box(p[0],p[1]-.16,p[2],.128,.18,.128,glow);if(i%3===0)lamp(...p,1.64)}
 }
 function stall(x,y,z){
 const c=pick(['d04e3f','29837a','d76451','4774a0','d88c42']);
 box(x,y,z,3.36,.95,2,c);box(x,y+.96,z,3.6,.11,2.2,glow);
 for(let a of [-1,1])for(let b of [-1,1])box(x+a*1.61,y+1,z+b*.85,.086,1.58,.086,cream);
 for(let j=-4;j<=4;j++)for(let s of [-1,1]){
 const X=x+j*.412;face([[X-.206,y+2.54,z+1.23*s],[X+.206,y+2.54,z+1.23*s],[X+.206,y+3.22,z],[X-.206,y+3.22,z]],j%2?c:cream);
 box(X,y+2.26,z+1.23*s,.412,.28,.07,j%2?c:ivory)}
 for(let i=-3;i<=3;i++)box(x+i*.43,y+1.08,z+.43,.36,.23,.4,pick([red,gold,ivory,'78b68b']));lamp(x,y+1.91,z+.94,5);
 }
 for(let i=0;i<8;i++){stall(-50+i*4.35,8.06,-24.5);stall(-50+i*4.35,8.06,-15)}
 for(let x=-50;x<-15;x+=6){for(const z of [-26,-14])box(x,8.04,z,.11,5.8,.11,dark);festoon([x,13.78,-26],[x,13.78,-14],16,1.1)}
 for(let i=-3;i<=3;i++)stall(i*4.5,8.05,-37);
 for(let i=0;i<5;i++)stall(24+i*4.2,8.05,-14.75);
 // River lawn with radial strings of lights and small flowering trees.
 for(const [x,w] of [[-51,44],[-27,12],[0,22],[41.5,55]]){
 box(x,1.97,7.12,w,.18,7.6,'235950');for(let i=0;i<w;i++)box(x-w/2+.5+i,2.15,3.86,.97,.44+rnd()*.5,.97,pick(['387352','628247','4d8048']));
 }
 function crown(x,y,z,r,h,c){
 const a=rnd()*tau;let p=loop(x,y-h*.69,z,.3*r,7,a);
 for(const [R,H,S] of [[.92,-.28,.65],[.97,.28,.96],[.42,.81,1.18]]){const q=loop(x,y+H*h,z,R*r,7,a+H*.32);for(const v of q)v[1]+=rnd()*.22*h;skin(p,q,c,S);p=q}face(p,c,1.11)
 }
 function tree(x,y,z,h){
 const c=pick(['367a64','237064','2c6d64','548150','417d53','275663','487352']),r=.315*h;
 drum(x,y,z,.195,.12,h*.65,'47374b',7);crown(x,y+h*.72,z,r,h*.36,c);
 for(let i=0;i<3;i++){let a=2.1*i+x;const X=x+.65*r*sin(a),Z=z+.65*r*cos(a);beam([x,y+h*.3,z],[X,y+h*.67,Z],.14,'493a47');crown(X,y+h*(.57+.13*rnd()),Z,r*.67,h*.246,c)}
 }
 for(let i=-70;i<74;i+=4.6)for(let z of [-71,-66])tree(i,8.06,z+rnd()*2,6+rnd()*8);
 for(let s of [-1,1])for(let j=0;j<12;j++)tree(s*(69+rnd()*3.1),8.06,-62+j*3.6,5+rnd()*6);
 for(let i=-70;i<=70;i+=5.8)if(abs(i)>21&&abs(i-35)>9)tree(i,2.16,6.97,4.3+rnd()*3.5);
 for(let i=0;i<75;i++)crown(-10.95+i*.298,2.53+rnd()*.27,4.81+rnd()*.8,.48,.46,pick(['de604e','fc9474','a7a046','5e9e72']));
 for(let x of [-9.35,9.35]){
 tree(x,2.16,8.26,5.4);
 for(let i=0;i<10;i++){const a=i*.628;crown(x+1.11*sin(a),2.49,8.25+1.15*cos(a),.51,.49,pick(['8b9c51','6f9b63','538662']))}
 }
 for(const s of [-1,1]){
 slab(16.84*s,2.166,7.07,5.76,7.59,'9d7c79');
 for(let j=0;j<8;j++)slab(16.84*s,2.172,3.67+j*.94,5.76,.044,bronze);
 }
 for(const x of [-5,-2.5,0,2.5,5]){box(x,2.15,7.8,.145,2.41,.145,dark);if(x<5)festoon([x,4.57,7.8],[x+2.5,4.57,7.8],5,.47)}
 for(const x of [35,-38]){box(x,2.13,7,.16,7.45,.16,bronze);for(let j=0;j<10;j++){let a=tau*j/10;const p=[x+8.7*sin(a),4.74,7+3.6*cos(a)];beam([p[0],2.16,p[2]],p,.1,bronze);festoon([x,9.6,7],p,13,.85)}}
 for(let x=-70;x<74;x+=9)if(abs(x)>22&&abs(x+55)>3){
 for(let j=0;j<4;j++)box(x,2.46,16.22+j*.132,2.2,.1,.11,'b07050');
 for(let s of [-1,1])box(x+.83*s,1.96,16.42,.12,.52,.51,dark);box(x,2.73,16.13,2.2,.39,.12,stone)}
 flush();
 // Pontoon on the left, roofed boarding platform on the right.
 for(const x of [-55,-19]){
 for(let j=0;j<12;j++)box(x,1.93-j*.079,20.33+j*.67,3.6,.11,.683,'a77c66');
 for(let s of [-1,1])railing([x+s*1.76,2,20],[x+s*1.76,1.16,28],9,cream,glow)}
 box(-37,.02,30.1,49,.94,5.3,'39465a');box(-37,.97,30.1,49,.18,5.33,'bf8d69');
 for(let j=0;j<63;j++)slab(-61+j*.77,1.16,30.1,.033,5.32,bronze);
 for(let x=-60;x<-10;x+=4){box(x,.55,32.82,.47,.27,.15,gold);drum(x,1.15,32.38,.18,.18,.39,night,8);lamp(x,.82,33,2.6)}
 for(let j=0;j<5;j++){
 const x=-58+j*6;box(x,.1,35.4,.86,.94,5.4,stone);box(x,.9,35.4,.94,.15,5.4,'c89465');
 if(j===4)break;
 const boatColor=pick([red,ivory,'449fb7']);const hull=loop(x+3,.15,35.97,1.12,10);for(const p of hull)p[2]=35.97+2.15*(p[2]-35.97);const deck=hull.map(([a,b,c])=>[a,.85,c]);skin(hull,deck,boatColor);face(deck,ivory);box(x+3,.86,36,1.67,.32,2.53,blue);box(x+3,1.2,35.66,1.8,.5,1.16,'65859f');box(x+3,1.72,35.66,1.9,.14,1.2,ivory);
 }
 const dock=47;box(dock,0,25,38,1.48,11,blue);box(dock,1.49,25,38,.47,11,stone);box(dock,1.93,25,38,.12,11.1,ivory);
 for(let i=0;i<8;i++)for(let s of [-1,1])box(dock-14+i*4,2.04,25+s*3.35,.21,3.9,.21,cream);
 for(let j=0;j<3;j++)box(dock,5.96+j*.23,25,32-j*.4,.27,8.62-j*.7,[aqua,'356570','368889'][j]);
 railing([28,2.08,30.33],[66,2.08,30.33],40,cream,aqua);
 flush();halo(world);
 // Walk cycles have independent phases. Legs and sleeves swing from the hips and shoulders.
 const guests=[];
 function guest(x,y,z,speed,standing=false){
 const phase=tau*rnd(),scale=.77+.31*rnd(),shirt=pick(['e84845','c7dfd3','fabc58','fff0d8','569faf','ee8367','ae8eba','9383b9','ffc13d']),skinTone=pick(['eeb18a','f5c99d','d79671']),pants=pick([night,'444469','374363','8a5246']),hair=pick([night,'38283c','553643']);
 const group=new T.Group();world.add(group);group.scale.setScalar(scale);
 box(0,.73,0,.46,.64,.305,shirt);box(0,1.38,0,.34,.345,.325,skinTone);box(0,1.64,-.02,.38,.18,.369,hair);box(0,1.53,-.162,.37,.22,.116,hair);
 if(rnd()<.33)box(0,1.4,-.2,.38,.39,.159,hair);
 if(rnd()<.24){box(0,.88,-.218,.36,.43,.195,bronze);box(0,1.13,-.235,.37,.08,.206,stone)}
 flush(group);const legs=[],arms=[];
 for(const s of [-1,1]){
 box(0,-.66,0,.166,.69,.227,pants);box(0,-.73,.036,.18,.1,.29,ivory);const leg=flush(group);leg.position.set(s*.127,.75,0);legs.push(leg);
 box(0,-.293,0,.137,.332,.19,shirt);box(0,-.613,.054,.124,.32,.14,skinTone);const arm=flush(group);arm.position.set(s*.299,1.306,0);arms.push(arm)}
 const q=loop(0,.011,0,.45,9);for(let p of q)p[2]*=.54;face(q,'43415b');flush(group);
 group.rotation.y=standing?phase*.44-1.2:speed>0?PI/2:-PI/2;
 guests.push({x,y,z,v:speed,phase,group,legs,arms});
 }
 for(const [y,Z,n,range] of [[1.98,12.1,46,3.2],[1.98,18.21,21,.73],[4.41,.21,28,1.52],[8.06,-12.64,42,2.42],[8.06,-21.65,20,3.93],[2.08,23,14,6]]){
 for(let i=0;i<n;i++){
 const still=Z>17||rnd()<.27,speed=still?0:(i%2?1:-1)*(.69+rnd()*.6),x=Z>20?31+rnd()*31:Z<-20?-49+i*1.69:-64+i*128/n;
 if(Z===18.21&&(abs(abs(x)-19)<4||abs(x+55)<3))continue;
 guest(x,y,Z+rnd()*range,speed,still)}
 }
 // The night cruise has two enclosed passenger decks, an observation deck and a swept bow.
 const ferry=new T.Group();world.add(ferry);
 function hull(y,x1,x2,w){
 return [[x1,y,w*.78],[x1+.72,y,w],[x2-4,y,w],[x2-1.12,y,w*.58],[x2,y,0],[x2-1.12,y,-w*.58],[x2-4,y,-w],[x1+.72,y,-w],[x1,y,-w*.78]];
 }
 let bottom=hull(.03,-12.2,12.1,3.13);
 for(const [y,bow,w,c] of [[.5,12.48,3.31,'293e68'],[.66,12.62,3.4,aqua],[1.68,13.52,3.66,'a2bccc'],[1.89,13.67,3.7,ivory]]){
 const top=hull(y,-12.2,bow,w);skin(bottom,top,c);face(top,c);bottom=top}
 for(const [y,x1,x2,w,h] of [[1.9,-11.4,9.74,3.23,2.48],[4.52,-9.74,8.17,2.93,2.24]]){
 const W=x2-x1,X=(x1+x2)/2;
 box(X,y,0,W,h,w*2,'29445d');box(X,y,0,W+.06,.44,w*2+.08,'d7dfe6');
 for(let s of [-1,1]){
 for(let j=0;j<11;j++){
 const x=x1+(j+.5)*W/11;box(x,y+.53,s*(w+.036),W/11-.17,h-1,.065,pick(['ffd98b','fff0bf','ffd084','99d7f0']));
 box(x-.23,y+.53,s*(w+.08),.063,h-1,.061,'9d765b');
 }
 for(let j=0;j<3;j++)box(x2+.04,y+.53,s*(.50+j*.9),.07,h-1,.77,aqua);
 for(const a of [x1,x2])box(a,y,s*(w+.15),.16,h,.16,aqua);
 for(let x=x1;x<x2;x+=3)lamp(x,y+h,s*(w+.34),2.6,'5cceff');
 box(X,y+.17,s*(w+.106),W,.12,.07,'3b91de');
 }
 box(X,y+h-.35,0,W+.84,.34,w*2+.55,'e4cbad');box(X,y+h-.18,0,W+.93,.15,w*2+.65,aqua);box(X,y+h,0,W+.7,.15,w*2+.44,'447d9c');
 }
 for(const s of [-1,1]){
 railing([-10,6.98,s*2.98],[8.32,6.98,s*2.98],14,ivory,aqua);
 railing([8.49,1.94,s*3.27],[12.5,1.94,s*1.59],5,ivory,aqua);
 for(let i=0;i<7;i++)box(-10+i*3,1.04,s*3.61,.43,.97,.33,night);
 for(let i=0;i<6;i++){const x=-8+i*1.94;box(x,6.91,1.54*s,.46,.91,.46,pick([gold,red,ivory,'398caf']));box(x,7.81,1.54*s,.38,.41,.38,cream);box(x,8.11,1.54*s,.41,.22,.41,night)}
 for(let x of [-8,-2,3])box(x,6.8,s*2.14,.104,2.18,.104,ivory);
 }
 box(-2.41,8.94,0,13,.22,5,aqua);box(-2.41,9.16,0,12.8,.16,4.85,'4275a2');box(5.52,6.95,0,3.18,1.83,4.87,'28486a');
 for(let s of [-1,1]){
 for(let j=0;j<3;j++)box(4.56+j*.93,7.47,s*2.46,.79,.88,.065,'7bc7e7');
 box(5.52,7.11,s*2.46,3.18,.24,.09,ivory);
 for(let X of [-9,6]){
 const f=front(X,s*3.58,s===1?0:2);
 for(let i=0;i<16;i++){
 const point=(j,r)=>f(r*sin(j*PI/8),2.52+r*cos(j*PI/8),.071);
 face([point(i,.22),point(i,.42),point(i+1,.42),point(i+1,.22)],i%4<2?'ff6433':ivory);
 }
 }
 }
 for(let X of [-6.7,-4.9]){box(X,9.33,0,1.28,.42,1.32,'81a0b4');drum(X,9.76,0,.54,.54,.091,blue,12)}
 box(5.52,8.67,0,3.49,.25,5.21,ivory);box(5.52,8.89,0,3.55,.15,5.24,aqua);box(5.35,9.01,0,.12,2.14,.12,ivory);
 box(5.35,10.52,0,1.55,.13,.13,ivory);lamp(5.35,11.16,0,2.19,'ff7755');box(5.35,11.15,0,.23,.22,.24,'ff4c35');
 flush(ferry);halo(ferry);
 // Mirror the actual geometry through the water plane. Distort the reflection with short broken ripples.
 const water=new T.Mesh(new T.PlaneGeometry(150,55),new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,
 vertexShader:`varying vec2 p;void main(){vec4 a=modelMatrix*vec4(position,1.);p=a.xz;gl_Position=projectionMatrix*viewMatrix*a;}`,
 fragmentShader:`uniform float time,boat,span;uniform sampler2D reflection;varying vec2 p;
 float rand(vec2 a){vec3 p3=fract(vec3(a.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float noise(vec2 x){vec2 u=fract(x);u=u*u*(3.-2.*u);vec2 a=floor(x);return mix(mix(rand(a),rand(a+vec2(1,0)),u.x),mix(rand(a+vec2(0,1)),rand(a+vec2(1,1)),u.x),u.y);}
 void main(){vec2 uv=gl_FragCoord.xy/vec2(1080.,1920.);
 float t=time,x=p.x,z=p.y;
 float w=noise(vec2(.52*x+.61*t,z*5.1-.76*t))-.5;
 float wave=noise(vec2(.31*x-.32*t,z*1.43+t))-.5;
 float line=noise(vec2(.48*x-.6*t,z*6.7+t*.62));
 vec2 offset=vec2(w*2.5+wave*1.6,wave*.71+w*.76)/span;
 vec4 image=texture2D(reflection,uv+offset);
 vec3 river=mix(vec3(.08,.25,.36),vec3(.058,.158,.298),smoothstep(20.,74.,z));
 river+=vec3(.029,.064,.092)*(w+wave);
 vec3 paint=mix(river,image.rgb*vec3(.97,.91,.81),image.a*clamp(.63+w*.55+.3*wave,.2,.88));
 float d=length(vec2(abs(mod(x+6.,12.)-6.)+1.7*w,(z-20.)*.12));paint+=vec3(1.,.61,.19)*max(0.,1.-d*.26)*(.2+.6*line);
 float dx=x-boat,dz=abs(z-47.);float wake=dz-3.65-max(0.,-dx-6.)*.24;
 float trails=(1.-smoothstep(.0,1.35,abs(wake+w*.69)))*(1.-smoothstep(-8.,8.,dx))*smoothstep(-32.,-10.,dx);
 float bow=(1.-smoothstep(.0,.69,abs(dz-3.6+max(0.,dx-9.)*.77+w*.54)))*smoothstep(-11.,6.,dx)*(1.-smoothstep(12.,14.,dx));
 paint+=vec3(.46,.84,.94)*(trails+bow)*(.46+line);
 paint+=vec3(.2,.59,.77)*max(0.,1.-abs(dx)*.061)*max(0.,1.-abs(dz-4.)*.125)*line;
 paint+=vec3(.24,.46,.49)*smoothstep(.79,.99,line);
 gl_FragColor=vec4(paint,1.);}`}));
 water.rotation.x=-PI/2;water.position.set(0,0,47.5);scene.add(water);
 return (t,span,yaw,pitch,x,y,z)=>{
 U.span.value=span;U.time.value=t;U.boat.value=-33+4.27*t;
 ferry.position.set(U.boat.value,.065+.057*sin(t*2),47);ferry.rotation.x=.012*sin(t*2.3);ferry.rotation.z=.004*cos(t*1.85);
 for(const g of guests){
 const phase=g.phase+t*5.36,walk=g.v===0?0:sin(phase);
 g.group.position.set(g.x+g.v*(t-7),g.y+.036*abs(walk),g.z);
 for(let j=0;j<2;j++){g.arms[j].rotation.x=(j?1:-1)*walk*.42-.11;g.legs[j].rotation.x=(j?-1:1)*walk*.48}
 }
 const a=yaw*rad,b=pitch*rad;cam.position.set(x+520*sin(a)*cos(b),y+520*sin(b),z+520*cos(a)*cos(b));cam.lookAt(x,y,z);cam.left=-span*.5;cam.right=span*.5;cam.top=span*8/9;cam.bottom=-cam.top;cam.updateProjectionMatrix();
 world.scale.y=-1;water.visible=base.visible=false;renderer.setRenderTarget(mirror);renderer.render(scene,cam);
 world.scale.y=1;water.visible=base.visible=true;renderer.setRenderTarget(null);renderer.render(scene,cam);
 };
}

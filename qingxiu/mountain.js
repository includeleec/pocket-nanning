// Qingxiu summit. One metre per unit, Y up and north along -Z.
function mountain(canvas){
 const T=THREE,{sin,cos,PI,hypot,min,max,abs,floor}=Math, tau=2*PI, rnd=OM.random(728),pick=a=>a[floor(rnd()*a.length)];
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(1080,1920,false);
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-90,90,160,-160,1,900);
 const sun=new T.OrthographicCamera(-134,134,134,-134,1,600);sun.position.set(170,194,-112);sun.lookAt(0,-10,0);sun.updateMatrixWorld();
 const depth=new T.WebGLRenderTarget(3072,3072,{depthTexture:new T.DepthTexture(3072,3072)});
 const uni={light:{value:depth.depthTexture},projection:{value:new T.Matrix4().multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)},time:{value:0}};
 const ink=new T.ShaderMaterial({side:T.DoubleSide,uniforms:uni,vertexShader:`attribute vec3 paint;varying vec3 tint,P,S;uniform mat4 projection;
 void main(){vec4 p=modelMatrix*vec4(position,1.); tint=paint; P=p.xyz; S=(projection*p).xyz*.5+.5;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 tint,P,S;uniform sampler2D light;uniform float time;
 void main(){float sh=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)sh+=step(texture2D(light,S.xy+vec2(float(i),float(j))/3072.).r,S.z-.00027);
 vec3 c=tint*mix(vec3(1.06,1.01,.95),vec3(.62,.73,.8),sh/9.);
 float fade=1.-smoothstep(.1,6.,time);float air=clamp((12.-P.y)*.007,0.,.28);
 float haze=.05+.09*fade+air*(1.-smoothstep(30.,50.,-P.y));
 c=mix(c,vec3(.74,.87,.81),haze);gl_FragColor=vec4(c,1.);}`});
 let pts=[],paint=[];const colors=new Map();
 function face(p,col,k=1){let c=colors.get(col);if(!c){let v=parseInt(col,16);c=[(v>>16)/255,((v>>8)&255)/255,(v&255)/255];colors.set(col,c)}
 for(let i=1;i<p.length-1;i++)for(const q of [p[0],p[i],p[i+1]]){pts.push(...q);paint.push(c[0]*k,c[1]*k,c[2]*k)}}
 function mesh(){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('paint',new T.Float32BufferAttribute(paint,3));pts=[];paint=[];const m=new T.Mesh(g,ink);scene.add(m);return m}
 const lerp=(a,b,t)=>a+(b-a)*t,between=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
 function rod(a,b,w,c){const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u).normalize(),side=new T.Vector3(0,abs(d.y)>.93?0:1,abs(d.y)>.93?1:0).cross(d).normalize().multiplyScalar(w/2),up=d.clone().cross(side),r=[side,up,side.clone().negate(),up.clone().negate()];const at=(q,i)=>q.clone().add(r[i%4]).toArray();for(let i=0;i<4;i++)face([at(u,i),at(u,i+1),at(v,i+1),at(v,i)],c,i===1?.72:1)}
 const ring=(x,z,r,y,n=8,offset=PI/8)=>Array.from({length:n},(_,i)=>[x+r*sin(i*tau/n+offset),y,z+r*cos(i*tau/n+offset)]);
 function skin(p,q,c,k=1){for(let i=0;i<p.length;i++){const j=(i+1)%p.length;face([p[i],p[j],q[j],q[i]],c,k*(.85+.17*sin((i+.5)*tau/p.length+1.1)))}}
 function drum(r,R,h,H,c,x=0,z=0,n=8){const a=ring(x,z,r,h,n),b=ring(x,z,R,H,n);skin(a,b,c);face(b,c)}
 const pix=new Uint16Array(Uint8Array.from(atob(terrain.height),x=>x.charCodeAt(0)).buffer),N=terrain.meta.grid,half=terrain.meta.half;
 function ground(x,z){const i=(x+half)*(N-1)/176,j=(half-z)*(N-1)/176,a=min(N-2,max(0,floor(i))),b=min(N-2,max(0,floor(j))),p=b*N+a;
 const y=lerp(lerp(pix[p],pix[p+1],i-a),lerp(pix[p+N],pix[p+N+1],i-a),j-b)/10-46.6;
 return y*min(1,max(0,(hypot(x,z)-13)/10))-.18;}
 const gp=(x,z)=>[x,ground(x,z),z];
 for(let i=-88;i<88;i+=2)for(let j=-88;j<88;j+=2)face([gp(i,j),gp(i+2,j),gp(i+2,j+2),gp(i,j+2)],pick(['839950','789652','90a755','a4b867']));
 for(let side=0;side<4;side++)for(let i=-88;i<88;i+=2){const at=x=>[[x,88],[88,-x],[-x,-88],[-88,x]][side],a=gp(...at(i)),b=gp(...at(i+2));
 for(const [depth,c] of [[1,'567d48'],[3,'967346'],[12,'c39d68'],[28,'bb9164'],[55,'b6875a']]){
 const end=(p)=>[p[0],depth===55?-52:max(-51,p[1]-depth),p[2]],A=end(a),B=end(b);face([a,b,B,A],c,(.85+.1*cos(side))*(.96+rnd()*.07));a[1]=A[1];b[1]=B[1]}}
 const trails=[];
 for(const line of terrain.path){for(let i=1;i<line.length;i++){
 const [x,a]=line[i-1],[X,b]=line[i],z=-a,Z=-b,L=hypot(X-x,Z-z),dx=(Z-z)/L,dz=(x-X)/L;
 const at=(t,s)=>{const u=lerp(x,X,t)+s*dx,v=lerp(z,Z,t)+s*dz;return [u,ground(u,v)+.19,v]};
 for(let j=0,n=Math.ceil(L/1.1);j<n;j++){
 const p=j/n,q=(j+1)/n;trails.push(at(p,0));face([at(p,-1.9),at(q,-1.9),at(q,1.9),at(p,1.9)],pick(['e1cdab','f1dfbc','dbc9af']));
 for(const s of [-1,1])rod(at(p,1.96*s),at(q,1.96*s),.24,'cab68f');
 }} }
 function crown(x,y,z,r,h,c){const n=7,offset=rnd()*tau;
 let a=ring(x,z,.18*r,y-h*.75,n,offset);
 for(const [w,H,K] of [[.94,-.26,.76],[.83,.46,1],[.28,.83,1.12]]){let b=ring(x,z,w*r,y+h*H,n,offset+H*.37);for(const v of b)v[1]+=h*.25*rnd();skin(a,b,c,K);a=b}face(a,c,1.1)}
 const leaves=['336f4f','397c51','589342','7aa640','8aa848','4e893e','25694b','789f45','246047','6f9a4d'];
 function tree(x,z,h){const y=ground(x,z),c=pick(leaves),w=h*(.33+rnd()*.19);
 rod([x,y-1,z],[x+.25,y+h*.77,z],.46,'6b5237');
 if(rnd()<.16){for(let i=0;i<4;i++)crown(x,y+h*(.5+i*.166),z,w*(1-i*.185),h*.27,c);return}
 crown(x,y+h*.77,z,w,h*.38,c);
 for(let i=0;i<3;i++){const a=i*2.09+x;crown(x+w*.64*sin(a),y+h*(.55+rnd()*.28),z+w*.64*cos(a),w*.68,h*.26,c)} }
 for(let i=-85;i<87;i+=5.45)for(let j=-85;j<87;j+=5.45){let x=i+rnd()*4-2,z=j+rnd()*4-2;if(hypot(x,z)<17||trails.some(p=>(p[0]-x)**2+(p[2]-z)**2<24))continue;tree(x,z,7+rnd()*9)}
 for(let i=0;i<400;i++){const a=rnd()*tau,r=14+15*rnd(),x=r*sin(a),z=r*cos(a);if(x<0&&abs(x+3.8)<3.8&&z<0)continue;crown(x,ground(x,z)+1.05,z,1+rnd(),1.4,pick(['a6bc53','74a241','7aa542','4a8640','d95c55','f58c77']))}
 for(let i=0;i<20;i++){
 const a=.04+i*tau/20,x=sin(a)*16,z=cos(a)*16;if(x<0&&x>-8&&z<0)continue;
 const y=ground(x,z),h=y+5+rnd()*4;rod([x,y,z],[x+.4,h,z],.36,'935f36');
 for(let j=0;j<11;j++){const t=j*tau/11+i,v=[x+.4,h,z],q=[x+.4+1.7*sin(t),h+.7,z+1.7*cos(t)],b=[x+.4+3.4*sin(t),h-.75-rnd(),z+3.4*cos(t)],l=[q[0]+.48*cos(t),q[1]-.14,q[2]-.48*sin(t)],r=[q[0]-.48*cos(t),q[1]-.14,q[2]+.48*sin(t)];face([v,l,q],'528336');face([v,q,r],'92b439');face([q,l,b],'729825');face([q,r,b],'3c7542')}
 }
 // Summit court and the tower base, 12 m across.
 drum(13.8,13.8,-.75,.12,'d3bc92',0,0,32);drum(12.9,12.9,.12,.21,'e6d8b8',0,0,32);
 for(let i=0;i<6;i++)drum(8.7-i*.31,8.7-i*.31,.21+i*.15,.36+i*.15,'c0b49e');
 for(let i=0;i<10;i++){const a=i*tau/10;if(i===5)continue;for(let j=0;j<7;j++)crown(11.6*sin(a+.027*j),.73,11.6*cos(a+.027*j),.67,.7,pick(['ba493b','e67557','83ab45','5c903c']))}
 const jade='087c73',trim='205a56',ivory='e1ddca',brass='c39246';
 function roof(y,r,R,height,bells){
 const a=ring(0,0,r,y+height),b=ring(0,0,R,y);
 for(let s=0;s<8;s++){
 const j=(s+1)%8,at=(u,v)=>{const q=between(between(a[s],a[j],u),between(b[s],b[j],u),v);q[1]+=(.42+.08*height)*Math.pow(abs(2*u-1),4)*v*v-.18*sin(v*PI);return q};
 const k=.88+.15*sin(s*PI/4+1.15);
 for(let l=0;l<18;l++){
 const u=l/18,v=(l+1)/18,p=at(u,1),q=at(v,1);for(let m=0;m<3;m++)face([at(u,m/3),at(v,m/3),at(v,(m+1)/3),at(u,(m+1)/3)],l%2?'128a79':jade,k);
 const down=p=>[p[0],p[1]-.175,p[2]];face([p,q,down(q),down(p)],trim,k);face([down(p),down(q),[0,y-.18,0]],'494337');
 rod(at(u,0),at(u,.52),.058,'65b19a');rod(at(u,.52),p,.07,'53a88c');rod(p,q,.085,'93c69d');
 }
 const p=at(0,1);rod(at(0,0),at(0,.58),.145,trim);rod(at(0,.58),p,.17,'86c69b');
 const X=p[0]*1.025,Z=p[2]*1.025;rod(p,[X,p[1]+.24,Z],.19,trim);drum(.095,.068,p[1]+.19,p[1]+.35,brass,X,Z);
 if(bells){const [x,h,z]=p;rod([x,h-.07,z],[x,h-.58,z],.034,'665332');drum(.145,.078,h-.76,h-.51,brass,x,z);drum(.16,.155,h-.795,h-.75,'dea851',x,z);rod([x,h-.76,z],[x,h-.99,z],.056,'664129')}
 }}
 function storey(index){
 const y=1.11+index*4.95,r=6-index*.333,band=ring(0,0,r,y),H=3.22;
 drum(r,r,y,y+H,'c7c3b2');
 for(let s=0;s<8;s++){
 const a=band[s],b=band[(s+1)%8],w=hypot(b[0]-a[0],b[2]-a[2]);
 const at=(x,h,offset=.014)=>{const p=between(a,b,x/w+.5);return [p[0]*(1+offset/r),y+h,p[2]*(1+offset/r)]};
 const tone=.88+.15*sin(s*PI/4+1.15);
 for(let row=0;row<15;row++){
 const bottom=row*.21;
 for(let col=0;col<5;col++){
 const x=rnd()*(w-.52)-w*.5;face([at(x,bottom),at(x+.46,bottom),at(x+.46,bottom+.14),at(x,bottom+.14)],pick(['acae9e','b4b8ac','d2cfbf','dbd7c6']),tone)}
 }
 const R=index===0?.77:.56,base=.04,top=1.62;
 const arch=[at(-R,base,.044),at(R,base,.044)];
 for(let j=0;j<=12;j++){const a=PI*j/12;arch.push(at(R*cos(a),top+R*sin(a),.044));const u=(j+1)*PI/12;
 if(j<12)face([at(R*cos(a),top+R*sin(a),.065),at((R+.16)*cos(a),top+(R+.16)*sin(a),.065),at((R+.16)*cos(u),top+(R+.16)*sin(u),.065),at(R*cos(u),top+R*sin(u),.065)],j%2?ivory:'a5a69b',tone)}
 face(arch,'243637');for(const d of [-1,1])rod(at(d*(R+.08),base,.062),at(d*(R+.08),top,.062),.16,'e5dec4');
 face([at(-R,.05,.07),at(R,.05,.07),at(R,.41,.07),at(-R,.21,.07)],'56675d');
 for(const h of [.13,.38])rod(at(-R,h,.1),at(R,h,.1),.06,'42392f');
 for(let j=-2;j<=2;j++)rod(at(j*R*.41,.05,.096),at(j*R*.41,.4,.096),.044,'42392f');
 }
 drum(r+.08,r+.4,y+2.65,y+2.92,'a39882');drum(r+.47,r+.51,y+2.92,y+3.17,ivory);
 roof(y+3.13,r-.1,r+1.34,.65,true);drum(r-.04,r-.04,y+3.7,y+4.42,'a8a792');drum(r+.05,r+.13,y+4.15,y+4.32,ivory);
 roof(y+4.31,index===8?.34:r-.33,r+1.08,index===8?3.16:.7,false);
 }
 for(let j=0;j<9;j++)storey(j);
 for(const [lo,hi,r,R,c] of [[48.12,48.5,.63,.46,trim],[48.5,49.15,.34,.17,brass],[49.15,49.45,.21,.49,brass],[49.45,49.91,.49,.19,'edbb57'],[49.91,50.19,.2,.33,brass],[50.19,50.6,.33,.13,'fbd787'],[50.6,53.35,.13,.018,brass]])drum(r,R,lo,hi,c);
 mesh();scene.overrideMaterial=new T.MeshDepthMaterial({side:T.DoubleSide});renderer.setRenderTarget(depth);renderer.render(scene,sun);renderer.setRenderTarget(null);scene.overrideMaterial.dispose();scene.overrideMaterial=null;
 // Small egrets have separate shoulder and wrist joints.
 const birds=[];
 for(let i=0;i<7;i++){
 const base=new T.Group();scene.add(base);const wings=[];
 const add=m=>{base.add(m);return m};
 face([[-.69,0,0],[.12,.18,-.17],[.55,0,0],[.12,-.1,.15]],'fffcee');rod([.26,.07,0],[.65,.21,0],.13,'fffefa');rod([.6,.21,0],[.99,.17,0],.085,'d48329');rod([-.32,0,0],[-.97,-.06,0],.048,'384539');add(mesh());
 for(const s of [-1,1]){
 face([[-.37,0,0],[.34,0,0],[.26,.08,.79*s],[-.31,.085,.79*s]],'fffef0');const arm=add(mesh());
 face([[.26,0,0],[-.31,0,0],[-.44,0,.56*s],[-.35,0,.85*s],[.15,0,.39*s]],'fff9e4');const tip=mesh();arm.add(tip);tip.position.set(0,.08,.79*s);wings.push({arm,tip,s})}
 birds.push({base,wings});
 }
 return (t,width,angle,tilt,aim)=>{
 const a=angle*PI/180,b=tilt*PI/180;uni.time.value=t;
 cam.position.set(390*sin(a)*cos(b),aim+390*sin(b),390*cos(a)*cos(b));cam.lookAt(0,aim,0);cam.left=-width/2;cam.right=width/2;cam.top=width*8/9;cam.bottom=-cam.top;cam.updateProjectionMatrix();
 birds.forEach(({base,wings},i)=>{const f=11*t+i*2.3;const u=(t-8.55)*10-i*3.1;
 base.position.set(u,31+.94*i+sin(t*1.6+i),-16-2.4*abs(3-i)+.22*u);base.rotation.y=-.22;
 for(const {s,arm,tip} of wings){arm.rotation.x=s*(.66*sin(f)-.18);tip.rotation.x=s*(.42*sin(f-.81)+.13)}});
 renderer.render(scene,cam);
 };
}

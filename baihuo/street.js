// Metres, north-west along +X. Road axes and main footprints adapted from
// https://www.openstreetmap.org/way/839698882 and /way/1560793982
// © OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright
// Facade reference https://www.nnbh.com.cn/upfiles/2019/0331/190331191224073.jpg
// Heights, adjoining shops, planting and trips are an illustrative reconstruction.
function chaoyang(canvas){
 const T=THREE,scene=new T.Scene(),cam=new T.OrthographicCamera(-100,100,180,-180,1,750),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(1080,1920,false);
 const {PI,sin,cos,abs,hypot,round,max,min,floor}=Math,tau=PI*2,rad=PI/180,rng=OM.random(39045),pick=arr=>arr[floor(arr.length*rng())];
 const sun=new T.OrthographicCamera(-144,144,144,-144,1,640);sun.position.set(-153,243,119);sun.lookAt(0,0,-22);sun.updateMatrixWorld();
 const shadow=new T.WebGLRenderTarget(3072,3072,{depthTexture:new T.DepthTexture(3072,3072)});
 const uniforms={light:{value:shadow.depthTexture},sunVP:{value:new T.Matrix4().multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)},time:{value:0}};
 const paint=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`attribute vec3 tint;attribute float stride;uniform mat4 sunVP;uniform float time;varying vec3 col,s;
 void main(){vec3 p=position;if(stride!=0.){float w=sin(time*7.8+modelMatrix[3][2]*.28)*stride;p.x+=w;p.y+=w*w*.89;}
 vec4 world=modelMatrix*vec4(p,1.);s=(sunVP*world).xyz*.5+.5;col=tint;gl_Position=projectionMatrix*viewMatrix*world;}`,
 fragmentShader:`uniform sampler2D light;varying vec3 col,s;void main(){float a=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)a+=step(texture2D(light,s.xy+vec2(float(i),float(j))/3072.).r,s.z-.00028);
 gl_FragColor=vec4(col*mix(vec3(1.),vec3(.68,.78,.85),a/9.),1.);}`});
 const colors=new Map();let coords=[],tints=[],stride=[],swing=0;
 function face(p,c,k=1){if(!colors.has(c)){const v=parseInt(c,16);colors.set(c,[(v>>16)/255,((v>>8)&255)/255,(v&255)/255])}const [r,g,b]=colors.get(c);
  for(let i=1;i<p.length-1;i++)for(const q of [p[0],p[i],p[i+1]]){coords.push(...q);tints.push(r*k,g*k,b*k);stride.push(swing?max(0,.84-q[1])*swing:0)}}
 function flush(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setAttribute('tint',new T.Float32BufferAttribute(tints,3));g.setAttribute('stride',new T.Float32BufferAttribute(stride,1));coords=[];tints=[];stride=[];const m=new T.Mesh(g,paint);scene.add(m);return m}
 const pos=(a,y)=>[a[0],y,a[1]],rect=(x,z,w,d)=>[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]];
 function flat(p,y,col,k=1){face(p.map(a=>pos(a,y)),col,k)}
 function slab(x,z,w,d,y,c){flat(rect(x,z,w,d),y,c)}
 function wall(a,b,y,h,c,k=1){face([pos(a,y),pos(b,y),pos(b,y+h),pos(a,y+h)],c,k)}
 function extrude(p,y,h,c){flat(p,y+h,c);for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],x=b[0]-a[0],z=b[1]-a[1];wall(a,b,y,h,c,.84+.13*(x+z)/hypot(x,z))}}
 function box(x,z,w,d,y,h,c){extrude(rect(x,z,w,d),y,h,c)}
 function beam(a,b,d,c){const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u).normalize(),l=new T.Vector3(0,abs(dir.y)>.96?0:1,abs(dir.y)>.96?1:0).cross(dir).normalize().multiplyScalar(d/2),r=dir.clone().cross(l),ring=[l,r,l.clone().negate(),r.clone().negate()];
  const at=(p,i)=>p.clone().add(ring[i%4]).toArray();for(let i=0;i<4;i++)face([at(u,i),at(v,i),at(v,i+1),at(u,i+1)],c,i<2?.83:1)}
 function ellipse(x,z,rx,rz,n=10){return Array.from({length:n},(_,i)=>[x+sin(i*tau/n)*rx,z+cos(i*tau/n)*rz])}
 function ball(x,y,z,rx,ry,rz,col,n=8){const a=ellipse(x,z,rx,rz,n),b=ellipse(x,z,rx*.78,rz*.78,n),c=ellipse(x,z,rx*.42,rz*.42,n);
  for(let i=0;i<n;i++){const j=(i+1)%n,k=.88+.13*cos(i*tau/n+.9);face([pos(a[i],y),pos(a[j],y),pos(b[j],y-.64*ry),pos(b[i],y-.64*ry)],col,k*.85);face([pos(a[i],y),pos(a[j],y),pos(c[j],y+.86*ry),pos(c[i],y+.86*ry)],col,k*1.09);face([pos(b[i],y-.64*ry),pos(b[j],y-.64*ry),[x,y-ry,z]],col,k*.69)}flat(c,y+.86*ry,col,1.13)}
 function edge(a,b){const l=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;
  const p=(x,d=0)=>[a[0]+x*u-v*d,a[1]+x*v+u*d];
  function strip(x,w,y,h,d,c,depth=.08){extrude([p(x-w/2,d),p(x+w/2,d),p(x+w/2,d-depth),p(x-w/2,d-depth)],y,h,c)}
  function board(x,w,y,h,d,mat){art.panel(mat,p(x-w/2,d),p(x+w/2,d),y,h)}
  return {p,l,strip,board};}
 const ivory='fff5df',stone='f3e7d1',brass='c39b54',wine='a62f29',ink='304650',metal='889d9a',glaze='397681',paving='dfd3ba',road='777f7e',jade='18746b';
 const art=shopGraphics(scene),{sign}=art;
 // The diagonal Xinhua Street continues underneath the enclosed footbridge.
 box(0,-26,196,168,-12,7.6,'ba8c60');box(0,-26,196,168,-4.4,3.6,'dbb580');box(0,-26,196,168,-.8,.8,paving);
 for(let i=-96;i<=96;i+=3)slab(i,-26,.043,168,.008,'c4b59b');for(let i=-108;i<58;i+=3)slab(0,i,196,.046,.009,'c4b59b');
 const skew=(z,d=0)=>[.446*z+d,z],band=(z1,z2,d,w,y,c)=>flat([skew(z2,d-w/2),skew(z2,d+w/2),skew(z1,d+w/2),skew(z1,d-w/2)],y,c);
 band(-110,58,0,15,.018,ivory);band(-110,58,0,14,.02,road);
 for(let z=-109;z<56;z+=6)if(z< -14||z>25)band(z,z+2,0,.16,.036,'f8d673');
 slab(0,7,196,30,.025,ivory);slab(0,7,196,29.35,.033,road);
 for(const s of [-1,1]){
  const start=s<0?-98:24,end=s<0?-18:98;
  for(const [z,c] of [[7+s*.21,'f3c45b'],[7+s*9.1,ivory],[7+s*14,ivory]])slab((start+end)/2,z,end-start,.13,.055,c);
  for(let x=start+1.6;x<end;x+=6)slab(x,7+s*4.7,2.65,.14,.052,ivory);
  const cross=s<0?-14:21;
  for(let z=-7;z<21.6;z+=1.04)slab(cross,z,4,.56,.063,'f2ebd5');
  slab(cross+s*3.1,7-s*6.95,.33,13.8,.06,ivory);
  for(const x of [-72,-37,39,78])for(const z of [7+s*2.45,7+s*6.8]){slab(x,z,3,.22,.066,ivory);flat([[x+2.5*s,z],[x+.8*s,z-.67],[x+1.14*s,z],[x+.8*s,z+.67]],.067,ivory)}
  for(let i=-6.3;i<7;i+=1.1)band(s<0?-12:22.4,s<0?-8.1:26.3,i,.58,.06,'f8eed6');
  for(let x=start+1.2;x<end-1;x+=2.8){const z=7+s*9.1;box(x,z,2.76,.39,.06,.17,'cacfc4');box(x,z,.49,.4,.23,.58,'f0e5cd');box(x,z,.5,.41,.45,.16,'de8d39')}
 }
 // Shop fronts with recessed display windows, light boxes, awnings and merchandise.
 const glass=['37747b','4f8d8a','447780','478187','326075'];
 function shops(a,b,labels,canopy=false){const {l,strip,board,p}=edge(a,b),n=labels.length,d=l/n;
  for(let i=0;i<n;i++){
   const x=(i+.5)*d,colour=['ae392e','156e60','c87832','255563','aa4336','3c7781'][i%6];
   strip(x,d-.12,.08,3.93,.18,ink);
   for(let j=-1;j<=1;j++){const m=x+j*d*.317;strip(m,d*.298,.26,3.4,.26,pick(glass));strip(m,d*.3,2.98,.1,.37,brass);
    strip(m,d*.23,3.25,.15,.39,'ffdf8e');if(j){strip(m,d*.28,.4,.55,.54,'e3af68');for(let k=-1;k<=1;k++)strip(m+k*d*.081,d*.066,.95,.55+rng()*.66,.57,pick([ivory,'e9774a','ffcd5d','e6dfac']))}else strip(m,.07,.31,2.67,.38,ivory);
   }
   strip(x,d-.05,3.78,1.46,.68,colour,.66);board(x,min(d*.74,labels[i].length*1.26),3.93,1.15,.72,sign(labels[i],undefined,'Hei',labels[i].length));
   strip(x-d/2,.32,0,5.4,.77,stone,.7);
   if(canopy){for(let j=0;j<13;j++){
    const X=x-d/2+j*d/13,D=d/13,C=j%2?ivory:colour;
    face([pos(p(X,.43),3.76),pos(p(X+D,.43),3.76),pos(p(X+D,2.18),3.09),pos(p(X,2.18),3.09)],C);
    wall(p(X,2.18),p(X+D,2.18),2.86,.23,C,.93);
   }}else strip(x,d,5.17,.28,1.7,brass,1.6);
  }
 }
 function roofPlant(x,z,y,w,d){box(x,z,w,d,y,.32,metal);box(x,z,w-.61,d-.51,y+.32,2.3,stone);box(x,z,w-.43,d-.29,y+2.62,.21,ivory);
  for(let i=0;i<4;i++)box(x,z+d/2-.12,w-.88,.35,y+.6+i*.42,.16,metal);
  for(let i=-1;i<=1;i++){const X=x+i*w*.305;extrude(ellipse(X,z,w*.122,w*.122,12),y+2.8,.33,metal);flat(ellipse(X,z,w*.105,w*.105,12),y+3.15,ink);for(let j=0;j<4;j++)beam([X,y+3.2,z],[X+w*.092*sin(1.57*j),y+3.2,z+w*.092*cos(1.57*j)],.18,metal)}
 }
 function department(north){
  const p=north?[[-14,-75],[7,-32],[14,-26],[21,-22],[28,-19],[35,-18],[85,-23],[91,-31],[90,-41],[67,-102],[61,-105]]:[[-83,-24],[-35,-18],[-28,-21],[-25,-25],[-24,-30],[-24,-35],[-51,-92],[-63,-98],[-86,-66]];
  const H=north?37:26,col=north?'fff5db':'e3dbc9',seam=north?'d8c9ab':'b2ae9f';
  extrude(p,.085,H,col);flat(p,H+.1,'c1bbac');
  for(let j=0;j<p.length;j++){
   const a=p[j],b=p[(j+1)%p.length],{l,strip,board}=edge(a,b),n=round(l/2.05);
   strip(l/2,l+.22,H,.92,.3,stone,.5);strip(l/2,l+.12,H+.9,.17,.36,ivory,.64);
   if(j>5){for(let y=6;y<H-1;y+=4){strip(l/2,l-.4,y,1.84,.07,glaze);for(let i=0;i<n;i++)strip(l*i/n,.48,y,2,.23,col,.22)}continue}
   if(j===0||j===5){
    for(let i=0;i<n;i++)strip(l*i/n,.062,5.38,H-5.4,.068,seam);
    for(let y=6;y<H-.6;y+=2)strip(l/2,l,y,.054,.073,seam);
    for(let y=6.1;y<H-1;y+=8){strip(l/2,l,y,.55,.22,north?'f4cf78':'8c9a93',.25);strip(l/2,l,y+.55,.11,.27,ivory,.28)}
    const names=north?['黄金珠宝','名表','南百','化妆品','时尚女鞋']:['南百家电','手机数码','珠宝','手表','南百超市'];shops(a,b,names);
    if(north){for(let i=0;i<5;i++){const X=l*(i+.5)/5;strip(X,1.06,H-1.8,3,.7,'e98b63',.86);strip(X,.94,H+1.2,.22,.78,brass,.95)}
      const m=j===0?l*.22:l*.73;strip(m,12.4,9,14,.6,brass,.6);strip(m,12,9.2,13.6,.77,ivory,.44);board(m,11.5,9.5,13,.82,art.south);
    }
   }else{
    strip(l/2,l+.25,.15,6.48,.12,ink);for(let i=0;i<4;i++){let u=l*(i+.5)/4;strip(u,l/4-.12,.38,5.67,.23,pick(glass));strip(u,l/4-.12,4.13,.14,.38,brass);strip(u,.1,1.4,1.39,.37,ivory)}
    strip(l/2,l+.89,5.78,.54,2.78,brass,2.9);strip(l/2,l+.65,6.32,.34,2.84,ivory,2.95);
    strip(0,.82,.05,5.79,1.99,stone,1.2);
   }
  }
  const {l,strip,board,p:at}=edge(p[1],p[5]),m=l/2,F=north?5.22:5.65;
  strip(m,l+.18,6.65,H-5,F,col,F+.2);strip(m,l+.69,6.52,2.58,F+.66,stone,.88);
  strip(m,l+1,6.43,.18,F+.87,brass,.98);strip(m,l+.83,9.05,.16,F+.86,brass,1);
  board(m,l*.78,6.72,2.2,F+.71,sign('南 宁 百 货 大 楼',north?'#b82520':'#99551e','Hei',8));
  for(let i=0;i<14;i++)strip(i*l/13,.06,9.3,H-7.78,F+.05,seam);
  for(let y=10;y<H+.9;y+=2.25)strip(m,l,y,.064,F+.06,seam);
  const B=l*.75,top=H-(north?6:4);
  strip(m,B+.84,10,top-9.7,F+.46,'c1a374',.58);strip(m,B+.42,10.19,top-10.08,F+.58,'4f574f',.3);board(m,B,10.4,top-10.5,F+.64,north?art.north:art.south);
  if(north){strip(m,l*.74,H+1.6,1.52,F-.07,stone,4.5);strip(m,l*.55,H+3,1.2,F-.12,stone,4.1);strip(m,l*.55,H+4.15,.25,F+.1,brass,4.4);board(m,18,H-5.2,5.7,F+.2,art.logo)}
  else board(m,4.2,H-3.86,3.7,F+.55,art.emblem);
  for(const s of [-1,1]){for(let i=0;i<3;i++){const X=m+s*(m-1.3+i*.65);strip(X,.52,9.26,H-7.26-i*.57,F+1.1-.26*i,stone,2.3);strip(X,.53,9.24,H-7.35-i*.57,F+1.16-.26*i,ivory,.13)}
   const [x,z]=at(m+s*(m+.09),.06);extrude(ellipse(x,z,1.65,1.65,12),.1,H+1.15,'d2d3bd');for(let y=8;y<H;y+=2)extrude(ellipse(x,z,1.7,1.7,12),y,.08,metal);
  }
  for(let i=0;i<11;i++){
   const x=north?18+i*4.8:-79+i*3.5,z=north?-53:-47;
   slab(x,z,.055,36,H+.115,'a8ad9b');
  }
  if(north){box(44,-65,48,33,H+.18,3.4,'dfd6c3');box(44,-65,48.5,33.5,H+3.58,.4,stone);for(let i=0;i<4;i++)roofPlant(27+i*11,-59,H+3.98,9.5,6);for(let i=0;i<3;i++)roofPlant(30+i*13,-74,H+3.98,11,7);
   for(let i=0;i<3;i++){const x=47+i*12,z=-34;extrude(ellipse(x,z,4,4,16),H+.2,1.4,metal);ball(x,H+1.8,z,3.8,1.6,3.8,'6ca89b',12)}
  }else{box(-58,-53,31,27,H+.13,2.7,'d4cab4');box(-58,-53,32,28,H+2.83,.32,stone);for(let i=0;i<3;i++)roofPlant(-69+i*11,-55,H+3.15,9,5.6);roofPlant(-61,-32,H+.16,12,6)}
 }
 department(false);department(true);
 box(-8,-38,35,9,7.2,8.8,stone);box(-8,-38,36,9.8,7.23,.55,brass);box(-8,-38,36,9.8,15.8,.55,brass);box(-8,-38,36.5,10,16.27,.28,ivory);
 const bridge=edge([-25,-33.5],[9,-33.5]);bridge.strip(17,32.6,7.9,5.54,.33,ink,.41);bridge.board(17,32.3,8,5.34,.4,art.bridge);bridge.board(17,19,13.54,2.13,.25,sign('南 宁 百 货 大 楼','#bf3027','Hei',8));
 // Street edge and green pockets around the two stores.
 environment({box,beam,flat,ellipse,ball,slab,extrude,edge,shops,roofPlant,sign,rng,pick});
 flush();scene.overrideMaterial=new T.MeshDepthMaterial({side:T.DoubleSide});renderer.setRenderTarget(shadow);renderer.render(scene,sun);renderer.setRenderTarget(null);scene.overrideMaterial.dispose();scene.overrideMaterial=null;
 const move=traffic({box,beam,flat,ellipse,ball,slab,extrude,face,flush,rng,pick,setSwing:value=>swing=value});
 return function draw(t,width,yaw,pitch,x,y,z){move(t);uniforms.time.value=t;const a=yaw*rad,b=pitch*rad;cam.position.set(x+360*sin(a)*cos(b),y+360*sin(b),z+360*cos(a)*cos(b));cam.lookAt(x,y,z);cam.left=-width/2;cam.right=width/2;cam.top=width*8/9;cam.bottom=-cam.top;cam.updateProjectionMatrix();renderer.render(scene,cam)};
}

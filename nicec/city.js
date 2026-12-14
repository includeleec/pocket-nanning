// Orthographic miniature. Coordinates are metres; +z faces the entrance plaza.
function buildCity(canvas) {
  const T=THREE, renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(1080,1920,false);
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-200,200,355,-355,1,2000);
  const {sin,cos,PI,abs,max,min,sqrt}=Math, tau=PI*2, rad=PI/180;
  const random=OM.random(413), pick=a=>a[Math.floor(random()*a.length)];
  const mix=(a,b,t)=>a+(b-a)*t, point=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  const ring=(a,r,y)=>[r*sin(a),y,r*cos(a)];
  const sun=new T.OrthographicCamera(-305,305,305,-305,1,1200);
  sun.position.set(-245,395,190); sun.lookAt(0,0,0); sun.updateMatrixWorld();
  const depth=new T.WebGLRenderTarget(3072,3072,{depthTexture:new T.DepthTexture(3072,3072)});
  const U={lightMap:{value:depth.depthTexture},lightView:{value:new T.Matrix4().multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)},sunset:{value:0},night:{value:0},time:{value:0}};
  const paper=new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,
    vertexShader:`attribute vec3 day, dark; varying vec3 a,b,world,uvShadow; uniform mat4 lightView;
      void main(){vec4 p=modelMatrix*vec4(position,1.);world=p.xyz; a=day; b=dark;
        uvShadow=(lightView*p).xyz*.5+.5;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 a,b,world,uvShadow; uniform sampler2D lightMap; uniform float sunset,night,time;
      void main(){
        float s=0.;
        for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=step(texture2D(lightMap,uvShadow.xy+vec2(float(i),float(j))/3072.).r,uvShadow.z-.00023);
        vec3 d=a*mix(vec3(1.),vec3(.69,.77,.84),s/9.);
        d=mix(d,d*vec3(1.12,.82,.75)+vec3(.035,.006,.024),sunset);
        vec3 n=b;
        float r=length(world.xz);
        if(world.y<.3){
          float z=mod(world.z-52.+9.,18.)-9.;
          float pool=max(0.,1.-length(vec2(abs(world.x)-78.,z))/10.)*step(42.,world.z)*step(world.z,179.);
          float entrance=max(0.,1.-abs(r-44.)/15.);
          float tents=max(0.,1.-abs(abs(world.x)-47.)/13.)*smoothstep(56.,68.,world.z)*(1.-smoothstep(136.,151.,world.z));
          n+=vec3(.64,.39,.16)*(pool*pool+entrance*entrance+.67*tents*tents);
        }
        float lit=smoothstep(.0,.75,night-.20*clamp(world.y/70.,0.,1.));
        n+=vec3(.02,.037,.057);
        gl_FragColor=vec4(mix(d,n,lit),1.);
      }`});
  let xyz=[],day=[],dark=[];
  const colors=new Map();
  function rgb(c){ if(!colors.has(c)){const v=parseInt(c,16);colors.set(c,[(v>>16)/255,((v>>8)&255)/255,(v&255)/255])}return colors.get(c) }
  function face(pts,c,k=1,n=null){
    const [r,g,b]=rgb(c), [u,v,w]=n?rgb(n):[r*.19+.012,g*.285+.033,b*.44+.075];
    for(let i=1;i<pts.length-1;i++)for(const p of [pts[0],pts[i],pts[i+1]]){
      xyz.push(...p);day.push(r*k,g*k,b*k);dark.push(u*k,v*k,w*k);
    }
  }
  function batch(){
    const g=new T.BufferGeometry();
    for(const [attr,data] of [['position',xyz],['day',day],['dark',dark]])g.setAttribute(attr,new T.Float32BufferAttribute(data,3));
    xyz=[];day=[];dark=[];const mesh=new T.Mesh(g,paper);scene.add(mesh);return mesh;
  }
  function slab(x,z,w,d,y,c,n){const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2;face([[l,y,b],[r,y,b],[r,y,f],[l,y,f]],c,1,n)}
  function box(x,z,w,d,y,h,c,n){
    const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2,t=y+h;
    slab(x,z,w,d,t,c,n);
    const p=[[l,y,f],[r,y,f],[r,y,b],[l,y,b]];
    for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4];face([a,b,[b[0],t,b[2]],[a[0],t,a[2]]],c,[.90,.68,.72,.96][i],n)}
  }
  function beam(a,b,w,c,n){
    const A=new T.Vector3(...a), B=new T.Vector3(...b),dir=B.clone().sub(A).normalize();
    const p=new T.Vector3(0,abs(dir.y)>.96?0:1,abs(dir.y)>.96?1:0).cross(dir).normalize().multiplyScalar(w/2);
    const q=dir.clone().cross(p),seq=[p,q,p.clone().negate(),q.clone().negate()];
    const at=(v,i)=>v.clone().add(seq[i%4]).toArray();
    for(let i=0;i<4;i++)face([at(A,i),at(B,i),at(B,i+1),at(A,i+1)],c,i<2?1:.83,n);
  }
  function disc(x,z,r,y,c,n,steps=32){const p=[];for(let i=0;i<steps;i++){const a=tau*i/steps;p.push([x+r*sin(a),y,z+r*cos(a)])}face(p,c,1,n)}
  function band(r,R,y,Y,c,n,steps=96){for(let i=0;i<steps;i++){
    const a=i*tau/steps,b=(i+1)*tau/steps;face([ring(a,r,y),ring(b,r,y),ring(b,R,Y),ring(a,R,Y)],c,.89+.105*cos(a+.98),n);
  }}
  function drum(r,y,h,c,n){band(r,r,y,y+h,c,n);disc(0,0,r,y+h,c,n,96)}
  function patch(poly,y,c){const pts=poly.map(([x,z])=>new T.Vector2(-x,z));for(const t of T.ShapeUtils.triangulateShape(pts,[]))face(t.map(i=>[pts[i].x,y,pts[i].y]),c)}
  const white='fff9e8',ink='475d62',metal='b6c8c6',stone='e3dac8',gold='f0b14c',lit='ffda84';
  // Section through the planted hillside and the elevated exhibition square.
  box(0,0,400,400,-12,9,'bc9c77');box(0,0,400,400,-3,2.7,'e4c499');box(0,0,400,400,-.3,.2,'9db46b');
  for(const {r:[p]} of site.lawns)patch(p,-.085,'8fbb62');
  for(const [p] of site.roads)patch(p,-.05,'8c9390');
  slab(-6,-4,210,391,-.04,'d1c5ad');slab(0,80,188,201,0,stone);
  for(let i=-90;i<=90;i+=5)slab(i,80,i%20?.072:.24,200,.025,'b5b09e');
  for(let j=0;j<180;j+=5)slab(0,j,188,j%20?.065:.22,.03,'bfb6a6');
  for(const x of [-66,-41,41,66])slab(x,111,1.6,137,.036,'c6b59c');
  for(const s of [-1,1]){
    slab(s*102,83,13,234,.01,'848a86');slab(s*102,85,.2,227,.025,'f4e2a7');
    for(let z=-22;z<200;z+=9)slab(s*102+3,z,.2,4,.04,white);
    for(let j=0;j<12;j++)box(s*58,14-j*3,32,3.2,0,1.05+j*1.09,'f1e5d0');
    for(let x of [42,58,74])beam([s*x,1.6,15],[s*x,14,-21],.45,metal,lit);
  }
  for(let j=0;j<12;j++)box(0,181+j*1.6,148,1.61,-7,7-j*.51,'f5e7ce');
  function pavilion(x,z,w,d,h,green=false){
    box(x,z,w,d,0,h,'64898d');
    const front=z+d/2;
    for(const y of [0,h*.48,h-1.2])box(x,z,w+1,d+1,y,1.1,'d1d6cd');
    for(let X=x-w/2+1.7;X<x+w/2;X+=3.4){
      for(let j=0;j<2;j++)box(X,front+.19,3.14,.25,h*.48*j+1.15,h*.43-1,pick(['537f83','80a8a8','74a4a3','628e97']),random()<.47?'ffcf81':'315971');
    }
    for(let X=x-w/2+2;X<x+w/2;X+=11){
      box(X,front+1.5,.78,.78,0,h-2,'cad4cf');for(const k of [-1,1])beam([X,h-4,front+1.5],[X+k*3.2,h,front+1.5],.55,white);
    }
    for(const s of [-1,1])for(let Z=z-d/2+2;Z<front;Z+=6){
      box(x+s*(w/2+.5),Z,.8,.72,0,h,white);
      box(x+s*(w/2+.1),Z+2.5,.16,4.2,2,h*.3,'608489',random()<.4?'fdc478':'395572');
    }
    box(x,z,w+3,d+3,h,1.36,white);box(x,z,w+2,d+2,h+1.36,.23,green?'8ba662':'c5d4d4');
    for(let i=0;i<6;i++)box(x-w*.38+w*.15*i,z,w*.04,d*.69,h+1.6,.6,green?'abb796':'9eb9bd');
    box(x,front+2,w+3,.28,h+1,.29,white,lit);
  }
  // The D halls recede behind the flower. Their sawtooth roof lights run across the spine.
  pavilion(0,-118,157,159,23);
  for(let i=0;i<6;i++){
    const z=-39-i*26.5;
    face([[-81,26,z],[81,26,z],[81,30,z-24],[-81,30,z-24]],'d2e0db',1,'466180');
    box(0,z-24.5,162,1,24.8,5,'7f9ea5','b19770');box(0,z,162,.7,24.7,1.35,white);
    for(let j=-78;j<=78;j+=6)beam([j,26.1,z],[j,30.1,z-24],.18,'bac9c7');
    for(const s of [-1,1])face([[s*81,25,z],[s*81,26,z],[s*81,30,z-24],[s*81,25,z-24]],metal);
  }
  for(const b of site.buildings){if(b.id==='w993728167')continue;const {c,L,W}=b.obb;pavilion(-c[0],c[1],W-4,L-5,b.cut?16:14,b.cut)}
  box(0,-20,167,40,.01,13,'d9d9cb');
  for(let i=0;i<19;i++)box((i-9)*8.5,-20,7.5,37,13,.09,'e6dfcb');
  // Glazed drum, recessed entrance, two banks of radial slats and balcony balustrades.
  drum(40.3,.08,.45,'aaa799');drum(39.9,.53,.48,white);
  function curtain(r,y,h,count){
    for(let i=0;i<count;i++){
      const a=tau*i/count,b=tau*(i+1)/count;
      const cool=pick(['40717a','538b92','38727c','578a8c','639b9b']);
      for(let j=0;j<3;j++){
        const low=y+j*h/3, high=low+h/3;
        face([ring(a,r,low),ring(b,r,low),ring(b,r,high),ring(a,r,high)],cool,.79+j*.12,random()<.65?pick(['ffce83','ffd993','ffb361']):'477082');
        beam(ring(a,r+.06,high),ring(b,r+.06,high),.115,'bdd2cd');
      }
      beam(ring(a,r+.08,y),ring(a,r+.08,y+h),.22,metal);
    }
  }
  curtain(38.8,1,8.05,104);drum(42,9.1,1.1,'e9ddc6');band(42.05,42.05,9.6,9.87,white,lit);
  for(let i=0;i<52;i++){const a=tau*i/52;beam(ring(a,40,1),ring(a,40,9.1),.59,white)}
  curtain(36.4,10.18,10.25,96);
  for(let i=0;i<120;i++){
    const a=(i-60)*tau/120,b=a+tau/120;
    if(abs(a+.025)<.425)continue;
    const color=abs(a)<1.6?pick(['e3ad53','eabc62','f2c770','f1c36d']):'bed0cd';
    face([ring(a,42.3,10.26),ring(b,42.3,10.26),ring(b,36.75,19.5),ring(a,36.75,19.5)],color,.91+.09*cos(a+.82),'c68148');
    beam(ring(a,42.4,10.28),ring(a,36.83,19.6),.125,'fff0c7','faf1a2');
  }
  for(let i=-6;i<=6;i++){
    const x=i*2.55;box(x,39.36-x*x*.013,2.29,.62,1,4.8,'38636b','b2c3ac');box(x,39.75-x*x*.013,.09,.11,1,4.8,white);
  }
  for(let i=-11;i<11;i++){
    const a=i*.038,b=a+.038;
    face([ring(a,36,14),ring(b,36,14),ring(b,43,12.8),ring(a,43,12.8)],'95b8af');beam(ring(a,36,14.1),ring(a,43,12.91),.16,white);beam(ring(a,43,12.86),ring(b,43,12.86),.31,metal,lit);
  }
  drum(37,19.5,3.7,'9eaea8');for(let j=0;j<8;j++)band(37.15,37.15,19.65+j*.43,19.81+j*.43,'eef0df',j===7?lit:'638191');
  drum(37.33,23.2,.53,white);disc(0,0,36.5,23.75,'708383',null,96);
  for(let i=0;i<48;i++){const a=i*tau/48;beam(ring(a,32,23.7),ring(a,28,28),.36,metal);beam(ring(a,35,23.8),ring(a,35,24.8),.12,white);beam(ring(a,35,24.8),ring(a+tau/48,35,24.8),.11,white)}
  // Radial ridges are sampled from OSM way 993413324 and the hall's top ring.
  const top=site.buildings.find(b=>b.id==='w993728167').ring;
  const profile=arr=>{
    const radii=arr.map(p=>Math.hypot(...p));
    return [0,1].map(k=>radii.filter((r,i)=>i%2===k).reduce((a,b)=>a+b,0)/12).sort((a,b)=>a-b);
  };
  const crown=profile(top),foot=profile(eaves.slice(0,24));
  function petal(i,t){
    const ridge=(i%2===0)?1:0, a=i*PI/12;
    const r=crown[ridge]+(foot[ridge]-crown[ridge])*Math.pow(1-t,2.85)-.84*sin(PI*t);
    return ring(a,r,26.1+3.1*(1-ridge)+(39.6+6.8*ridge)*t);
  }
  for(let i=0;i<24;i++){
    const a=(i+.5)*PI/12+(i%2?-.72:.72),k=.885+.135*cos(a+.94);
    for(let j=0;j<28;j++){
      const p=petal(i,j/28),q=petal(i+1,j/28),u=petal(i+1,(j+1)/28),v=petal(i,(j+1)/28);
      const shade=mix(.98,k,Math.min(1,.28+j/14));
      const color=i%2?'f2f6f1':'fffef5',light=i%2?'ffc487':'fff6d4';
      face([p,q,u,v],color,shade,light);
      beam(p,v,i%2?.12:.2,i%2?'b6c9cb':'fffef2',i%2?'d97751':'fffcea');
      if(!j){beam(p,q,.38,white,lit);face([p,q,ring((i+1)*PI/12,19,24),ring(i*PI/12,19,24)],'879b98',.83,'e49955')}
      if(j===27){beam(v,u,.24,white,'fffbe4');face([v,u,ring((i+1)*PI/12,6,57),ring(i*PI/12,6,57)],'a1b6bb',k,'e89463')}
    }
  }
  disc(0,0,6.2,57,'557583','eea14e');
  // Small multi-tone crowns have individual silhouettes even at street level.
  const greens=['5c924e','85af54','457f57','66a14e','8bb85f','468765','699946'];
  function foliage(x,z,y,r,c){
    const count=7,off=random();let prev;
    for(let j=0;j<4;j++){
      const p=[];for(let i=0;i<count;i++){
        const a=i*tau/count+off+.27*j,R=[.12,.91,.78,.13][j]*r*(.87+.26*random());p.push([x+sin(a)*R,y+r*[-.76,-.31,.49,.88][j],z+cos(a)*R]);
      }
      if(prev)for(let i=0;i<count;i++){
        const k=(i+1)%count;face([prev[i],prev[k],p[k],p[i]],c,.57+.17*j+.135*cos(i*tau/count+off+1.1));
      }
      prev=p;
    }face(prev,c,1.1);
  }
  function tree(x,z,h,c=pick(greens)){
    box(x,z,.45,.46,.04,h*.77,'77654a');foliage(x,z,h*.73,h*.42,c);
    for(let j=0;j<3;j++)foliage(x+sin(j*2.1)*h*.26,z+cos(j*2.1)*h*.24,h*(.61+random()*.24),h*.25,c);
  }
  for(const [X,z] of site.trees){const x=-X;if((x>112||z>184)&&abs(x)<197&&abs(z)<197)tree(x,z,5+random()*7)}
  for(let i=0;i<370;i++){
    const x=random()*388-194,z=-195+random()*383;
    if((x>113&&x<170&&z<95)||(x<-115&&z<-21&&z>-31)|| (x<-111&&z<-159)||(x>-115&&x<-87&&z<-45)||(x>87&&x<94&&z<-20))tree(x,z,6+random()*8);
  }
  function lamp(x,z){box(x,z,.21,.21,.1,6,'354e50');box(x,z,.84,.84,6,.84,'fff4d0','fff4c3');box(x,z,1,1,6.85,.21,ink)}
  for(const s of [-1,1]){
    for(let i=0;i<16;i++){
      const z=36+i*9;
      box(s*85,z,8.8,8.5,.07,.65,'d2c5a7');slab(s*85,z,8,8,.74,'76a34e');tree(s*85,z,8+random()*4);
      if(i%2)lamp(s*78,z-2);
      if(i%4===0)for(let j=0;j<6;j++)foliage(s*82,z-3+j,1.14,.92,'e67568');
      tree(s*113,z,8+random()*4);
    }
    for(let j=0;j<12;j++){
      const z=44+j*10, x=71*s;beam([x,.04,z],[x,10,z],.18,metal);box(x,z,.65,.65,0,.43,ink);
      const c=['cb483c','efad3f','328995'][j%3];
      for(let i=0;i<7;i++){
        const f=k=>[x+k*.39,9.7-.06*k,z+.34*sin(k*.85+j)];const a=f(i),b=f(i+1);
        face([a,b,[b[0],b[1]-1.75,b[2]],[a[0],a[1]-1.75,a[2]]],c,1+.11*sin(i));
      }
    }
  }
  for(let i=0;i<30;i++){
    const a=(i-14.5)*.088;if(abs(a)<.37)continue;
    const [x,,z]=ring(a,49,0);
    box(x,z,3,2.8,.05,.72,white);for(let j=0;j<3;j++)foliage(x+j*.81-.81,z,1.14,.93,j===1?'d95545':'699444');
  }
  for(let i=-3;i<=3;i++){box(i*9,165,7.9,2,.05,.9,stone);for(let j=0;j<6;j++)foliage(i*9-3+j*1.2,165,1.36,.94,pick(['d95741','ec9652','ee8565']))}
  // Booths run along both edges of the exhibition walk, with a clear axis to the hall.
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const x=s*49,z=69+j*29;
      slab(x,z,23,24,.08,'bf7057','9b5448');
      for(let i=0;i<3;i++){
        const Z=z+7.4*(i-1),c=[white,'e95441','298890'][j];
        for(const X of [x-4,x+4]){
          const peak=[X,7.6,Z], corners=[[-4,-3.6],[4,-3.6],[4,3.6],[-4,3.6]].map(([u,v])=>[X+u,4.3,Z+v]);
          for(let k=0;k<4;k++){
            const a=corners[k],b=corners[(k+1)%4];
            face([a,b,peak],c,[.71,.8,.97,1][k],j===0?'ffe5ad':j===1?'e86851':'4aa9b1');
            beam(a,b,.23,white,lit);beam(a,[a[0],.1,a[2]],.15,white);
          }
          box(X,Z,5.8,3.8,.1,2.1,'f3d49b','e79647');box(X,Z,6,4,2.2,.23,white,lit);
        }
      }
      for(let i=-1;i<=1;i++)lamp(x-s*11,z+i*9);
    }
    for(let i=0;i<4;i++){
      const x=s*(19+i*4.6),z=56+i*1.35;
      box(x,z,4.22,3.21,.1,.68,stone);
      for(let j=0;j<7;j++)foliage(x-1.6+random()*3.2,z-1+2*random(),1.32,1.12,pick(['c94931','e76738','eba240','74a554']));
    }
  }
  batch();
  scene.overrideMaterial=new T.MeshDepthMaterial({side:T.DoubleSide});renderer.setRenderTarget(depth);renderer.render(scene,sun);renderer.setRenderTarget(null);scene.overrideMaterial.dispose();scene.overrideMaterial=null;
  const people=[],cars=[];
  for(let i=0;i<140;i++){
    const x=(random()-.5)*57,z=65+random()*81,phase=random()*tau;
    const shirt=pick(['e45846','e79b30','29696d','427693','fbf3dc','e98778','49556d']);
    box(0,0,.54,.36,.84,.8,shirt);box(0,0,.4,.4,1.64,.42,'e1aa7f');box(0,-.03,.43,.46,1.92,.22,'493d36');
    for(const s of [-1,1]){box(s*.14,0,.19,.25,0,.91,'394654');box(s*.34,0,.14,.22,.75,.7,shirt)}
    const m=batch();m.rotation.y=phase;
    face([[-.3,0,-.17],[1.15,0,-1.14],[1.63,0,-.91],[.28,0,.24]],'a6a298');
    const shadow=batch();people.push({m,shadow,x,z,phase});
  }
  for(let i=0;i<16;i++){
    const color=pick(['f5f2de','cb5341','e6ab41','3b7f80','fbfbf3','5a6874']);
    box(0,0,2.26,5.1,.36,1,color);box(0,0,2,3.14,1.36,.78,'354d57');box(0,0,2.02,2.34,2.14,.12,color);
    for(const x of [-.83,.83]){box(x,2.57,.52,.16,.87,.23,white,'fffeb1');box(x,-2.57,.5,.16,.84,.25,'bb4330','ff4640');for(const z of [-1.58,1.58])box(x*1.32,z,.28,.8,.1,.67,'323636')}
    const m=batch(),s=i%2?1:-1;m.rotation.y=s>0?0:PI;cars.push({m,s,x:(i%4<2?-102:102)+s*2.4,z:(i>>2)*53+random()*19});
  }
  return function draw(t,width,yaw,pitch,y,z,sunset,night){
    U.time.value=t;U.sunset.value=sunset;U.night.value=night;
    for(const {m,shadow,x,z,phase} of people){
      const X=x+sin(phase)*.48*t,Z=z+cos(phase)*.91*t;
      m.position.set(X,.08+.08*abs(sin(phase+6*t)),Z);
      shadow.position.set(X,.058,Z);
    }
    for(const {m,x,s,z} of cars)m.position.set(x,.1,-20+((z+s*t*9+216)%216));
    const a=yaw*rad,b=pitch*rad;
    camera.position.set(800*sin(a)*cos(b),y+800*sin(b),z+800*cos(a)*cos(b));camera.lookAt(0,y,z);
    camera.left=-width/2;camera.right=width/2;camera.top=width*8/9;camera.bottom=-camera.top;camera.updateProjectionMatrix();renderer.render(scene,camera);
  };
}

// Painted atmospheric layers sit at infinity behind the model.
function skyPainter(canvas,paper){
 const c=canvas.getContext('2d'), rng=OM.random(2313), {sin,cos,tan,PI}=Math,deg=PI/180;
 const p=paper.getContext('2d'),data=p.createImageData(1080,1920);
 for(let i=0;i<data.data.length;i+=4){data.data[i]=data.data[i+1]=data.data[i+2]=109+146*rng();data.data[i+3]=255}p.putImageData(data,0,0);
 const cloudBands=Array.from({length:42},(_,i)=>({x:rng()*2550-450,y:55+rng()*642,w:110+rng()*355,h:2+rng()*12,i}));
 const city=Array.from({length:180},(_,i)=>({x:i*20-1240,w:10+rng()*29,h:18+rng()*69+(i%16===1?60:0),i}));
 const colour=(a,b,v)=>`rgb(${a.map((n,i)=>Math.round(n+(b[i]-n)*v))})`;
 return function sky(t,angle,pitch,fov,dusk,wide,depth,aim){
  const lens=960/tan(fov*deg/2), vertical=pitch*deg;
  const horizon=960-tan(vertical)*lens;
  const viewEnd=292/Math.max(.61,cos(angle*deg));
  const back=960+lens*(aim-viewEnd*sin(vertical))/(depth+viewEnd*cos(vertical));
  const skyline=back+(horizon+68-back)*smooth(t,9.15,11.7);
  const sx=540+tan((angle-74)*deg)*lens,sy=horizon-lens*tan((13.2-8.5*dusk)*deg);
  const sky=c.createLinearGradient(0,0,0,Math.max(730,horizon+66));
  sky.addColorStop(0,colour([219,235,224],[166,189,196],dusk));sky.addColorStop(.44,colour([248,238,209],[255,187,148],dusk));sky.addColorStop(1,colour([251,242,219],[255,224,148],dusk));
  c.fillStyle=sky;c.fillRect(0,0,1080,1920);
  if(wide<1){c.globalAlpha=1-wide;const wash=c.createLinearGradient(0,0,0,1800);wash.addColorStop(0,'#e5eee2');wash.addColorStop(.46,'#fff1d0');wash.addColorStop(1,'#f5efdd');c.fillStyle=wash;c.fillRect(0,0,1080,1920);c.globalAlpha=1}
  if(wide===0)return sx;
  c.save();c.globalAlpha=wide;
  if(sx>-850&&sx<1880){
   const aura=c.createRadialGradient(sx,sy,82,sx,sy,630);aura.addColorStop(0,'rgba(255,225,139,.76)');aura.addColorStop(.48,'rgba(255,189,115,.3)');aura.addColorStop(1,'rgba(255,174,121,0)');c.fillStyle=aura;c.fillRect(0,0,1080,1920);
   c.fillStyle='#fff9cf';c.beginPath();c.arc(sx,sy,96+dusk*17,0,2*PI);c.fill();
  }
  for(const {x,y,w,h,i} of cloudBands){
   const u=((x+angle*25+t*5)%2540)-715,v=skyline-y;
   if(u>1080||u+w<0)continue;
   c.fillStyle=i%3===2?'rgba(213,118,101,.24)':'rgba(255,244,208,.50)';
   c.beginPath();c.moveTo(u,v);c.bezierCurveTo(u+w*.25,v-h*.5,u+w*.45,v-h*1.7,u+w*.56,v-h);c.quadraticCurveTo(u+w*.7,v-2*h,u+w,v);c.quadraticCurveTo(u+w*.5,v+h*.5,u,v);c.fill();
   c.fillRect(u+w*.38,v+h*.66,w*.8,1.8);
  }
  for(let k=0;k<3;k++){
   c.fillStyle=colour([[222,222,194],[188,205,176],[128,171,148]][k],[[249,183,134],[225,151,122],[156,119,114]][k],dusk);
   c.beginPath();c.moveTo(-4,1920);
   for(let x=-4;x<1090;x+=5){let u=x-angle*(23+k*2)+110*k;let h=(147-k*53)+(sin(u*.006)*39+cos(u*.016)*17+sin(u*.032)*6+cos(u*.187)*2+sin(u*.47)*2)*(1-k*.16);c.lineTo(x,skyline-h)}
   c.lineTo(1090,1920);c.fill();
   if(k===2)for(const {x,w,h,i} of city){
    const X=(x+4200+angle*31)%3600-750;
    if(X>1100||X< -50)continue;
    const Y=skyline-h*(.94+.39*cos(x*.012));
    c.fillStyle=colour([111,155,142],[124,97,103],dusk);c.fillRect(X,Y,w,skyline+40-Y);c.fillRect(X+w*.23,Y-6,w*.55,7);
    c.fillStyle='rgba(255,219,171,.34)';c.fillRect(X,Y,w*.25,skyline+40-Y);if(i%3)for(let r=Y+5;r<skyline+30;r+=5)c.fillRect(X+w*.38,r,w*.54,1.4);
   }
  }
  // Layered riverside canopy hides the bases of the distant apartment blocks.
  for(let k=0;k<4;k++){
   c.fillStyle=colour([[139,173,139],[102,153,124],[85,141,113],[77,127,107]][k],[[179,129,108],[159,119,102],[137,111,96],[123,104,90]][k],dusk);
   c.beginPath();c.moveTo(-5,1920);
   for(let x=-5;x<1092;x+=3){
    const v=x-angle*(31.5+k*.74)+125*k;
    const y=skyline+31*k+18*sin(.0083*v)+8*cos(.043*v)+3.5*sin(.127*v)+2*sin(.823*v);
    c.lineTo(x,y);
   }
   c.lineTo(1092,1920);c.fill();
  }
  c.restore();return sx;
 };
}

// Mirror texture is rendered from geometry each frame. Wave crests break up the reflection.
function riverMaterial(U){
 return new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`
 varying vec3 pos,shade;uniform mat4 lightView;
 void main(){vec4 w=modelMatrix*vec4(position,1.);pos=w.xyz;shade=(lightView*w).xyz*.5+.5;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 pos,shade;uniform sampler2D mirror,shadowMap;
 uniform float time,sunX,dusk,wide;uniform vec2 boat;
 float hash(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.1013,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
 float noise(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
   vec2 uv=gl_FragCoord.xy/vec2(1080.,1920.);
   vec2 a=pos.xz;float dist=distance(cameraPosition,pos);
   float wash=noise(a*.026+time*.034),ripple=noise(vec2(a.x*1.06+.12*a.y,a.y*.153)+vec2(time*1.6,.34*time));
   float rip2=noise(vec2(a.x*2.9-.37*a.y,a.y*.36)+vec2(-2.2*time,time*.22));
   float grain=ripple*.61+rip2*.39;
   float shadow=0.;if(all(lessThan(abs(shade.xy-.5),vec2(.499))))shadow=step(texture2D(shadowMap,shade.xy).r,shade.z-.00038);
   vec3 water=mix(vec3(.105,.49,.47),vec3(.36,.72,.63),wash*.8+grain*.39);
   water=mix(water,vec3(.145,.43,.445)+wash*vec3(.20,.12,.08),dusk*.64);
   float glint=smoothstep(.74,.8,grain);water+=(grain-.48)*.10+glint*vec3(.22,.23,.17);
   float far=smoothstep(730.,2100.,dist)*wide;
   water=mix(water,vec3(.98,.72,.5),far*.74);
   water*=mix(vec3(1.),vec3(.58,.72,.76),shadow);
   vec2 jiggle=vec2(grain-.5,ripple-.5)*vec2(.021,.033)*(1.-far*.55);
   vec4 mirrorColor=texture2D(mirror,uv+jiggle);
   water=mix(water,mirrorColor.rgb*vec3(.86,.92,.87),mirrorColor.a*(.54+.19*grain));
   float dx=abs(uv.x-sunX+.042*(wash-.5));
   float path=exp(-dx*dx/(.009+.023*(1.-uv.y)));
   float sunset=wide*dusk*(1.-shadow*.75)*(1.-mirrorColor.a*.55);
   water=mix(water,vec3(1.,.664,.362),sunset*(path*.68+.23*exp(-3.*dx)));
   float shards=smoothstep(.77-path*.37,.83-path*.37,grain)*smoothstep(.03,.58,path);
   water=mix(water,vec3(1.,.95,.66),shards*sunset);
   vec2 s=a-boat;float trail=-s.x;float spread=abs(s.y)-3.3-trail*.226;
   float wake=(1.-smoothstep(.2,1.2+max(trail,0.)*.039,abs(spread+(rip2-.5)*1.4)))*(1.-smoothstep(10.,69.,trail))*smoothstep(-11.,-4.,trail);
   wake+=.65*smoothstep(9.,11.,trail)*(1.-smoothstep(16.,64.,trail))*(1.-smoothstep(1.,4.,abs(s.y)));
   water=mix(water,vec3(.94,1.,.84),wake*(.4+grain*.56));
   gl_FragColor=vec4(water,1.);
 }`});
}

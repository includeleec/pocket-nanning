(() => {
 const $=id=>document.getElementById(id), sky=$('sky').getContext('2d'),grain=$('grain').getContext('2d'),rng=OM.random(701);
 const {PI,sin,cos,max,min}=Math, tau=PI*2;
 const img=grain.createImageData(1080,1920);
 for(let i=0;i<img.data.length;i+=4){img.data[i]=img.data[i+1]=img.data[i+2]=105+150*rng();img.data[i+3]=255}
 grain.putImageData(img,0,0);
 const stars=Array.from({length:230},()=>[rng()*1080,rng()*1900,.6+rng()**4*3.2]);
 const layers=[[],[],[]];
 for(const layer of layers)for(let x=-2100;x<2400;){
   const w=25+rng()*80,h=60+rng()**1.4*330;
   const windows=[];
   for(let y=14;y<h;y+=13)for(let X=6;X<w-6;X+=9)if(rng()<.21)windows.push([X,y]);
   layer.push({x,w,h,windows});x+=w+3+rng()*9;
 }
 const mix=(a,b,u)=>a+(b-a)*u;
 function ease(t,a,b){const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
 const color=(a,b,u)=>`rgb(${[16,8,0].map(s=>mix((a>>s)&255,(b>>s)&255,u)).join(',')})`;
 function skyAt(t,night,angle,aim,pitch){
   const gold=ease(t,0,5.7),grad=sky.createLinearGradient(0,0,0,1920);
   const start=[0xe1ebdc,0xffebc9,0xffddb0,0xf9ead6,0xf6efdf],dusk=[0x7fa7c4,0xf5a592,0xffc889,0xf89876,0xd68a8c],blue=[0x131c49,0x233977,0x425a9b,0x2d4480,0x141f50];
   for(let i=0;i<5;i++)grad.addColorStop([0,.28,.50,.71,1][i],night>0?color(dusk[i],blue[i],night):color(start[i],dusk[i],gold));
   sky.fillStyle=grad;sky.fillRect(0,0,1080,1920);
   const cx=777-13*angle,cy=560+t*44+aim*4;
   sky.globalAlpha=1-ease(t,6.2,9.1);
   const light=sky.createRadialGradient(cx,cy,95,cx,cy,390);light.addColorStop(0,'#fff8b683');light.addColorStop(1,'#ffd58b00');sky.fillStyle=light;sky.fillRect(cx-400,cy-400,800,800);
   sky.fillStyle=color(0xffbb77,0xfff5c8,gold);sky.beginPath();sky.arc(cx,cy,110,0,tau);sky.fill();
   if(night>.08){
     for(const [x,y,r] of stars){
       sky.globalAlpha=night*(.62+.28*sin(2*t+x));sky.fillStyle='#ffeccc';
       const X=(x-angle*2+1080)%1080;
       sky.beginPath();sky.arc(X,y,r*.73,0,tau);sky.fill();
       if(r>3){sky.fillRect(X-.8,y-3*r,1.6,6*r);sky.fillRect(X-2*r,y-.8,4*r,1.6)}
     }
     sky.globalAlpha=night;sky.fillStyle='#fff6cd';sky.beginPath();sky.arc(927,314,47,-.1,PI*1.5);sky.arc(948,291,48,Math.PI*1.35,Math.PI*.32,true);sky.fill();
   }
   const close=ease(t,1.8,3.65)*(1-ease(t,11.8,13.35));
   if(close>0)for(let j=0;j<3;j++){
     const y=865+aim*10-pitch*8+j*155;
     const ink=color([0xde9481,0xb67c79,0x916979][j],[0x425991,0x243876,0x172958][j],night);
     sky.globalAlpha=close*(.62+j*.15);sky.fillStyle=ink;sky.fillRect(0,y,1080,1920-y);
     for(const b of layers[j]){
       const x=b.x+angle*(6+4*j);
       if(x+b.w<0||x>1080)continue;
       sky.fillStyle=ink;sky.fillRect(x,y-b.h,b.w,b.h+1);sky.fillRect(x+.14*b.w,y-b.h-11,.72*b.w,11);
       if(b.w>60)sky.fillRect(x+.4*b.w,y-b.h-28,3,17);
       sky.fillStyle=color([0xefac8e,0xe69982,0xc87b7a][j],0xffc57d,night);
       for(const [X,Y] of b.windows)sky.fillRect(x+X,y-b.h+Y,4,6);
     }
   }
   sky.globalAlpha=1;
 }
 // Time, orthographic width, azimuth, elevation, focus X/Y/Z, in metres.
 const keys=[
   [0,201,-30,28,0,26,9],[1.6,176,-24,26,0,26,10],
   [3.9,54,-9,14,-14,17,22],[4.8,46,0,10,-3,16,17],
   [6.2,43,24,6,32,29,2],[7.7,29,48,8,46,57,0],
   [8.85,31,51,12,41,78,0],[10.1,67,38,13,19,74,0],
   [11.9,113,8,12,0,51,4],[13.45,169,-14,23,0,32,8],[15,190,-23,26,0,26,9]
 ];
 function pose(t){
   let i=0;while(i<keys.length-2&&keys[i+1][0]<t)i++;
   const a=keys[max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[min(i+2,keys.length-1)],dt=c[0]-b[0],u=(t-b[0])/dt;
   return b.map((v,j)=>v+(c[j]-v)*u*u*(3-2*u)+u*(1-u)*dt*((c[j]-a[j])*(1-u)/(c[0]-a[0])-(d[j]-b[j])*u/(d[0]-b[0]))).slice(1)
 }
 const render=buildPark($('park'));
 function frame(t){
   const poseNow=pose(t),night=ease(t,5.7,10.5);
   skyAt(t,night,poseNow[1],poseNow[4],poseNow[2]);render(t,night,...poseNow);
   $('heading').style.opacity=1-ease(t,1.58,2.45)+ease(t,13,13.85);
   $('heading').style.color=t<7?'#ab482d':'#ffc87a';$('head').style.color='#184937';
   $('head').style.opacity=t<7?1:0;$('last').style.opacity=t<7?0:1;
 }
 const tl=gsap.timeline({paused:true});window.__timelines={film:tl};
 tl.addLabel('scene:sunset',0).addLabel('scene:carousel',3.9).addLabel('scene:ascent',6.2).addLabel('scene:illumination',8.85).addLabel('scene:blue-hour',11.9);
 OM.clock(tl,frame,15);frame(0);
})();

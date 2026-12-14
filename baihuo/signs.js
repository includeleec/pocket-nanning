// Store mark from https://www.nnbh.com.cn/template/www/images/logo.png
// The campaign posters are original illustrations for this miniature.
function shopGraphics(scene){
 const T=THREE,mark=new Image(),cache=new Map(),red='#c8332c',cream='#fff4d1';mark.src=logoPNG;
 const ready=Promise.all([mark.decode(),document.fonts.load('80px Kai'),document.fonts.load('80px Hei'),document.fonts.load('80px EB')]);
 function graphic(key,width,height,paint){
  if(!cache.has(key)){
   const can=document.createElement('canvas');can.width=width;can.height=height;
   const ctx=can.getContext('2d'),map=new T.CanvasTexture(can);map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
   const material=new T.MeshBasicMaterial({map,alphaTest:.42});cache.set(key,material);
   ready.then(()=>{paint(ctx,width,height);map.needsUpdate=true});
  }
  return cache.get(key);
 }
 function panel(mat,a,b,y,h){
  const dx=b[0]-a[0],dz=b[1]-a[1];const m=new T.Mesh(new T.PlaneGeometry(Math.hypot(dx,dz),h),mat);
  m.rotation.y=-Math.atan2(dz,dx);m.position.set((a[0]+b[0])/2,y+h/2,(a[1]+b[1])/2);scene.add(m);
 }
 function text(c,str,x,y,size,color,font='Hei',maxWidth=2000){c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.font=`${size}px ${font}`;c.fillText(str,x,y,maxWidth)}
 function sign(str,color=cream,font='Hei',ratio=5){return graphic(str+color+font,Math.round(160*ratio),160,(c,w)=>text(c,str,w/2,79,130,color,font,w*.97))}
 function circle(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function flower(c,x,y,r,rotation){c.save();c.translate(x,y);c.rotate(rotation);c.scale(r/100,r/100);
  for(let j=0;j<5;j++){c.rotate(Math.PI*.4);c.beginPath();c.moveTo(0,4);c.bezierCurveTo(-69,-47,-47,-104,-5,-97);c.bezierCurveTo(32,-111,76,-80,0,4);c.fillStyle=['#e64232','#ff7742','#f35a43','#e64944','#ff8051'][j];c.fill();
   c.fillStyle='#b82c2f';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-18,-16,-8,-52);c.lineTo(3,-27);c.lineTo(12,-47);c.lineTo(0,0);c.fill()}
  circle(c,0,0,12,'#ffe8a5');for(let i=0;i<11;i++)circle(c,25*Math.sin(i*.57),25*Math.cos(i*.57),3.6,'#ffdf68');c.restore()}
 function leaf(c,x,y,len,angle,col){c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-len,-len*.68,0,-len);c.quadraticCurveTo(len*.49,-len*.58,0,0);c.fill();c.beginPath();c.moveTo(0,0);c.lineTo(-len*.12,-len*.73);c.strokeStyle='#eada8d';c.lineWidth=3;c.stroke();c.restore()}
 const north=graphic('hibiscus',640,800,c=>{
  c.fillStyle='#176e73';c.fillRect(0,0,640,800);circle(c,314,341,285,'#fcdf94');circle(c,316,343,268,'#fdf1c6');
  for(let i=0;i<6;i++){leaf(c,-25,780,323+i*20,i*.25,'#418c70');leaf(c,665,730,375-i*30,-i*.32,'#69a866')}
  flower(c,103,557,172,-.25);flower(c,513,595,198,.18);flower(c,278,687,116,-.28);flower(c,582,92,98,.4);
  text(c,'南 百',320,220,83,'#176455','Kai');text(c,'1956',320,340,156,red,'EB');text(c,'N A N N I N G',320,427,29,'#176455','EB');
 });
 const south=graphic('south',960,480,c=>{
  c.fillStyle='#ba312c';c.fillRect(0,0,960,480);circle(c,470,205,186,'#f3be56');circle(c,470,205,175,'#ba312c');
  for(const s of [0,960]){leaf(c,s,480,462,s?-.67:.67,'#337660');flower(c,s,363,203,.3);flower(c,s?830:130,96,87,-.1)}
  text(c,'老 字 号',470,142,64,cream,'Kai');text(c,'南 百',470,250,128,cream,'Kai');text(c,'1 9 5 6',470,344,45,'#ffd582','EB');
 });
 const bridge=graphic('river',1536,300,c=>{
  c.fillStyle='#99d9cf';c.fillRect(0,0,1536,300);circle(c,1095,141,114,'#ffda80');
  for(let i=0;i<2;i++){for(let j=0;j<28;j++){c.fillStyle=['#65a995','#317c72'][i];const h=45+53*Math.cos(j+i*5)**4;c.fillRect(j*59,198-h+i*33,56,120)}}
  c.fillStyle='#277883';c.fillRect(0,228,1536,72);c.strokeStyle=cream;c.lineWidth=6;
  c.beginPath();c.moveTo(650,221);c.lineTo(1536,221);c.moveTo(800,226);c.quadraticCurveTo(1035,-123,1290,226);c.stroke();
  for(let i=1;i<24;i++){const f=i/24;c.fillRect(800+490*f,226-680*f*(1-f),1,680*f*(1-f));c.strokeRect(800+490*f,226-680*f*(1-f),.5,680*f*(1-f))}
  flower(c,1480,245,189,.2);flower(c,58,99,151,.15);text(c,'绿 城 南 宁',447,143,118,cream,'Kai');
 });
 const logo=graphic('logo',820,240,(c,w,h)=>{c.fillStyle='#fffae9';c.fillRect(0,0,w,h);c.globalCompositeOperation='multiply';c.drawImage(mark,0,0,w,h)});
 const emblem=graphic('symbol',300,267,(c,w,h)=>{c.fillStyle='#fffae9';c.fillRect(0,0,w,h);c.globalCompositeOperation='multiply';c.drawImage(mark,0,0,79,67,0,0,w,h)});
 return {sign,panel,north,south,bridge,logo,emblem};
}

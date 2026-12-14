function environment({box,beam,flat,ellipse,ball,slab,extrude,edge,shops,roofPlant,sign,rng,pick}){
 const {sin,cos,PI}=Math,ivory='fff4dc',ink='415751',metal='718783',brass='d4a04d',red='cd3927',leaf=['65a245','87ad44','438944','428648','428454','5f9c50','519045','8da543'];
 function shophouse(x,z,w,levels,colour){const h=5.4+3.28*levels;
  box(x,z-8,w,16,.08,h,colour);box(x,z-8,w+.33,16.44,h+.08,.45,ivory);slab(x,z-8,w-1.3,14.1,h+.54,'aeaf9e');
  for(let j=0;j<levels;j++){
   const y=5.48+j*3.28;box(x,z,w,.46,y,.28,ivory);for(let i=0;i<4;i++){
    const X=x+(i-1.5)*w/4;box(X,z,w*.171,.32,y+.7,2.1,'527980');box(X,z+.23,.11,.19,y+.71,2.1,ivory);box(X,z+.21,w*.184,.18,y+2.29,.1,ivory);
    box(X,z+.27,w*.19,.75,y+.59,.15,ivory);
    if(i%2){box(X,z+.3,1.13,.46,y+.52,.68,'d4d4be');for(let k=0;k<3;k++)box(X,z+.55,.94,.05,y+.61+.17*k,.08,'808d81')}
   }
   for(const s of [-1,1]){box(x+s*w/2,z-8,.21,15.91,y+.6,2.08,'6c8882');for(let i=0;i<5;i++)box(x+s*w/2,z-1.55-i*3.18,.36,1.52,y+.4,2.45,colour)}
  }
  roofPlant(x,z-9,h+.55,6.5,4);
 }
 const walls=['e9ba86','f3d8b1','d49972','f6e3bd','d9ddc5'];
 for(const [x,z,k] of [[-90,-80,3],[-24,-92,3],[0,-92,4],[84,-90,4],[-87,-46,3],[-87,-64,4],[88,-50,3],[87,-70,4]])shophouse(x,z,14,k,pick(walls));
 for(const [x,n] of [[-93,4],[40,4]]){
  for(let j=0;j<n;j++){const X=x+6.5+j*13;shophouse(X,57,13,[2,1,2,3][j],walls[j]);
   const a=[X+6.5,41],b=[X-6.5,41];shops(a,b,[['生榨米粉','凉茶'],['老友粉','酸嘢'],['糕点','柠檬茶'],['鲜花','水果']][j],true);
   const side=edge(a,b);for(let i=0;i<4;i++)for(let k=0;k<2;k++){const m=(i+.5)*3.25,y=5.9+3.28*k;if(k===1&&j===1)continue;side.strip(m,2.1,y,2.18,.13,'406e73',.25);side.strip(m,.11,y,2.18,.23,ivory);side.strip(m,2.45,y-.09,.17,.53,ivory,.64)}
  }
 }
 function tree(x,z,h){const r=h*(.25+.11*rng()),c=pick(leaf);extrude(ellipse(x,z,.19,.19,7),.02,h*.73,'69513b');
  for(let i=0;i<6;i++){
   const a=i*2.39+x,r1=i===0?0:.65*r,X=x+sin(a)*r1,Z=z+cos(a)*r1,Y=i===0?h:h*(.64+rng()*.22);
   if(i)beam([x,h*.37,z],[X,Y,Z],.22,'654f38');ball(X,Y,Z,r*(.6+rng()*.29),r*.68,r*.75,c,7);
   for(let j=0;j<3;j++){const angle=a+j*2.07;ball(X+sin(angle)*r*.57,Y+r*.35,Z+cos(angle)*r*.53,r*.38,r*.43,r*.43,j?c:pick(leaf),6)}
  }
 }
 function flowers(x,z,w){box(x,z,w,1.25,.05,.47,'cfb892');box(x,z,w+.23,1.41,.52,.19,ivory);
  for(let i=0;i<w;i++){ball(x-w/2+i+.5,.91,z,.75,.6,.72,pick(leaf),6);for(let j=0;j<5;j++)ball(x-w/2+i+rng(),1.27+rng()*.18,z+rng()-.5,.19,.19,.2,pick(['ffe177','e66035','ec7747','e75060']),5)}
 }
 for(let x=-94;x<=94;x+=8)if(Math.abs(x)>10)tree(x,-105,7+rng()*6);
 for(let z=-99;z< -11;z+=7)for(const x of [-95,95])tree(x,z,7+rng()*6);
 for(let i=0;i<7;i++)for(const s of [-1,1]){const z=-88+i*8;tree(.446*z+11*s,z,6+rng()*4)}
 for(const x of [-89,-75,-62,-46,-32,35,50,66,80,92]){flowers(x,-9.6,6);tree(x,-9.58,5.6+rng()*3.2)}
 for(const x of [-92,-82,-70,-60,-48,-36,-24,39,52,64,73,84,93]){tree(x,26,6+rng()*2.5);flowers(x,25.8,7)}
 for(const x of [-87,-73,-55,-39,-27,46,55,69,83,91])tree(x,37.5,7+rng()*3);
 for(let z=43;z<57;z+=5)for(const x of [-34,-18,-4,9,36])tree(x,z,6+rng()*3);
 for(const x of [-79,-54,-27,30,55,83])for(const s of [-1,1]){
  const z=7+s*15.8;box(x,z,.37,.37,.05,.88,ink);box(x,z,.17,.17,.86,7.34,metal);
  beam([x,7.5,z],[x,8.7,z-2.05*s],.2,metal);beam([x,8.7,z-2.05*s],[x,8.69,z-3.86*s],.2,metal);
  box(x,z-3.83*s,.65,1.66,8.63,.21,metal);box(x,z-3.83*s,.52,1.29,8.52,.13,ivory);
  for(const j of [-1,1]){const X=x+j*.83;beam([x,6.49,z],[X,6.67,z],.1,brass);ball(X,6.08,z,.55,.53,.53,red,10);box(X,z,.26,.26,5.54,.11,brass);box(X,z,.08,.08,5.02,.54,'ffbc45')}
 }
 for(const [x,z,s] of [[-18,-8.76,-1],[25,22.85,1],[16,-8.68,-1],[-10,22.85,1]]){
  box(x,z,.2,.2,.05,6.05,metal);box(x,z,.49,.47,.05,.79,ink);box(x,z,.75,.68,4.36,1.89,ink);
  for(let i=0;i<3;i++)ball(x,5.88-.56*i,z+.37,.245,.245,.11,['884535','6c6045','67df90'][i]);
  if(x===16||x===-18){const e=edge([x-4.6,z],[x,z]);e.strip(2.3,4.6,4.68,1.35,.16,'147b75',.34);e.strip(2.3,4.59,4.57,.11,.22,ivory,.31);e.board(2.3,4.1,4.75,1.15,.23,sign(x===16?'朝 阳 路':'新 华 街','#fff8df','Hei',4))}
 }
 // Bus stop and taxi rank on the far pavement.
 for(const x of [-50,47]){
  for(let i=-2;i<=2;i++)box(x+i*3,29,.14,.18,.05,3.36,ink);
  box(x,29,12.83,3.46,3.36,.27,'26746a');box(x,29,12.91,3.6,3.62,.15,'87b299');box(x,29,12.5,.36,2.76,.57,'24685d');
  box(x,28,11.6,.6,.5,.22,'b67641');for(const i of [-1,1])box(x+4.6*i,28,.5,.55,.07,.45,metal);
 }
}

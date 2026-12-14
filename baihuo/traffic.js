function traffic({box,beam,flat,ellipse,ball,slab,extrude,face,flush,rng,pick,setSwing}){
 const {PI,min,max,abs,sin,cos}=Math,ink='263d43',hair='3a342c',skin='efb788',ivory='fff7dc',tyre='2c3535',glass='32616c',gold='ffc456',mint='209677',ruby='db402c';
 const shirts=['d64431','397b86','eaa543','337862','f6e2c4','42567c','bc4643','699997','dd7452','fef4d5'],vehicles=[],walkers=[];
 function wheel(x,z,r){for(const [size,depth,c] of [[1,.12,tyre],[.55,.14,'c1c4b7'],[.2,.15,ink]]){
  const ring=ellipse(x,r+.06,r*size,r*size,12);for(const s of [-1,1])face(ring.map(([a,b])=>[a,b,z+s*depth]),c);
  if(size===1)for(let i=0;i<12;i++){const [X,y]=ring[i],[u,v]=ring[(i+1)%12];face([[X,y,z-depth],[u,v,z-depth],[u,v,z+depth],[X,y,z+depth]],tyre)}
 }}
 function bus(colour){
  box(0,0,11.65,2.66,.42,1.11,ivory);box(0,0,11.61,2.69,.58,.66,colour);box(0,0,11.63,2.71,1.28,.1,gold);
  box(0,0,11.49,2.65,1.52,1.55,ink);box(0,0,11.58,2.68,3.05,.34,ivory);
  box(-1,0,5.6,1.88,3.39,.4,'dddaca');for(let i=0;i<3;i++){flat(ellipse(-2.62+i*1.46,0,.55,.55,12),3.8,ink);flat(ellipse(-2.62+i*1.46,0,.33,.33,12),3.82,'a1afa5')}
  for(const s of [-1,1]){
   for(let i=0;i<9;i++){const x=-5+i*1.24;
    box(x,1.332*s,1.11,.06,1.61,1.31,i%2?'477885':'38606a');box(x,1.37*s,1.13,.04,2.52,.058,ink);
    if(i===4||i===8){box(x,1.363*s,1.18,.08,.45,2.55,ink);for(const j of [-1,1])box(x+j*.274,1.412*s,.46,.023,.61,2.18,glass)}
    else{box(x,1.37*s,.97,.05,1.61,.28,'38545b');ball(x-.24,2.1,1.39*s,.21,.21,.032,'273f42');box(x-.23,1.382*s,.48,.036,1.67,.34,'284950')}
   }
   for(const x of [-3.65,3.4])wheel(x,s*1.3,.59);
   for(let j=0;j<3;j++)beam([1.13+j*.53,.66,s*1.38],[1.57+j*.53,1.19,s*1.38],.15,ivory);
   box(5.85,.92*s,.11,.56,.81,.25,'ffedac');box(-5.84,.97*s,.13,.39,.68,.5,ruby);box(5.48,s*1.52,.5,.12,2.54,.14,ink);box(5.68,s*1.59,.21,.18,2.21,.46,ink);
  }
  box(5.79,0,.1,2.42,1.26,1.51,glass);box(5.82,0,.12,1.59,2.68,.4,tyre);for(let i=-3;i<=3;i++)box(5.893,i*.18,.03,.12,2.76,.22,'ffb84d');box(5.9,0,.13,.58,.57,.2,gold);
 }
 function car(c){box(0,0,4.48,1.91,.37,.77,c);box(-.18,0,3.08,1.8,1.13,.32,glass);box(-.24,0,2.46,1.72,1.45,.31,glass);box(-.24,0,2.39,1.74,1.76,.12,c);
  if(c===mint)box(0,0,.44,.77,1.88,.28,ivory);
  for(const s of [-1,1]){box(2.24,s*.65,.09,.49,.72,.26,ivory);box(-2.24,s*.66,.11,.46,.77,.25,ruby);box(-.32,s*.89,.15,.089,1.11,.65,c);box(.91,s*.99,.34,.22,1.24,.19,c);
   for(const x of [-1.44,1.44])wheel(x,s*.91,.37)}box(2.28,0,.1,.52,.52,.17,'24799a')}
 function scooter(){const c=pick([ivory,'7cc3b2',ruby,'f0b045','467da0','db7861']),top=pick(shirts),pants=pick(['526778','3c4859','343847']);
  for(const X of [-.62,.65])wheel(X,0,.285);
  box(-.03,0,1.26,.47,.27,.19,c);box(-.48,0,.84,.58,.46,.32,c);box(-.44,0,.85,.53,.78,.13,ink);
  beam([.47,.36,0],[.62,1.16,0],.28,c);box(.61,0,.29,.51,1.06,.22,c);box(.78,0,.07,.31,1.11,.11,ivory);box(.85,0,.29,.46,.74,.23,ink);
  box(.56,0,.09,.94,1.16,.086,ink);box(-.83,0,.1,.32,.53,.14,ruby);
  if(rng()<.42){box(-.97,0,.57,.67,.91,.52,c);box(-.97,0,.61,.72,1.38,.12,ink)}
  box(-.16,0,.44,.46,.91,.56,top);ball(-.13,1.68,0,.237,.26,.23,skin);ball(-.17,1.81,0,.28,.2,.267,pick([ivory,ruby,ink,gold]));box(.055,0,.28,.43,1.79,.068,ink);
  for(const j of [-1,1]){const z=j*.23;beam([-.19,1,z],[.18,.86,z],.23,pants);beam([.18,.86,z],[.17,.51,z],.18,pants);box(.22,z,.31,.15,.44,.12,ivory);beam([-.18,1.37,z],[.18,1.17,j*.32],.16,top);beam([.18,1.17,j*.32],[.56,1.2,j*.39],.11,skin);beam([.56,1.17,j*.38],[.61,1.41,j*.49],.045,ink);ball(.61,1.42,j*.49,.052,.066,.099,ink)}
 }
 function lane(kind,s,z,start,speed,col){
  const [l,d]=kind==='bus'?[12,2.8]:kind==='car'?[4.6,2]:[2.3,.8];
  flat(ellipse(.27*s,-.19*s,l*.58,d*.62,12),.036,'515f5f');
  if(kind==='bus')bus(col);else if(kind==='car')car(col);else scooter();
  const m=flush();m.rotation.y=s>0?0:PI;vehicles.push({m,z,start,s,speed,l});
 }
 for(const s of [-1,1]){
  for(let i=-1;i<2;i++)lane('bus',s,7+s*6.7,(s<0?70:-33)+i*84,8,i?'158279':'239866');
  for(let i=0;i<11;i++)lane('car',s,7+s*2.51,i*18-93+rng()*6,10.7,pick([ivory,mint,'d6533b','ebc173','486881',ivory]));
  for(let j=0;j<3;j++)for(let i=0;i<19;i++)lane('scooter',s,7+s*(10.25+j*1.51),i*10.4-95+rng()*6,5.3+j*.69);
 }
 function person(x,z,a,speed,scale,umbrella){
  const colour=pick(shirts),pants=pick(['42535f','363c49','466371','66544d']),bag=rng()<.54;
  flat(ellipse(.34,-.12,.67,.27,8),.012,'a4a794');
  for(const j of [-1,1]){setSwing(.32*j);box(0,j*.127,.18,.163,.14,.67,pants);box(.04,j*.127,.27,.17,.036,.12,pick([ink,ivory]))}
  setSwing(0);box(0,0,.37,.46,.79,.57,colour);ball(0,1.35,0,.19,.25,.25,colour);
  ball(.025,1.67,0,.226,.24,.22,skin);ball(-.02,1.79,0,.245,.174,.245,hair);
  if(rng()<.38)ball(-.19,1.57,0,.16,.22,.21,hair);
  for(const j of [-1,1]){beam([0,1.36,j*.25],[j*.09,.99,j*.33],.17,colour);beam([j*.09,.99,j*.33],[j*.15,.82,j*.33],.12,skin)}
  if(bag){box(.15,.37,.41,.185,.37,.4,pick(['d84d36','f7d17e','217560',ivory]));box(.15,.37,.23,.06,.77,.09,'886336')}
  if(umbrella){const c=pick(['e96444','e4aa47','3b8a82','ed9b84']);beam([.15,.8,.33],[.15,2.46,.33],.045,ink);
   for(let i=0;i<10;i++){const point=j=>[.15+.89*sin(j*PI/5),2.16,.33+.89*cos(j*PI/5)];face([point(i),point(i+1),[.15,2.48,.33]],i%2?ivory:c)}}
  const m=flush();m.rotation.y=-a;m.scale.setScalar(scale);walkers.push({m,x,z,a,speed,phase:rng()*PI*2});
 }
 for(let i=0;i<107;i++){
  const x=rng()*164-82,z=-10.9-rng()*(abs(x+5)<17?1:4.4);const dir=i%2?0:PI;
  person(x,z,dir,.62+rng()*.58,.81+rng()*.34,i%13===0);
 }
 for(let i=0;i<66;i++){
  const x=rng()*160-80;person(x,abs(x-12)<18?23+rng()*2.5:30+rng()*5.2,i%2?0:PI,.61+rng()*.56,.82+rng()*.26,i%9===0);
 }
 for(let i=0;i<32;i++){
  const z=-27+rng()*11,s=i%2?1:-1,x=.446*z+s*(8.45+rng()*3.6);person(x,z,1.15+(i%4<2?PI:0),.63,.92+rng()*.21,false);
 }
 return t=>{
  for(const {m,z,start,s,speed,l} of vehicles){const x=((start+s*t*speed+500)%200)-100;const scale=min(1,max(0,(98-abs(x))/(l*.62)));m.visible=scale>.02;m.scale.setScalar(scale);m.position.set(x,.052,z)}
  for(const {m,x,z,a,speed,phase} of walkers){const d=(t-7.5)*speed;m.position.set(x+cos(a)*d,.071+abs(sin(phase+t*7.8))*.055,z+sin(a)*d)}
 };
}

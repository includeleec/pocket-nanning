// All characters face local +z. Articulated groups use absolute timeline time.
function cast({group,box,oval,facet,rod,drum,shadow,glow,sign,range,pick}){
 const {PI,cos,sin,atan2,sqrt,hypot}=Math;
 const hair='322835',ink='24253a',cream='fff1d6',skin='ffbd88',red='ea4837',teal='218675',gold='ffb12d',metal='acb5bb';
 const colors=[gold,red,'e8e4c7','57adc4','469d87','e0767a','5d73bd','f78538','79b64d'];
 const animate=[];
 function face(h,style){
  const tone=pick(['ffc28a','ffb47b','f9b383','f6c396']);
  return group(0,h,0,0,()=>{
   oval(0,0,0,.224,.238,.21,tone);
   for(const s of [-1,1]){
    oval(s*.213,-.027,.004,.044,.054,.041,tone);
    oval(s*.083,.002,.192,.016,.026,.014,ink);
    oval(s*.124,-.055,.162,.036,.017,.017,'e88868');
    rod([s*.034,-.093,.194],[0,-.103,.193],.006,'96483e');
   }
   oval(0,.104,-.042,.244,.176,.214,hair);oval(0,.018,-.119,.226,.202,.148,hair);
   for(const s of [-1,1])oval(s*.191,.055,.061,.041,.114,.057,hair);
   if(style==='cook'){
    drum(0,.207,0,.23,.139,cream);drum(0,.16,0,.237,.027,red);
    for(let a=-1;a<=1;a++)oval(.134*a,.298,0,.146,.112,.211,cream)
   }else if(style==='helmet'){
    oval(0,.123,-.034,.283,.242,.281,gold);drum(0,.121,-.033,.283,.041,cream);oval(0,.121,.166,.213,.029,.16,gold);
    for(let s of [-1,1]){rod([s*.203,.066,.051],[s*.133,-.168,.047],.015,ink);rod([s*.133,-.168,.047],[0,-.224,.047],.014,ink);oval(s*.252,.071,0,.031,.054,.047,ink)}
   }else if(style==='bun'){oval(0,.226,-.184,.128,.147,.142,hair);oval(0,.194,-.205,.14,.033,.162,red);oval(.079,.132,.126,.143,.075,.097,hair,[0,0,.33])}
   else if(style==='long'){oval(0,-.126,-.143,.243,.314,.147,hair);oval(-.088,.119,.136,.137,.071,.077,hair,[0,0,.39])}
   else {for(let i=-1;i<=1;i++)oval(i*.115,.121,.131,.081,.068,.068,hair,[0,0,.28])}
  })
 }
 function limb(a,b,r,color){rod(a,b,r,color);oval(...b,r,r,r,color)}
 function person(x,z,yaw,pose,color,size=1){
  const phase=range(0,6.28),seated=pose==='eat'||pose==='ride',cook=pose==='cook'||pose==='vendor';
  const base=seated?(pose==='ride'?.778:.547):.78, shoulder=base+.456;
  const pants=pick(['33435d','41475b','4f626c','593641']);
  let head,arm=[],leg=[],coat;
  const g=group(x,0,z,yaw,()=>{
   if(pose!=='ride')shadow(0,0,.98,.64,.071);
   if(pose==='eat'){
    drum(0,.436,0,.258,.081,red);for(let a of [-1,1])for(let b of [-1,1])rod([a*.177,.012,b*.166],[a*.124,.42,b*.126],.032,red)
   }
   for(const s of [-1,1]){
    leg.push(group(.113*s,base,0,0,()=>{
     const ride=pose==='ride',knee=seated?[0,-.028,.366]:[0,-.342,.011], heel=seated?[0,ride?-.474:-.451,ride?.351:.341]:[0,-.68,.003];
     limb([0,0,0],knee,.093,pants);limb(knee,heel,.079,pants);oval(0,heel[1]-.016,heel[2]+.045,.092,.069,.15,cream)
    }))
   }
   coat=group(0,base,0,0,()=>{
    oval(0,.015,0,.215,.125,.148,pants);drum(0,.269,0,.22,.466,color,1.031,undefined,10);oval(0,.477,0,.227,.087,.205,color);drum(0,.549,0,.091,.144,skin);
    head=face(.731,cook?'cook':pose==='ride'?'helmet':pick(['bun','short','long','short']));
    if(cook){box(0,.211,.201,.31,.555,.039,teal);for(let s of [-1,1])rod([s*.119,.476,.213],[s*.085,.544,.018],.021,teal);box(0,.23,.224,.19,.118,.012,'429985')}
    if(pose==='walk'||pose==='wait'){
      rod([.156,.521,.173],[-.213,.134,.161],.022,ink);box(-.234,.123,.071,.167,.239,.211,'bd6436');box(-.234,.155,.182,.159,.086,.018,'e68d4e');
    }
    for(const s of [-1,1]){
     if(pose==='cook'&&s>0)continue;
     arm.push(group(.226*s,.456,0,0,()=>{
      let elbow=[.033*s,-.238,.018],hand=[.043*s,-.464,.104];
      if(cook){elbow=[.079*s,-.101,.221];hand=[.108*s,.04,.494]}
      if(pose==='eat'){elbow=[.033*s,-.226,.132];hand=[-.076*s,-.049,.337]}
      if(pose==='ride'){elbow=[.041*s,-.16,.215];hand=[.018*s,-.111,.497]}
      limb([0,0,0],elbow,.084,color);limb(elbow,hand,.061,skin);oval(...hand,.073,.075,.071,skin);
      if(pose==='eat'&&s===1)for(let d of [-1,1])rod([hand[0]+d*.021,hand[1]+.075,hand[2]-.078],[hand[0]-.112+d*.006,hand[1]-.074,hand[2]+.159],.009,'9f5f33');
      if(pose==='wait'&&s<0){rod(hand,[hand[0],hand[1]-.14,hand[2]],.014,cream);oval(hand[0],hand[1]-.211,hand[2],.127,.164,.099,'ffda90')}
     }))
    }
   })
  });g.scale.setScalar(size);
  animate.push((t,lift)=>{
    const p=t*2.17+phase;
    head.rotation.y=.172*sin(p*.56);head.rotation.x=.08+.058*sin(p);
    if(pose==='walk'){
     let stride=sin(t*5.63+phase);coat.position.y=base+.034*stride*stride;
     for(let i=0;i<2;i++){arm[i].rotation.x=(2*i-1)*.31*stride;leg[i].rotation.x=(1-2*i)*.40*stride}
    }else if(pose==='eat'){
      const bite=.5+.5*sin(p);arm[1].rotation.x=-.91*bite;head.rotation.x=.35-.16*bite;
    }else if(cook){arm[0].rotation.y=.39*sin(p);arm[0].rotation.x=.081+.12*sin(p*2);head.rotation.x=.159+.08*sin(p);head.rotation.y=-.17-.16*lift}
    else if(pose==='ride'){let park=smooth(t,4.91,5.91);head.rotation.y=.82*park;leg[1].rotation.x=park*.73;leg[1].rotation.z=.298*park;coat.rotation.x=.097-.084*park}
    else arm[0].rotation.x=.125*sin(p)
  });
  return g
 }
 // The cook's forearm follows the knob of the lifted steamer lid.
 person(.052,-2.884,0,'cook',cream);let upper,lower,hand;
 function joint(radius,c){return group(0,0,0,0,()=>{drum(0,.5,0,radius,1,c,1,undefined,9)})}
 upper=joint(.086,cream);lower=joint(.061,skin);hand=group(0,0,0,0,()=>oval(0,0,0,.072,.076,.067,skin));
 const elbow=group(0,0,0,0,()=>oval(0,0,0,.078,.078,.078,skin));
 const up=new THREE.Vector3(0,1,0),dir=new THREE.Vector3();
 function reach(g,a,b){dir.subVectors(b,a);g.position.copy(a);g.scale.y=dir.length();g.quaternion.setFromUnitVectors(up,dir.normalize())}
 const shoulder=new THREE.Vector3(.278,1.24,-2.884);
 animate.push((t,lift)=>{
  hand.position.set(-.258+.671*lift+.132*sin(.765*lift),1.489+.361*lift+.132*cos(.765*lift)*cos(.51*lift),-2.29-.105*lift-.132*cos(.765*lift)*sin(.51*lift));
  elbow.position.lerpVectors(shoulder,hand.position,.49);elbow.position.x+=.069+.237*lift;elbow.position.y-=.066;
  reach(upper,shoulder,elbow.position);reach(lower,elbow.position,hand.position)
 });
 for(const i of [-2,-1,1,2]){
  person(i*4.6,-2.938,0,'vendor',pick([cream,'ffd57c','e9ae78','efa64d']));
  for(let j=-1;j<=1;j++)person(i*4.6+j*.718,-1.183+range(-.18,.19),PI+range(-.3,.31),'wait',pick(colors),range(.88,1.06))
 }
 for(let s of [-1,1])for(let [x,z] of [[3.64,2.95],[8.92,2.77],[7.65,5.66]])for(let side of [-1,1])person(x*s+.842*side,z+.066*side,-side*PI/2-.074,'eat',pick(colors),1);
 person(1.46,-1.127,PI+.26,'wait','ef9442',.97);person(1.925,-.521,PI+.58,'wait','e48b94',.893);
 for(const [x,z,dx] of [[-9.91,1.425,.724],[-9.12,1.391,.721],[10.36,.734,-.738],[9.51,.713,-.744],[-7.15,3.89,.967],[6.622,4.564,-.89],[-6.392,3.87,.966]]){
  const g=person(x,z,dx>0?PI/2:-PI/2,'walk',pick(colors),range(.873,1));animate.push(t=>g.position.x=x+dx*t)
 }
 function scooter(x,z,yaw,c,rider){return group(x,.006,z,yaw,()=>{
  shadow(0,0,.95,2.53);box(0,.272,0,.39,.092,1.066,ink);
  for(let side of [-1,1]){
   const Z=side*.569;
   drum(0,.231,Z,.231,.106,'222533',1,[0,0,PI/2],24);
   drum(0,.231,Z,.152,.111,metal,1,[0,0,PI/2],24);
   drum(0,.231,Z,.122,.127,'3c4852',1,[0,0,PI/2]);
   drum(0,.231,Z,.072,.141,metal,1,[0,0,PI/2]);
   rod([side*.085,.231,.569],[side*.085,.657,.526],.023,metal);
   rod([side*.086,.231,-.569],[side*.086,.441,-.374],.042,ink);
   rod([0,1.108,.48],[side*.321,1.108,.48],.033,ink);
   rod([side*.184,1.113,.48],[side*.291,1.312,.599],.014,ink);
   oval(side*.291,1.321,.601,.066,.061,.032,metal)
  }
  oval(0,.462,.599,.111,.064,.235,c);oval(0,.528,-.361,.248,.23,.476,c);
  box(0,.563,-.818,.226,.064,.023,'+f83223');box(0,.477,-.821,.173,.079,.025,'54b78d');
  oval(0,.694,-.257,.232,.087,.443,ink);oval(0,.635,.474,.216,.408,.127,c,[.189,0,0]);
  oval(0,.847,.509,.217,.117,.109,cream);drum(0,1.027,.499,.047,.228,metal);oval(0,1.121,.541,.166,.118,.116,c);
  drum(0,1.112,.643,.086,.063,cream,1,[PI/2,0,0]);drum(0,1.112,.678,.069,.016,rider?'+fff6a3':'fad88c',1,[PI/2,0,0]);
  if(rider){glow(0,1.112,.699,.622);person(0,-.064,0,'ride','f25f44')}
  else {box(0,.904,.722,.327,.229,.281,'47545e');box(0,1.021,.722,.336,.019,.294,ink)}
 })}
 for(let s of [-1,1])for(let i=0;i<4;i++)scooter(s*(.576+i*.884),5.744,PI+.313,pick(['f29468','488994','bfd3cc',cream,teal]));
 const bike=scooter(-10.446,.314,PI/2,'53d8c0',true);
 animate.push(t=>{const u=1-Math.min(1,t/5.71),a=smooth(t,3.37,5.71);bike.position.x=-1.219-9.227*u*(1+.647*(1-u));bike.position.z=.317-.964*a;bike.rotation.y=PI/2+.642*a;bike.rotation.z=.056*sin(a*PI)});
 return (t,lift)=>{for(const f of animate)f(t,lift)}
}

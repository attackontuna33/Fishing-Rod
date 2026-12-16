import * as G from './three.js'
const $=s=>document.querySelector(s), {sin,cos,hypot,PI,random}=Math,T=PI*2
const cv=$('canvas'),gl=cv.getContext('webgl2',{antialias:true})||cv.getContext('webgl',{antialias:true})
const renderer=gl?new G.WebGLRenderer({canvas:cv,context:gl,antialias:true}):new Software(cv)
renderer.setSize(innerWidth,innerHeight)
const scene=new G.Scene(), camera=new G.PerspectiveCamera(40,1,.035,130), V=G.Vector3
renderer.shadowMap.enabled=true;renderer.shadowMap.type=G.PCFSoftShadowMap
renderer.toneMapping=G.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08
let loader=new G.TextureLoader()
const [sky,sand]=await Promise.all(['castle.jpg','sand.jpg'].map(f=>loader.loadAsync(f)))
sky.colorSpace=sand.colorSpace=G.SRGBColorSpace
sand.wrapS=sand.wrapT=G.RepeatWrapping;sand.repeat.set(8,8);sand.anisotropy=8
const grain=sand.clone();grain.repeat.set(1,1);grain.colorSpace=G.NoColorSpace;grain.needsUpdate=true
const env=document.createElement('canvas');env.width=1024;env.height=512
let ctx=env.getContext('2d');ctx.fillStyle='#d4e7fe';ctx.fillRect(0,0,1024,512);ctx.fillStyle='#93734e';ctx.fillRect(0,256,1024,256)
for(let j=0;j<3;j++)ctx.drawImage(sky.image,j*342,110,342,170)
let map=new G.CanvasTexture(env);map.colorSpace=G.SRGBColorSpace;map.mapping=G.EquirectangularReflectionMapping;scene.environment=map
scene.fog=new G.FogExp2(0xffdfa9,.018)
function group(p,x=0,y=0,z=0){let g=new G.Group();g.position.set(x,y,z);p.add(g);return g}
function mat(color,metalness=0,roughness=.7,more={}){return new G.MeshStandardMaterial({color,metalness,roughness,...more})}
function mesh(p,geo,m,x=0,y=0,z=0){let o=new G.Mesh(geo,m);p.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
const ball=new G.SphereGeometry(1,gl?24:12,gl?16:8),cube=new G.BoxGeometry()
function egg(p,m,x,y,z,w,h,d){let o=mesh(p,ball,m,x,y,z);o.scale.set(w,h,d);return o}
function box(p,m,x,y,z,w,h,d){let o=mesh(p,cube,m,x,y,z);o.scale.set(w,h,d);return o}
function profile(p,m,y,points,depth=1,n=gl?40:24){let o=mesh(p,new G.LatheGeometry(points.map(([h,w])=>new G.Vector2(w,h)),n),m,0,y,0);o.scale.z=depth;return o}
function rim(p,m,y,w,d,r=.006){let o=mesh(p,new G.TorusGeometry(w,r,gl?6:4,gl?48:24),m,0,y,0);o.rotation.x=PI/2;o.scale.y=d/w;return o}
const steel=mat(0x9a9faa,.89,.47,{bumpMap:grain,bumpScale:.002,roughnessMap:grain}),iron=mat(0x44434a,.77,.38,{bumpMap:grain,bumpScale:.003}),gold=mat(0xf3b653,.83,.28,{bumpMap:grain,bumpScale:.001}),coal=mat(0x100f10,.28,.75),leather=mat(0x45261a,.16,.72,{bumpMap:grain,bumpScale:.005}),cloth=mat(0x861317,.04,.86,{side:G.DoubleSide,bumpMap:grain,bumpScale:.003}),dark=mat(0x320707),wood=mat(0x68472e,0,.85,{bumpMap:grain,bumpScale:.05})
const sun=new G.DirectionalLight(0xffdea4,3.55);sun.position.set(-8,10,-5);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.1,far:35});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.012;sun.shadow.bias=-.0002
scene.add(sun,new G.HemisphereLight(0xfff4df,0xe9ad80,.75))
const fill=new G.DirectionalLight(0xd7eaff,1.2);fill.position.set(4,6,5);scene.add(fill)
const distant=mesh(scene,new G.PlaneGeometry(156,78),new G.MeshBasicMaterial({map:sky,fog:false,toneMapped:false}),0,27,-47);distant.castShadow=false
const ground=mesh(scene,new G.PlaneGeometry(110,110),mat(0xb8a185,0,1,{map:sand,bumpMap:sand,bumpScale:.1}));ground.rotation.x=-PI/2;ground.castShadow=false;sand.repeat.set(24,24)
for(let radius of [7.86,8.02,8.68]){
let o=mesh(scene,new G.RingGeometry(radius,radius+.052,160),mat(0xffe6b6,0,1,{transparent:true,opacity:.43}),0,.008,0);o.rotation.x=-PI/2;o.castShadow=false}
for(let j=0;j<36;j++){
let a=j*T/36,p=group(scene,9.45*sin(a),0,9.45*cos(a));p.rotation.y=a;p.userData.fence=true
box(p,wood,0,.44,0,.17,.88,.17);box(p,iron,0,.8,0,.185,.07,.185)
for(let h of [.23,.65])box(p,wood,.82,h,-.071,1.67,.12,.1).rotation.y=a*0+PI/36
if(j%3===0){box(p,cloth,0,.38,-.12,.58,.69,.05);box(p,gold,0,.42,-.151,.044,.44,.012);box(p,gold,0,.5,-.151,.29,.044,.012)}}
const gravel=new G.InstancedMesh(new G.IcosahedronGeometry(1,0),mat(0x927456),1200),tmp=new G.Object3D()
for(let i=0;i<1200;i++){let a=random()*T,d=random()*11,w=.008+random()**3*.042;tmp.position.set(sin(a)*d,0,cos(a)*d);tmp.scale.set(w,w*.5,w*.76);tmp.rotation.y=a;tmp.updateMatrix();gravel.setMatrixAt(i,tmp.matrix)}
scene.add(gravel)
const pivot=group(scene),body=group(pivot,0,-1,0),chest=group(body,0,1.07,0),head=group(chest,0,.57,.015)
const limbs=[]
profile(chest,iron,0,[[-.24,.21],[-.09,.18],[.25,.24],[.37,.23],[.45,.09]],.77)
profile(chest,steel,0,[[.01,.18],[.1,.21],[.19,.257],[.29,.269],[.37,.239],[.455,.115],[.46,.09]],.78)
for(let i=0;i<4;i++){let y=.07-i*.061,w=.193+i*.017;profile(chest,steel,y,[[-.058,w+.019],[-.05,w+.02],[0,w]],.77);rim(chest,i===0?gold:iron,y-.055,w+.021,(w+.021)*.77)}
profile(chest,leather,0,[[-.092,.224],[-.016,.21]],.8)
box(chest,gold,0,-.052,.178,.103,.076,.016);box(chest,iron,0,-.052,.19,.07,.047,.009)
for(let s of [-1,1])for(let j=1;j<5;j++)egg(chest,gold,s*.219*sin(j*.32),-.052,.177*cos(j*.32),.009,.009,.009)
function cross(p,x,y,z,scale){
let q=group(p,x,y,z);q.scale.setScalar(scale)
for(let i=0;i<4;i++){let a=group(q);a.rotation.z=PI*.5*i;mesh(a,new G.CylinderGeometry(.047,.012,i===2?.144:.094,4),gold,0,i===2?.067:.043,0).scale.z=.27}}
cross(chest,0,.275,.207,1)
for(let i=0;i<3;i++)rim(chest,i===2?gold:steel,.422+i*.023,.159-i*.017,.139-i*.016,.017)
egg(head,coal,0,.024,0,.147,.189,.155)
profile(head,steel,0,[[.035,.166],[.097,.16],[.151,.134],[.184,.093],[.204,.048],[.212,.001]],1.1)
rim(head,gold,.046,.169,.189,.008)
profile(head,steel,0,[[-.136,.107],[-.104,.144],[-.026,.173],[.004,.168]],1.21)
rim(head,iron,.003,.17,.204,.006);rim(head,gold,-.119,.133,.156)
box(head,gold,0,.02,.201,.015,.056,.014)
for(let s of [-1,1]){
egg(head,gold,s*.168,.016,.006,.017,.027,.027)
for(let i=1;i<=5;i++){let a=s*(.11+i*.136);let o=egg(head,coal,.169*sin(a),-.045,.201*cos(a),.006,.029,.006);o.rotation.x=.32}
for(let j=0;j<6;j++){let a=s*(.13+j*.26);egg(head,gold,.166*sin(a),.067,.184*cos(a),.005,.005,.005)}}
profile(head,gold,.2,[[0,.048],[.04,.025],[.064,.037],[.073,0]])
for(let i=0;i<22;i++){
let k=(i-11)*.006,curve=new G.CatmullRomCurve3([new V(0,.25,0),new V(k,.35,.012),new V(k*1.4,.383+k,-.156),new V(k*1.2,.29+k,-.297),new V(.04+k,.09+k*2,-.36)])
mesh(head,new G.TubeGeometry(curve,15,.013,5),i%5?cloth:dark)}
const capeGeo=new G.PlaneGeometry(1,1,32,25)
const cape=mesh(chest,capeGeo,cloth)
const trim=capeGeo.clone(),stitches=[],tri=capeGeo.index.array
for(let i=0;i<tri.length;i+=3){
 let uv=capeGeo.attributes.uv, a=tri[i],b=tri[i+1],d=tri[i+2],u=Math.abs((uv.getX(a)+uv.getX(b)+uv.getX(d))/3-.5),v=1-(uv.getY(a)+uv.getY(b)+uv.getY(d))/3
 if(u>.465||v>.94&&v<.98||v>.18&&v<.57&&u<.036||v>.285&&v<.355&&u<.205)stitches.push(a,b,d)
}
trim.setIndex(stitches);trim.setAttribute('position',capeGeo.attributes.position);trim.setAttribute('normal',capeGeo.attributes.normal)
const thread=gold.clone();thread.side=G.DoubleSide
mesh(chest,trim,thread,0,0,-.008)
function drape(o,j,width,top,length,back,amp){
let pos=o.attributes.position,uv=o.attributes.uv
for(let i=0;i<pos.count;i++){let u=uv.getX(i)-.5,v=1-uv.getY(i);pos.setXYZ(i,u*width*(.65+.53*v)+amp*v*v*sin(t*2+v*4),top-length*v+.05*sin(u*6+1)*v*v,back*((back<0?.236:.24)+.19*v+(.035+.035*v)*sin(u*24+v*2+t*.72)+amp*v*v*(1+sin(t*4+u*7))))}
pos.needsUpdate=true;o.computeVertexNormals()}
const skirt=mesh(chest,new G.PlaneGeometry(1,1,18,12),cloth)
let blade,shield
const solid=[]
for(let s of [-1,1]){
const hip=group(body,s*.139,.925,0),knee=group(hip,0,-.415,0),arm=group(chest,.295*s,.324,0),elbow=group(arm,0,-.315,0)
limbs.push({hip,knee,arm,elbow,s})
egg(hip,coal,0,-.16,0,.123,.278,.126)
profile(hip,steel,0,[[-.401,.084],[-.345,.098],[-.119,.126],[-.08,.122]],1.05)
for(let j=0;j<3;j++){let y=-.035-j*.063;profile(hip,iron,y,[[-.062,.136],[0,.127]],1.13);rim(hip,j===2?gold:steel,y-.061,.136,.154)}
egg(knee,iron,0,0,0,.104,.105,.116);egg(knee,steel,0,0,.079,.094,.1,.069)
profile(knee,steel,0,[[-.409,.066],[-.315,.061],[-.155,.098],[-.074,.088]],1.17)
rim(knee,gold,-.112,.096,.11);rim(knee,iron,-.36,.069,.08,.014)
egg(knee,leather,0,-.46,.064,.092,.063,.174)
for(let j=0;j<4;j++)egg(knee,steel,0,-.416-j*.009,j*.053,.088,.073-j*.008,.093)
egg(arm,coal,0,-.165,0,.082,.211,.083)
for(let i=0;i<3;i++){let y=-.14+i*.063,w=.118+i*.014
profile(arm,steel,y,[[-.04,w],[.022,w*.94],[.068,w*.78],[.1,w*.48],[.11,.001]],1.12)
rim(arm,i===2?gold:iron,y-.039,w,w*1.12,.008)
egg(arm,gold,0,y-.011,w*1.12,.009,.009,.009)}
egg(elbow,iron,0,0,0,.095,.09,.092)
profile(elbow,steel,0,[[-.266,.058],[-.117,.084],[-.051,.084]],1.05)
for(let h of [-.25,-.08])rim(elbow,gold,h,h===-.25?.063:.085,h===-.25?.065:.091,.008)
egg(elbow,coal,0,-.315,0,.075,.091,.075)
for(let i=0;i<4;i++)egg(elbow,steel,.043*s,-.278-i*.025,.025,.043,.021,.058)
if(s<0){
blade=group(elbow,0,-.313,.01)
// Knight's equipment, modelled in the same local space as the gauntlet.
const silver=mat(0xc6d3df,.82,.28,{side:G.DoubleSide}),glint=mat(0xf0f6ff,.68,.21,{side:G.DoubleSide,emissive:0x222932}),blueSteel=mat(0x647687,.79,.34,{side:G.DoubleSide})
profile(blade,leather,0,[[-.19,.025],[-.09,.023],[.08,.026],[.12,.03]],.86)
for(let j=0;j<12;j++)rim(blade,j%11===0?gold:iron,-.174+j*.026,.025,.022,.003).rotation.z=.14
profile(blade,iron,-.22,[[-.056,0],[-.043,.035],[0,.053],[.043,.032],[.06,.024]],.68,12)
for(let s of [-1,1]){
 egg(blade,gold,0,-.22,s*.031,.029,.029,.009)
 egg(blade,cloth,0,-.22,s*.039,.014,.014,.006)
 const sweep=new G.CatmullRomCurve3([new V(0,.132,0),new V(s*.079,.134,0),new V(s*.153,.116,0),new V(s*.198,.087,0)])
 mesh(blade,new G.TubeGeometry(sweep,10,.018,8),iron)
 egg(blade,gold,s*.195,.089,0,.023,.024,.024)
}
egg(blade,gold,0,.13,0,.063,.038,.035)
egg(blade,iron,0,.132,0,.041,.031,.041)
for(let side of [-1,1]){
 let levels=[[.15,.052,.014],[.24,.049,.014],[.84,.033,.009],[1.015,.023,.006],[1.145,.0001,.0001]]
 let facets=[[-1,0],[-.74,.76],[-.23,1],[-.13,.62],[.13,.62],[.23,1],[.74,.76],[1,0]]
 for(let i=0;i<facets.length-1;i++){
  let vertices=[]
  function point(j,k){let [y,w,d]=levels[j],[a,b]=facets[k];return [side*a*w,y,side*b*d]}
  for(let j=0;j<levels.length-1;j++)for(let [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]])vertices.push(...point(j+a,i+b))
  let geo=new G.BufferGeometry()
  geo.setAttribute('position',new G.Float32BufferAttribute(vertices,3));geo.computeVertexNormals()
  mesh(blade,geo,[glint,silver,blueSteel,blueSteel,blueSteel,silver,glint][i])
 }
}
}else{
shield=group(elbow,.08,-.293,.068);shield.rotation.x=.99;shield.rotation.y=.44
const shape=new G.Shape();shape.moveTo(-.31,.324);shape.lineTo(0,.397);shape.lineTo(.31,.324);shape.bezierCurveTo(.32,-.1,.245,-.29,0,-.458);shape.bezierCurveTo(-.245,-.29,-.32,-.1,-.31,.324)
for(let i=0;i<3;i++){let o=mesh(shield,new G.ExtrudeGeometry(shape,{depth:.027,bevelThickness:.009,bevelSize:.009,bevelSegments:3}),[iron,gold,cloth][i],0,0,i*.017);o.scale.setScalar(1-i*.066)}
cross(shield,0,.058,.083,2.22)
for(let i=0;i<16;i++){let pt=shape.getPointAt(i/16);egg(shield,gold,pt.x*.82,pt.y*.82,.075,.012,.012,.012)}
}}
// Cache the rigid surfaces once. Avoid casting against cloth or plume.
body.traverse(o=>{
 if(o.isMesh&&o.material!==cloth&&o.material!==dark&&o.geometry!==trim)solid.push(o)
})
function groundClearance(){
 body.updateWorldMatrix(true,true)
 let lowest=0
 for(let o of solid){
  const e=o.matrixWorld.elements,a=o.geometry.attributes.position.array
  if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
  const b=o.geometry.boundingSphere,c=b.center
  if(e[1]*c.x+e[5]*c.y+e[9]*c.z+e[13]-b.radius*hypot(e[1],e[5],e[9])>=lowest)continue
  for(let i=0;i<a.length;i+=3)lowest=Math.min(lowest,e[1]*a[i]+e[5]*a[i+1]+e[9]*a[i+2]+e[13])
 }
 return -lowest
}
let wide=false,W,H,S,X,Y,t=0,time,x,z,life,score,balls,fx,cd,r,ax,az,slash,hurt,next,wave,mode='ready',keys={},jx=0,jz=0,record=0,audio
try{record=+localStorage.dmBest||0}catch{}
function sound(f,d=.13){if(!audio)return;let o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.35,audio.currentTime+d);g.gain.value=.13;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+d)}
let potion=null,spawnIn=0,healed=0
function potionStep(dt){
 healed=Math.max(0,healed-dt)
 if(!potion){
  spawnIn-=dt
  if(spawnIn>0)return
  // Sample uniformly by area, keeping a clear space around the player.
  for(let i=0;i<24;i++){
   let a=random()*T,d=6.55*Math.sqrt(random()),px=cos(a)*d,pz=sin(a)*d
   if(hypot(px-x,pz-z)<2||balls.some(b=>hypot(px-b.a,pz-b.b)<1.2))continue
   potion={x:px,z:pz};break
  }
 }
 if(potion&&life>0&&life<3&&hypot(x-potion.x,z-potion.z)<.97){
  life++;healed=1.25;burst(potion.x,potion.z,'heal')
  potion=null;spawnIn=7+4*random();sound(900,.34)
 }
}
function reset(){potion=null;spawnIn=2+random()*1.5;healed=0;time=x=z=score=cd=r=slash=hurt=wave=0;life=3;next=.6;balls=[];fx=[];hud()}
function hud(){let health='♥'.repeat(life)+'♡'.repeat(3-life);if($('#hp').textContent!==health)$('#hp').textContent=health;let points=String(score).padStart(4,'0');if($('#pts').textContent!==points)$('#pts').textContent=points}
reset()
function state(m){mode=m;let play=m==='play';$('main').hidden=$('#shade').hidden=play;$('#warn').hidden=!play;$('header').hidden=!play;document.body.classList.toggle('play',play);$('#best').textContent=record?'Best   '+record:'';$('footer').hidden=!play;$('#pause').style.visibility=play?'visible':'hidden';$('#keys').hidden=!play&&H<530;keys={};jx=jz=0;$('i').style.transform=''
if(m==='dead'){record=Math.max(record,score);try{localStorage.dmBest=record}catch{}$('h1').textContent='FALLEN';$('#tag').textContent='SCORE '+score+'   /   BEST '+record;$('#start').textContent='TRY AGAIN'}
if(m==='pause'){$('h1').textContent='PAUSED';$('#tag').textContent='THE IRON TRIALS';$('#start').textContent='RESUME'}}
state('ready')
function begin(){if(mode==='play')return;try{audio??=new AudioContext();audio.resume()}catch{}if(mode!=='pause'){reset();facing=PI};state('play');sound(660)}
$('#view').onclick=()=>{wide=!wide}
$('#start').onclick=begin;$('#pause').onclick=()=>state('pause');window.onblur=()=>{if(mode==='play')state('pause')}
function dir(){let a=jx+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),b=jz+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),l=hypot(a,b)||1;return [a/l,b/l]}
// Roll timing: compress, transfer to shoulder, cross the back, plant, rise.
const duration=.74
const ease=(a,b,x)=>{let k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
const blend=(a,b,k)=>a+(b-a)*k
const wrap=a=>Math.atan2(sin(a),cos(a))
let previousYaw=0,lastTurn=-1, startYaw=0,turn=0,backward=false,side=0,lead=1,travel=0,initialRun=0
function dodge(){
 if(cd>0||mode!=='play')return
 ;[ax,az]=dir();initialRun=hypot(ax,az)
 if(!initialRun){ax=sin(facing);az=cos(facing);lastTurn=-1}
 startYaw=facing
 let delta=wrap(Math.atan2(ax,az)-(t-lastTurn<.18?previousYaw:facing))
 side=sin(delta);backward=cos(delta)<-.66
 turn=wrap(Math.atan2(ax,az)-startYaw-(backward?PI:0))
 lead=Math.abs(side)>.24?Math.sign(side):-1
 // Limit overshoot when the knight is already against the rail.
 let dot=ax*x+az*z
 travel=Math.min(4.85,Math.max(0,Math.sqrt(Math.max(0,dot*dot+7.45**2-x*x-z*z))-dot))
 r=duration;cd=.82;slash=0;sound(220,.18)
}
const progress=()=>Math.max(0,Math.min(1,1-r/duration))
const distanceAt=p=>.08*p+.92*ease(.045,.955,p)
function rollStep(dt){
 let a=progress();r=Math.max(0,r-dt);let p=progress()
 let ds=travel*(distanceAt(p)-distanceAt(a))
 x+=ax*ds;z+=az*ds
 for(let moment of [.32,.54,.79])if(a<moment&&p>=moment){
   sound(moment===.32?92:128,.085)
   for(let j=0;j<7;j++)fx.push([x-ax*.18,z-az*.18,random()*2-1-ax,random()*2-1-az,.24+random()*.1,'dust'])
 }
}
const localUp=new V(0,1,0),groundPoint=new V()
function plant(){
 body.updateWorldMatrix(true,true)
 let floor=Infinity
 function contact(node,x,y,z,radius){
   let yWorld=groundPoint.set(x,y,z).applyMatrix4(node.matrixWorld).y
   floor=Math.min(floor,yWorld-radius)
 }
 contact(body,0,.96,-.04,.239)
 contact(body,0,1.11,-.05,.19)
 contact(chest,0,.28,0,.219)
 contact(head,0,.035,0,.215)
 contact(head,0,.189,0,.067)
 contact(chest,0,.415,-.08,.15)
 for(let {hip,knee,arm,elbow} of limbs){
   contact(hip,0,-.12,0,.136)
   contact(knee,0,0,.045,.115)
   contact(knee,0,-.456,0,.073)
   contact(knee,0,-.45,.156,.067)
   contact(arm,0,0,0,.166)
   contact(arm,0,-.13,0,.14)
   contact(elbow,0,0,0,.091)
   contact(elbow,0,-.31,0,.077)
 }
 return floor
}
function pose(dt){
 const [u,v]=dir(),active=r>0,p=active?progress():1
 let run=active?initialRun*(1-ease(0,.16,p))+hypot(u,v)*ease(.82,1,p):hypot(u,v)
 const attack=slash>0?sin(PI*slash/.48):0
 if(!active&&run){facing+=wrap(Math.atan2(u,v)-facing)*(1-Math.exp(-dt*14));step+=dt*13}
 let fold=ease(.01,.29,p)*(1-ease(.68,.99,p))
 let curl=ease(.11,.37,p)*(1-ease(.57,.89,p))
 let shift=ease(0,.29,p)*(1-ease(.68,1,p))
 let phase=backward?1-p:p
 let lean=ease(.035,.31,phase)*(1-ease(.56,.98,phase))
 let sign=backward?-1:1
 let spin=T*(.065*ease(.035,.26,phase)+.85*ease(.175,.77,phase)+.085*ease(.68,.914,phase))
 const yaw=active?startYaw+turn*shift-.42*side*fold:facing
 pivot.position.set(x,1+.034*run*Math.abs(sin(step)),z)
 pivot.rotation.set(0,0,0)
 if(active)pivot.quaternion.setFromAxisAngle(new V(az,0,-ax),backward?T-spin:spin)
 body.rotation.set(0,yaw,0)
 // Drop one shoulder and let the opposite hip lead the exit.
 const twist=lead*sign*(1-2*ease(.37,.71,p))
 chest.rotation.order='YXZ'
 chest.rotation.set(.012*sin(2*t)+.14*run+.55*fold+.61*lean,
   .07*sin(t*1.6)-attack*1.34-.51*twist*fold,-lead*(.52+.2*Math.abs(side))*lean)
 head.position.set(-lead*.094*curl,.57-.111*curl,.015+.081*curl)
 head.rotation.set(-.055+1.05*fold,.12*sin(t*.87)+.13-lead*.77*fold,lead*.24*curl)
 for(let {hip,knee,arm,elbow,s} of limbs){
   let gait=s*sin(step)*run,lag=s*lead*.042
   let squat=ease(0,.23+lag,p)*(1-ease(.71+lag,1,p))
   let tuck=ease(.18+lag,.415+lag,p)*(1-ease(.55+lag,.84+lag,p))
   hip.rotation.z=s*(.145+.14*fold)
   hip.rotation.x=gait*.61-run*.24-.095-.91*squat-.74*tuck+.32*s*twist*fold
   knee.rotation.x=.15+run*Math.max(0,-gait)*.9+1.34*squat+.83*tuck-.25*s*twist*fold
   arm.rotation.z=s*(.18+attack*.41+.115*fold)
   arm.rotation.x=-gait*.45-.07-(s<0?attack:0)-.43*fold-.24*s*twist*lean
   elbow.rotation.x=blend(s<0?-.76-attack*.27:-.99,-1.73,fold)
 }
 // Keep the upright diagonal fixed relative to the knight, independent of arm swing.
 const rest=body.getWorldQuaternion(new G.Quaternion()).multiply(new G.Quaternion().setFromAxisAngle(new V(0,0,1),PI/4))
 blade.quaternion.copy(blade.parent.getWorldQuaternion(new G.Quaternion()).invert().multiply(rest))
 if(attack>0)blade.quaternion.slerp(new G.Quaternion().setFromEuler(new G.Euler(2.33,.02,-1.21)),attack)
 shield.rotation.set(.99,.44,0)
 if(active){
   pivot.position.y-=(plant()-.01)*ease(0,.06,p)*(1-ease(.94,1,p))
   pivot.updateWorldMatrix(true,true)
   // Fold gear close, limiting the tip's downward travel in world coordinates.
   let grip=blade.getWorldPosition(new V()),q=blade.getWorldQuaternion(new G.Quaternion())
   let tip=localUp.clone().applyQuaternion(q)
   let aim=new V(-cos(yaw),.09,sin(yaw)).normalize()
   let safe=tip.clone().lerp(aim,fold)
   safe.y=Math.max(.018-grip.y/1.12,safe.y);safe.normalize()
   if(safe.y<0&&-safe.y*1.11>grip.y-.01){safe.y=.02;safe.normalize()}
   let turnBlade=new G.Quaternion().setFromUnitVectors(tip,safe)
   blade.quaternion.copy(blade.parent.getWorldQuaternion(new G.Quaternion()).invert().multiply(turnBlade).multiply(q))
   let h=shield.getWorldPosition(new V()).y
   if(h<.52){
     let normal=new V(0,0,1).applyQuaternion(shield.getWorldQuaternion(new G.Quaternion()))
     let up=new V(0,normal.y<0?-1:1,0)
     let fix=new G.Quaternion().setFromUnitVectors(normal,up)
     let orig=shield.getWorldQuaternion(new G.Quaternion())
     shield.quaternion.copy(shield.parent.getWorldQuaternion(new G.Quaternion()).invert().multiply(new G.Quaternion().slerp(fix,1-ease(.19,.52,h))).multiply(orig))
   }
 }
 drape(capeGeo,0,1.02-.22*fold,.435,1.145-.56*fold,-1,.065+run*.25+.11*lean)
 drape(skirt.geometry,0,.38,-.19,.39-.22*fold,1,.014)
 if(active){
   pivot.position.y+=groundClearance()
   chest.updateWorldMatrix(true,false)
   let inv=chest.matrixWorld.clone().invert()
   for(let g of [capeGeo,skirt.geometry]){
     let pos=g.attributes.position
     for(let i=0;i<pos.count;i++){
       groundPoint.fromBufferAttribute(pos,i).applyMatrix4(chest.matrixWorld)
       if(groundPoint.y<.021){groundPoint.y=.021;groundPoint.applyMatrix4(inv);pos.setXYZ(i,groundPoint.x,groundPoint.y,groundPoint.z)}
     }
   }
 }
 return attack
}
function hit(){if(slash>0||r>0||mode!=='play')return;slash=.48;sound(950)}
 window.onkeydown=e=>{if(!e.repeat&&/^(Key[ASDW]|Arrow)/.test(e.code)&&t-lastTurn>.16){previousYaw=facing;lastTurn=t}keys[e.code]=1;if(e.repeat)return;if(e.code==='KeyP'||e.code==='Escape'){if(mode==='play')state('pause');else if(mode==='pause')begin()}if(e.code==='Space'){e.preventDefault();mode==='play'?dodge():begin()}if(e.code==='KeyJ')hit();if(e.code==='KeyC')wide=!wide}
 window.onkeyup=e=>keys[e.code]=0
$('#cut').onpointerdown=hit;$('#roll').onpointerdown=dodge
let pad=$('#pad')
pad.onpointerdown=e=>{previousYaw=facing;lastTurn=t;pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{if(!pad.hasPointerCapture(e.pointerId))return;let b=pad.getBoundingClientRect(),a=e.clientX-b.x-58,d=e.clientY-b.y-58,l=Math.max(34,hypot(a,d));jx=a/l;jz=d/l;$('i').style.transform='translate('+jx*34+'px,'+jz*34+'px)'}
pad.onlostpointercapture=()=>{jx=jz=0;$('i').style.transform=''}
function burst(a,b,color){for(let i=0;i<16;i++)fx.push([a,b,random()*8-4,random()*8-4,.5,color])}
function update(dt){
time+=dt;cd-=dt;slash-=dt;hurt-=dt;next-=dt
let [u,v]=dir()
if(r>0){rollStep(dt);u=v=0}
x+=u*dt*5;z+=v*dt*5;let L=Math.max(1,hypot(x,z)/7.45);x/=L;z/=L
if(next<=0){next=Math.max(.45,1.6-time*.025);wave++;let angle=random()*T
for(let k=0;k<(wave%5===0?3:1);k++){let a=angle+k*T/3,b=8.4*cos(a),d=8.4*sin(a),s=(3.4+Math.min(time*.07,4))/hypot(x-b,z-d);balls.push({a:b,b:d,u:(x-b)*s,v:(z-d)*s,wait:.65,red:wave%3===0})}}
for(let o of balls){if((o.wait-=dt)>0)continue;o.a+=o.u*dt;o.b+=o.v*dt;let l=hypot(x-o.a,z-o.b)
if(!o.red&&slash>.2&&l<2.65){score+=25;o.gone=true;burst(o.a,o.b,'#ffdb86');sound(1280)}
else if(l<1.05){o.gone=true;if(r>0&&progress()<.86){score+=40;burst(x,z,'#75ffff');sound(1500)}else if(hurt<=0){hurt=1.25;life--;sound(115,.4);burst(x,z,'#ff4166')}}
else if(hypot(o.a,o.b)>9){o.gone=true;score+=5}}
potionStep(dt);balls=balls.filter(o=>!o.gone);fx=fx.filter(f=>(f[4]-=dt)>0);hud();if(!life)state('dead')}
$('#start').disabled=false;$('#start').textContent='ENTER ARENA   ◆'
function resize(){
W=innerWidth;H=innerHeight;camera.aspect=W/H;renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(W,H);camera.updateProjectionMatrix()}
window.onresize=resize;resize()
const dust=mat(0xc99860),fire=new G.MeshBasicMaterial({color:0xff4214}),light=new G.MeshBasicMaterial({color:0xffeba6}),marks=[],sparks=[]
const flask=group(scene),bottle=group(flask),emerald=new G.MeshBasicMaterial({color:0x57ffae}),ruby=mat(0xd21737,.21,.2,{emissive:0x640013}),glass=mat(0xcfefea,.13,.18,{transparent:true,opacity:.33,depthWrite:false})
const flaskShape=[[0,.078],[.035,.156],[.14,.214],[.23,.206],[.325,.128],[.35,.078],[.46,.078]]
profile(bottle,ruby,0,[...flaskShape.slice(0,4),[.275,.168],[.278,0]])
if(gl)profile(bottle,glass,0,flaskShape)
else profile(bottle,ruby,0,flaskShape.slice(3))
rim(bottle,gold,.043,.166,.166,.014);rim(bottle,gold,.352,.085,.085,.017)
rim(bottle,gold,.45,.084,.084,.016)
profile(bottle,wood,.445,[[0,.066],[.092,.076],[.094,0]])
egg(bottle,light,-.118,.244,.139,.021,.052,.018)
const badge=group(bottle,0,.173,.213)
box(badge,light,0,0,0,.186,.054,.016);box(badge,light,0,0,0,.054,.188,.017)
const pool=mesh(flask,new G.RingGeometry(.407,.439,48),emerald,0,.025,0);pool.rotation.x=-PI/2;pool.castShadow=false
const sign=document.createElement('span')
sign.style.cssText='position:absolute;background:#102e25ef;color:#96ffbf;font:700 15px system-ui;line-height:24px;border:1px solid #73ffa7;border-radius:16px;text-align:center;min-width:26px;transform:translate(-50%,-50%);padding:0 5px;white-space:nowrap'
$('#warn').appendChild(sign)
function drawPotion(){
 flask.visible=!!potion&&mode==='play';sign.hidden=true
 if(healed>0&&mode==='play'){
  sign.hidden=false;sign.textContent='+1 ♥';sign.style.left='50%';sign.style.top=(30+healed*5)+'%';return
 }
 if(!flask.visible)return
 flask.position.set(potion.x,0,potion.z)
 bottle.position.y=.19+.057*sin(3.8*t)
 pool.scale.setScalar(1+.1*sin(t*4))
 const q=new V(potion.x,1.12,potion.z).project(camera)
 sign.hidden=false
 if(q.z<1&&Math.abs(q.x)<.92&&Math.abs(q.y)<.85){
  sign.textContent='+';sign.style.left=(1+q.x)*50+'%';sign.style.top=(1-q.y)*50+'%'
 }else{
  let a=Math.atan2(potion.z-z,potion.x-x)
  sign.textContent='♥ '+['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(a*4/PI)+8)%8]
  sign.style.left=(50+37*cos(a))+'%';sign.style.top=(50+29*sin(a))+'%'
 }
}
function glow(){
let cv=document.createElement('canvas');cv.width=cv.height=128;let g=cv.getContext('2d'),v=g.createRadialGradient(64,64,0,64,64,64)
v.addColorStop(0,'white');v.addColorStop(.22,'#ffffffa0');v.addColorStop(.52,'#ffffff38');v.addColorStop(1,'#ffffff00');g.fillStyle=v;g.fillRect(0,0,128,128);return new G.CanvasTexture(cv)}
let halo=glow()
function projectile(){
let g=group(scene),orb=group(g,0,.85,0),core=egg(orb,light,0,0,0,.29,.29,.29)
let ring=mesh(g,new G.RingGeometry(.52,.59,40),fire,0,.035,0);ring.rotation.x=-PI/2
let trail=box(g,fire,0,.03,2,.04,.015,4)
let aura=new G.Sprite(new G.SpriteMaterial({map:halo,blending:G.AdditiveBlending,depthWrite:false}));aura.scale.set(2.8,2.8,1);orb.add(aura)
let tail=[];for(let j=0;j<7;j++)tail.push(egg(orb,light,0,0,-j*.167,.19,.2,.19))
return {g,orb,ring,trail,core,aura,tail}}
const arc=mesh(pivot,new G.RingGeometry(2.1,2.23,72,1,0,PI*1.55),new G.MeshBasicMaterial({color:0xffe5a8,side:G.DoubleSide,transparent:true}))
arc.rotation.x=-PI/2;arc.castShadow=false
let facing=-.45,step=0
function animate(dt){
const intro=mode==='ready',portrait=W/H<.8
const attack=pose(dt)
arc.visible=slash>.2;arc.material.opacity=attack*.74;arc.rotation.z=slash*11
$('#meter').style.transform='scaleX('+(1-Math.max(0,cd)/.82)+')';$('#flash').style.opacity=Math.max(0,(hurt-.93)*2)
for(let i=0;i<Math.max(marks.length,balls.length);i++){
let m=marks[i]??=projectile(),o=balls[i];m.g.visible=!!o;if(!o)continue
m.g.position.set(o.a,0,o.b);m.g.rotation.y=Math.atan2(o.u,o.v);m.trail.visible=o.wait>0
m.ring.material=m.trail.material=m.core.material=o.red?fire:light
m.aura.material.color.set(o.red?0xff2500:0xffb000)
m.orb.scale.setScalar(o.wait>0?.65+.2*cos(t*18):1)
m.tail.forEach((e,j)=>{e.visible=o.wait<0;e.material=m.core.material;e.scale.setScalar(.22-j*.029);e.position.y=.068*sin(j+t*21)})}
for(let i=0;i<Math.max(sparks.length,fx.length);i++){let e=sparks[i]??=egg(scene,light,0,0,0,.03,.03,.03),f=fx[i];e.visible=!!f;if(!f)continue;e.position.set(f[0]+f[2]*(.5-f[4]),.1+f[4]*2,f[1]+f[3]*(.5-f[4]));e.scale.setScalar(f[4]*.17);e.material=f[5]==='heal'?emerald:f[5]==='dust'?dust:f[5]==='#ff4166'?fire:light;if(f[5]==='dust'){e.position.y=.035+(.34-f[4])*.55;e.scale.setScalar(f[4]*.115)}}
if(intro){
camera.fov=portrait?44:36;let dist=portrait?4.35:4.09
camera.position.set(0,1.175,dist);camera.lookAt(0,portrait?.27:1.16,0)
camera.setViewOffset(W,H,portrait?0:-W*.20,0,W,H)
}else if(!wide){
camera.clearViewOffset();camera.fov=portrait?66:55
camera.position.set(x,3.65,z+5.9);camera.lookAt(x,1.47,z-1.35)
}else{
camera.clearViewOffset();camera.fov=48
let mult=Math.max(1,1.12/camera.aspect)
camera.position.set(x*.32,13.3*mult,13.8*mult+z*.31);camera.lookAt(x*.32,0,z*.31+1.4)}
for(let o of scene.children)if(o.userData.fence)o.visible=intro||wide||o.position.z<z+3.95
camera.updateProjectionMatrix();camera.updateMatrixWorld()
for(let i=0;i<marks.length;i++){
let m=marks[i],o=balls[i]
if(!m.tip)m.tip=$('#warn').appendChild(document.createElement('div'))
let el=m.tip;el.hidden=true
if(!o||mode!=='play')continue
let q=new V(o.a,.84,o.b).project(camera)
if(q.z<1&&Math.abs(q.x)<.94&&Math.abs(q.y)<.9)continue
let a=Math.atan2(o.b-z,o.a-x),l=Math.min(W*.42/(Math.abs(cos(a))+.001),H*.34/(Math.abs(sin(a))+.001))
el.hidden=false;el.style.cssText='left:'+(W/2+l*cos(a)-8)+'px;top:'+(H/2+l*sin(a)-9)+'px;transform:rotate('+(a+PI/2)+'rad);border-bottom-color:'+(o.red?'#ff3615':'#ffdf69')
}
drawPotion();renderer.render(scene,camera)}
let last=0;function frame(n){let dt=Math.min(.115,(n-last)/1000);last=n;if(mode!=='pause'){t+=dt;if(mode==='play'){let n=Math.ceil(dt/.022);for(let k=0;k<n&&mode==='play';k++)update(dt/n)}animate(dt)}requestAnimationFrame(frame)}requestAnimationFrame(frame)

// CPU rasterizer for browsers that do not expose a graphics context.
function Software(canvas){
const c=canvas.getContext('2d'),vp=new G.Matrix4(),mvp=new G.Matrix4(),norm=new G.Matrix3(),vec=new G.Vector3(),layer=document.createElement('canvas'),lc=layer.getContext('2d')
let w,h,pixels,zbuf,pic,stage,dirty=true,buffer=new Float32Array(100000)
this.shadowMap={}
this.setPixelRatio=()=>{}
this.setSize=(width,height)=>{
let d=Math.min(1.6,1260/Math.max(width,height));w=canvas.width=layer.width=Math.round(width*d);h=canvas.height=layer.height=Math.round(height*d)
pic=lc.createImageData(w,h);pixels=new Uint32Array(pic.data.buffer);zbuf=new Float32Array(w*h);dirty=true}
function triangle(i,j,k,col){
let ax=buffer[i],ay=buffer[i+1],bx=buffer[j],by=buffer[j+1],cx=buffer[k],cy=buffer[k+1]
let den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
if(Math.abs(den)<.001)return
let x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.max(ax,bx,cx)),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.max(ay,by,cy))
let a=(by-cy)/den,b=(cx-bx)/den,d=(cy-ay)/den,e=(ax-cx)/den
for(let y=y0;y<=y1;y++){
let u=a*(x0-cx)+b*(y-cy),v=d*(x0-cx)+e*(y-cy)
for(let x=x0;x<=x1;x++,u+=a,v+=d){
if(u<-.0001||v<-.0001||u+v>1.0001)continue
let l=1-u-v,idx=y*w+x,depth=u*buffer[i+2]+v*buffer[j+2]+l*buffer[k+2]
if(depth>zbuf[idx])continue
zbuf[idx]=depth
let f=Math.max(.1,u*buffer[i+3]+v*buffer[j+3]+l*buffer[k+3])*(.95+((idx*16807%223)/223)*.09)
pixels[idx]=0xff000000|(Math.min(255,col[2]*f)<<16)|(Math.min(255,col[1]*f)<<8)|Math.min(255,col[0]*f)
}}}
function drawObj(o){
if(!o.isMesh||o===ground||o===distant||o===gravel)return
let geo=o.geometry,attr=geo.attributes.position,ns=geo.attributes.normal,idx=geo.index?.array
if(!ns)return

let mat=o.material,color=mat.color.getHex(),metal=mat.metalness>.5
let col=[color>>16,(color>>8)&255,color&255]
mvp.multiplyMatrices(vp,o.matrixWorld);let m=mvp.elements
norm.getNormalMatrix(o.matrixWorld)
for(let i=0,p=0;i<attr.count;i++,p+=4){
let x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i),q=m[3]*x+m[7]*y+m[11]*z+m[15]
if(q<.02)return
buffer[p]=w*.5*(1+(m[0]*x+m[4]*y+m[8]*z+m[12])/q)
buffer[p+1]=h*.5*(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/q)
buffer[p+2]=(m[2]*x+m[6]*y+m[10]*z+m[14])/q
vec.fromBufferAttribute(ns,i).applyMatrix3(norm).normalize()
let a=vec.x,b=vec.y,d=vec.z,light=Math.max(0,-a*.68+b*.69+d*.24)
buffer[p+3]=mat.isMeshBasicMaterial?1:metal?.21+.24*light+.19*Math.abs(b)+.43*Math.pow(1-Math.abs(d),4)+Math.pow(light,32)*1.9+.8*Math.pow(Math.max(0,.55*a+.72*b+.42*d),12)+.67*Math.max(0,Math.min(1,b*7+.1))+.18*Math.cos(b*17+a*3)+.11*Math.cos(a*24+d*6):.66+.43*light+.18*b
}
if(idx){for(let j=0;j<idx.length;j+=3)triangle(4*idx[j],4*idx[j+1],4*idx[j+2],col)}
else for(let i=0;i<attr.count;i+=3)triangle(i*4,i*4+4,i*4+8,col)}
this.render=(scene,camera)=>{
let intro=mode==='ready'
scene.updateMatrixWorld();camera.updateMatrixWorld()
vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
if(stage!==(intro?1:wide?2:3)||dirty){
stage=intro?1:wide?2:3;dirty=false;layer.width=w
if(intro){let height=h*.76,width=Math.max(w,height*2);lc.drawImage(sky.image,(w-width)*.52,0,width,height);lc.drawImage(sand.image,0,h*.645,w,h*.355)}
else if(!wide){let height=h*.38,width=Math.max(w,height*2);height=Math.max(height,width*.315);lc.drawImage(sky.image,(w-width)*.5,h*.276-height*.852,width,height)}
else {let size=Math.round(Math.max(w,h)*.32)
for(let y=0;y<h;y+=size)for(let x=0;x<w;x+=size)lc.drawImage(sand.image,x,y,size,size)}
let dark=lc.createLinearGradient(0,0,0,h);dark.addColorStop(0,'#42251400');dark.addColorStop(1,'#2a160858');lc.fillStyle=dark;lc.fillRect(0,0,w,h)
this.back=document.createElement('canvas');this.back.width=w;this.back.height=h;this.back.getContext('2d').drawImage(layer,0,0)}
c.drawImage(this.back,0,0)
if(!intro&&!wide){
let focus=.5*h*camera.projectionMatrix.elements[5],pitch=.292,sp=sin(pitch),cp=cos(pitch),sz=sand.image.width
for(let i=Math.floor(.276*h);i<h;i+=2){
let dy=(i-h*.5)/focus,dist=3.65/Math.max(.001,sp+dy*cp)
let zf=camera.position.z-dist*(cp-dy*sp)
let scale=focus*5/dist,ox=w/2-camera.position.x*scale/5
let src=((zf/5%1)+1)%1*(sz-3)
for(let j=ox+Math.floor(-ox/scale)*scale;j<w;j+=scale)c.drawImage(sand.image,0,src,sz,3,Math.floor(j),i,Math.ceil(scale)+1,2)
}
c.fillStyle='#542a0d29';c.fillRect(0,.276*h,w,h)}
function point(a,b,d){vec.set(a,b,d).applyMatrix4(vp);return [(1+vec.x)*w/2,(1-vec.y)*h/2]}
let [sx,sy]=point(x,0,z),sz=Math.abs(point(x+.65,0,z)[0]-sx)
c.fillStyle='#180e0a75';c.beginPath();c.ellipse(sx+sz*.45,sy,sz*1.45,sz*.45,.31,0,T);c.fill()
pixels.fill(0);zbuf.fill(1.01);scene.traverseVisible(drawObj);lc.putImageData(pic,0,0);c.drawImage(layer,0,0)
for(let o of balls){let [u,v]=point(o.a,.85,o.b),size=sz*1.8;c.globalAlpha=.7;c.globalCompositeOperation='lighter';c.drawImage(halo.image,u-size/2,v-size/2,size,size);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
}}

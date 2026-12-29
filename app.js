/* Site, cameras, walking and controls. */
{
const $=i=>document.getElementById(i),cv=$('c');
const fail=m=>{$('load').hidden=false;$('load').firstElementChild.textContent=m};
let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true})}catch(e){fail('This browser cannot show 3D graphics. Try Chrome, Edge or Safari with hardware acceleration on.');throw e}
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
for(const k in MAT)MAT[k].color.convertSRGBToLinear();
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.05,600);cam.rotation.order='YXZ';
const SKY=new THREE.Color(0xcfdde6).convertSRGBToLinear();S.fog=new THREE.Fog(SKY,120,420);
const hemi=new THREE.HemisphereLight(0xe6f0fa,0xc9b79c,.75),amb=new THREE.AmbientLight(0xfff4e6,.25),sun=new THREE.DirectionalLight(0xfff0d8,2.1),fill=new THREE.DirectionalLight(0xeaf1fa,.3),fill2=new THREE.DirectionalLight(0xffe9cf,.16);fill.position.set(-.8,.25,.45);fill2.position.set(.5,.1,-1);S.add(hemi,amb,sun,sun.target,fill,fill2);
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
{const g=new THREE.SphereGeometry(500,24,16),c=[],p=g.attributes.position,a=new THREE.Color(0x7fb0d6).convertSRGBToLinear(),b=new THREE.Color(0xe4ecee).convertSRGBToLinear();for(let i=0;i<p.count;i++){const t=Math.max(0,Math.min(1,p.getY(i)/260)),q=b.clone().lerp(a,Math.sqrt(t));c.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));S.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,toneMapped:false})))}

/* ---------- site: metres from the site layout, x east, z south, heights relative to 74.2 ---------- */
const PADS=[{x:10.63,z:-6.16,r:Math.PI-.19,y:-1.8,b:[-.6,-4.4,11.2,12]},{x:-14.76,z:19.9,r:.238,y:0,b:[-.6,-2,17.6,14.5]},{x:4.51,z:15.03,r:.238,y:.2,b:[-.6,-2,17.6,14.5]}];
const PTS=[[10,-28,72.1],[-8,-38,72.1],[24,-35,72.2],[45,-8,72.9],[54,17,73.6],[54,33,74.1],[9,36,74.6],[27,37,74.6],[18,50,74.4],[5,54,74.2],[33,3,73.9],[0,3,73.2],[18,1,73.4],[-4,8,73.5],[-12,11,73.1],[-8,40,73.6],[-27,12,71.6],[-24,30,71.4],[-20,48,71.6],[70,-10,73.4],[-30,-20,72],[70,50,74.4],[20,75,74.6],[-60,20,71]];
function ground(x,z){let s=0,w=0;for(const[a,b,h]of PTS){const q=1/((x-a)**2+(z-b)**2+4)**1.4;s+=q*(h-74.2);w+=q}let y=s/w;
 for(const p of PADS){const dx=x-p.x,dz=z-p.z,c=Math.cos(p.r),n=Math.sin(p.r),u=dx*c-dz*n,v=dx*n+dz*c,ex=Math.max(p.b[0]-u,u-p.b[2],0),ez=Math.max(p.b[1]-v,v-p.b[3],0),d=Math.hypot(ex,ez);if(d<2.4){const t=1-d/2.4,k=t*t*(3-2*t);y+=(p.y-.12-y)*k}}return y}
const site=new THREE.Group();S.add(site);
function terrain(img){
 const K=16,c=document.createElement('canvas');c.width=c.height=130*K;const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.filter='blur(1.2px)';if(img)g.drawImage(img,0,0,c.width,c.height);else{g.fillStyle='#64783f';g.fillRect(0,0,c.width,c.height)}g.filter='none';
 // parking, planting and verges in front of each terrace, from P11
 const at=(P,rs,f)=>{g.save();g.scale(K,K);g.translate(48,62);g.translate(P.x,P.z);g.rotate(-P.r);g.fillStyle=f;for(const r of rs)g.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1]);g.restore()};
 for(const P of[PADS[1],PADS[2]]){at(P,[[-1.2,8.6,18.2,16.4]],'#5f7c40');at(P,[[-1,9.4,5.5,15.9],[5.9,9.4,11,15.9],[11.4,9.4,17.9,15.9]],'#b9ab8b');at(P,[[0,9.4,3.45,10.9],[5.9,9.4,9,10.9],[13.6,9.4,17,10.9]],'#6b7f3f')}
 at(PADS[0],[[4.3,10.8,6.4,14.6]],'#a5a197');
 g.save();g.scale(K,K);g.translate(48,62);g.fillStyle='#b9ab8b';g.beginPath();for(const q of[[9.7,-22.3],[14.3,-23.3],[15.5,-18.7],[10.8,-17.5]])g.lineTo(...q);g.fill();g.restore();
 for(let i=0;i<90000;i++){g.fillStyle=rnd()<.5?'rgba(20,30,10,.07)':'rgba(255,255,230,.06)';g.fillRect(rnd()*c.width,rnd()*c.height,1+rnd()*3,1+rnd()*3)}
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;
 const G=new THREE.PlaneGeometry(130,130,220,220).rotateX(-Math.PI/2);G.translate(17,0,3);const p=G.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,ground(p.getX(i),p.getZ(i)));G.computeVertexNormals();
 const m=new THREE.Mesh(G,new THREE.MeshStandardMaterial({map:t,roughness:1}));m.receiveShadow=true;site.add(m);
 const O=new THREE.RingGeometry(64,480,64,24).rotateX(-Math.PI/2),q=O.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i)+17,z=q.getZ(i)+3,d=Math.hypot(x-17,z-3),k=Math.max(0,(d-150)/330);q.setXYZ(i,x,d<100?-3.2:-3+k*46*(.55+.45*Math.sin(Math.atan2(z,x)*3+1)+.15*Math.sin(Math.atan2(z,x)*11)),z)}O.computeVertexNormals();
 site.add(new THREE.Mesh(O,new THREE.MeshStandardMaterial({color:new THREE.Color(0x64783f).convertSRGBToLinear(),roughness:1,side:THREE.DoubleSide})))}
{const b=new Builder();
 const run=(mat,x0,z0,x1,z1,h,cap)=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(l/2.4)),r=Math.atan2(-(z1-z0),x1-x0);for(let i=0;i<n;i++){const t=(i+.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,w=l/n/2+.01,y=ground(x,z);b.at(x,0,z,r,()=>{b.box(mat,-w,y-1,-.08,w,y+h,.08);if(cap)b.box('conc',-w,y+h,-.12,w,y+h+.07,.12);else b.box('conc',-w-.05,y-1,-.09,-w+.05,y+h+.08,.09)})}};
 for(const w of[[1.2,-20,-4,7],[15.7,-18,20.4,.8],[20.4,.8,24,18],[-4,7,20.4,.8],[-29.1,13.2,-4,7],[.5,5.9,5.5,24.9],[-19,11,-15.6,24.5]])run('render',...w,1.8,1);
 for(const w of[[1.8,-23.1,9.9,-22.2],[14.8,-23.7,15.7,-18],[1.8,-23.1,1.2,-20],[24,18,26.3,26],[5.5,24.9,7.3,30.7],[-15.6,24.5,-14.2,29.3]])run('render',...w,1,1);
 for(const w of[[-11.7,9.1,-9.8,16.5],[-6.2,7.7,-4.4,15],[7.5,4.1,9.9,13.9],[12.9,2.7,15.5,12.5]])run('fence',...w,1.8);
 // neighbours, styled on a photo of the existing houses: tan render, cream quoins and surrounds, central gable, blue arched door
 const ROAD=[[-10,-42],[-4,-32],[6,-28],[16,-30],[26,-33],[36,-25],[45,-10],[52,6],[54,20],[53,34],[40,42],[22,49],[4,55]];
 const arc=(w,sp,x=0)=>{const p=[[x-w/2,0],[x-w/2,sp]];for(let i=1;i<12;i++){const t=Math.PI-i*Math.PI/12;p.push([x+w/2*Math.cos(t),sp+w/2*Math.sin(t)])}p.push([x+w/2,sp],[x+w/2,0]);return p},up=(p,y)=>p.map(q=>[q[0],q[1]+y]);
 function neighbour(){const W=5.4,D=3.8,E=5.3,F=D+1.1;
  b.box('nbw',-W,-2,-D,W,E,D);b.prism('nbw',[[-D,E],[D,E],[0,E+2.75]],-W,W,'x');slopes(b,E+2.95,0,D+.3,.73,-W-.12,W+.12,'x',.16);b.box('nbt',-W-.02,-2,-D-.02,W+.02,.3,D+.02);
  b.box('nbw',-1.75,-2,D-.1,1.75,E,F);b.prism('nbw',[[-1.75,E],[1.75,E],[0,E+1.65]],0,F,'z');slopes(b,E+1.95,0,2.15,.94,0,F+.2,'z',.14);slopes(b,E+1.84,0,2.12,.94,F+.12,F+.24,'z',.26,[],'nbf');b.box('nbt',-1.77,-2,D,1.77,.3,F+.02);
  b.box('nbw',-W-.05,E,-.5,-W+.75,E+3.7,.5);b.box('nbt',-W-.13,E+3.7,-.58,-W+.83,E+3.85,.58);
  for(let i=0;i<12;i++){const w=i%2?.42:.26,y=.32+i*.41;for(const s of[-1,1])for(const f of[-1,1]){const x0=s<0?-W-.03:W-w,x1=s<0?-W+w:W+.03,v=i%2?.26:.42;b.box('nbt',x0,y,f>0?D-.02:-D-.03,x1,y+.38,f>0?D+.03:-D+.02);b.box('nbt',s<0?-W-.03:W-.02,y,f>0?D-v:-D-.03,s<0?-W+.02:W+.03,y+.38,f>0?D+.03:-D+v)}}
  const win=(x,y,z,f,w=.8,h=1.35)=>{const o=(m,x0,y0,x1,y1,t)=>b.box(m,x0,y0,f>0?z:z-t,x1,y1,f>0?z+t:z);o('nbt',x-w/2-.13,y-.13,x+w/2+.13,y+h+.13,.04);o('nbf',x-w/2,y,x+w/2,y+h,.05);o('nbg',x-w/2+.07,y+.07,x-.025,y+h-.07,.055);o('nbg',x+.025,y+.07,x+w/2-.07,y+h-.07,.055);for(const k of[.34,.66])o('nbf',x-w/2,y+h*k-.012,x+w/2,y+h*k+.012,.06)};
  for(const x of[-4.3,-2.75,2.75,4.3])for(const y of[.85,3.55])win(x,y,D,1);for(const x of[-3.6,-1.2,1.2,3.6])for(const y of[.85,3.55])win(x,y,-D,-1,1.1);
  b.prism('nbt',up(arc(1.36,1.0),3.42),F,F+.04,'z');b.prism('nbf',up(arc(1.1,.9),3.55),F,F+.05,'z');b.prism('nbg',up(arc(.96,.84),3.62),F,F+.055,'z');b.box('nbf',-.02,3.6,F,.02,4.95,F+.06);b.box('nbf',-.5,4.42,F,.5,4.47,F+.06);
  b.prism('nbt',up(arc(1.95,1.6),0),F,F+.05,'z');b.prism('nbd',up(arc(1.6,1.55),.02),F,F+.06,'z');for(const x of[-.62,.62])b.box('nbg',x-.1,.8,F,x+.1,1.5,F+.07);b.prism('nbg',up(arc(1.3,.02),1.6),F,F+.07,'z');b.box('nbf',-.02,1.6,F,.02,2.27,F+.075);for(const y of[.35,1.25])b.box('nbg',-.28,y,F,.28,y+.02,F+.068);
  b.box('conc',-1.1,-1.2,F,1.1,.02,F+1);b.geo('gold',new THREE.IcosahedronGeometry(.75,2),3.4,.25,D+2.4);b.geo('gold',new THREE.IcosahedronGeometry(.5,2),4.2,.1,D+2.7);b.geo('trunk',new THREE.IcosahedronGeometry(.6,1),-4.6,.2,D+1.6)}
 for(const[x,z,a]of[[-19,-54,30],[-24.6,-36,17],[36.2,-56,40],[50,-37.5,42],[61.4,-22,28],[67.4,-4.7,-10],[68.7,13.6,0],[72.5,32,15],[59.4,48.3,-35],[41,58,-22],[22,65,-17],[2.3,72.5,-3],[-11.7,-15.7,33]]){
  const n=ROAD.slice().sort((p,q)=>Math.hypot(p[0]-x,p[1]-z)-Math.hypot(q[0]-x,q[1]-z))[0];let r0=0,bd=-9;for(let k=0;k<4;k++){const r=-a*Math.PI/180+k*Math.PI/2,d=Math.sin(r)*(n[0]-x)+Math.cos(r)*(n[1]-z);if(d>bd)bd=d,r0=r}
  let y=-9;for(const u of[-5,0,5])for(const v of[-4,0,5])y=Math.max(y,ground(x+u*Math.cos(r0)+v*Math.sin(r0),z-u*Math.sin(r0)+v*Math.cos(r0)));b.at(x,y,z,r0,neighbour)}
 for(let i=0;i<44;i++){const v=rnd(),x=-27.5+v*9+(rnd()-.5)*4+ (rnd()*3),z=14+v*34+(rnd()-.5)*5,h=3+rnd()*3.5;if(x>-19+(z-13)*.22)continue;const y=ground(x,z);b.cyl('trunk',x,y-.3,z,.09,h*.6,.05,6);for(let k=0;k<4;k++)b.geo(k%2?'tree':'tree2',new THREE.IcosahedronGeometry(h*(.2+rnd()*.12),1),x+(rnd()-.5)*h*.35,y+h*(.55+k*.13),z+(rnd()-.5)*h*.35)}
 for(let i=0;i<46;i++){const x=-29.5+i*.27+(rnd()-.5),z=13+i*1.1;b.geo('tree',new THREE.IcosahedronGeometry(.8+rnd()*.5,1),x-1,ground(x,z)+.5,z)}
 for(const[x,z]of[[19.8,-34.7],[50,-10.3],[57.8,26.7],[31.9,49],[2.1,41.6]]){const y=ground(x,z);b.cyl('lamp',x,y,z,.08,6,.05,8);b.box('lamp',x-.12,y+6,z-.35,x+.12,y+6.08,z+.35)}
 site.add(b.group())}

/* ---------- houses ---------- */
const HO={},all=[];
for(const[k,pi]of[['detached',0],['terrace',1]]){const h=buildHouse(k),g=new THREE.Group(),P=PADS[pi];g.position.set(P.x,P.y,P.z);g.rotation.y=P.r;h.storeys.forEach(s=>g.add(s.full,s.cut,s.slab,s.furn));g.add(h.roof,h.extra);h.g=g;h.p=P;HO[k]=h;S.add(g)}
{const g=new THREE.Group(),P=PADS[2];HO.terrace.storeys.forEach(s=>[s.full,s.slab,s.furn].forEach(o=>g.add(o.clone())));g.add(HO.terrace.roof.clone(),HO.terrace.extra.clone());g.position.set(P.x,P.y,P.z);g.rotation.y=P.r;S.add(g)}
S.updateMatrixWorld(true);

/* ---------- state ---------- */
const st={house:'site',view:'out',unit:0,room:null},orb={t:V(0,0,0),r:20,th:0,ph:.6},go={t:V(0,0,0),r:20,th:0,ph:.6},me={x:5,y:0,z:7,yaw:0,pitch:0};
let moved=false,dirty=2,labels=[];const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const h=()=>HO[st.house],site_=()=>st.house==='site',walk=()=>st.view==='walk';
const rooms=()=>site_()?[]:h().H.rooms.map((r,i)=>({n:r[0],a:r[1],s:r[2],rs:r[3],u:r[5]||0,i})).filter(r=>!h().H.units||r.u===st.unit);
const storeyOf=y=>{const L=h().H.levels,n=h().H.storeys.length;let s=0;for(let i=1;i<n;i++)if(y>L[i]-.9)s=i;return s};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function frame(){ // where the orbit camera should go
 if(site_()){go.t.set(4,0,8);go.r=Math.min(150,78*Math.max(1,1.15/cam.aspect));go.th=.25;go.ph=.85;return}
 const H=h().H,T=st.house==='terrace',op=typeof st.view==='number',c=T?[op?(H.split[st.unit]+H.split[st.unit+1])/2:8.5,4.8]:[5.35,3.4],y=op?H.levels[st.view]+.4:3.2;
 go.t.copy(h().g.localToWorld(V(c[0],y,c[1])));const asp=cam.aspect,fit=op?(T?16.5:25):(T?33:31);go.r=fit*Math.max(1,(T&&!op?1.5:op&&T?.75:.95)/asp);go.th=h().p.r+(op?.0:.55);go.ph=op?.4:1.2;if(op&&cv.clientHeight<620)go.r*=1.15}
function apply(jump){
 for(const k in HO){const o=HO[k],on=k===st.house&&typeof st.view==='number';o.storeys.forEach((s,i)=>{s.full.visible=!on||i<st.view;s.cut.visible=on&&i===st.view;s.slab.visible=s.furn.visible=!on||i<=st.view});o.roof.visible=!on}
 if(!walk()){frame();if(jump||still){orb.t.copy(go.t);orb.r=go.r;orb.th=go.th;orb.ph=go.ph}}
 cam.fov=walk()?68:40;R.toneMappingExposure=walk()?.86:.72;hemi.intensity=walk()?.72:.6;amb.intensity=walk()?.3:.18;fill.visible=fill2.visible=walk();sunUp();ui();dirty=3}
function sunUp(){const H=+$('sun').value,t=(H-7)/12*Math.PI,d=V(Math.cos(t),.14+Math.sin(t)*.95,.12+Math.sin(t)*.62).normalize(),c=site_()?V(12,0,8):h().g.localToWorld(st.house==='terrace'?V(8.5,2,4.7):V(5.3,2,3.5)),e=site_()?62:19;sun.target.position.copy(c);sun.position.copy(c).addScaledVector(d,120);const s=sun.shadow.camera;s.left=s.bottom=-e;s.right=s.top=e;s.near=20;s.far=240;s.updateProjectionMatrix();const lo=Math.max(0,1-Math.sin(t));sun.color.setRGB(1,.9-.28*lo,.76-.46*lo);sun.intensity=2.1-.7*lo;R.shadowMap.needsUpdate=true;$('sunt').textContent=String(H|0).padStart(2,'0')+':'+String(H%1*60).padStart(2,'0');dirty=3}

/* ---------- interface ---------- */
function seg(id,items,cur,fn){$(id).innerHTML=items.map(([k,n])=>`<button type="button" data-k="${k}" aria-pressed="${k===String(cur)}">${n}</button>`).join('');$(id).querySelectorAll('button').forEach(b=>b.onclick=()=>fn(b.dataset.k))}
function setHouse(k){st.house=k;st.room=null;if(k==='site')st.view='out';else if(st.view==='walk'||st.view==='out'&&k!=='site')st.view=0;else if(typeof st.view==='number')st.view=Math.min(st.view,HO[k].storeys.length-1);apply()}
function setView(v){if(v==='walk'){const r=rooms();enter(r.find(x=>x.s===(typeof st.view==='number'?st.view:0))||r[0])}else{st.room=null;st.view=v==='out'?v:+v;apply()}}
function ui(){
 seg('houses',[['detached','4-bed detached'],['terrace','2-bed terrace'],['site','Whole site']],st.house,setHouse);
 const H=site_()?null:h().H;$('units').hidden=!H||!H.units;if(H&&H.units)seg('units',H.units.map((u,i)=>[String(i),u]),st.unit,k=>{const n=rooms().find(r=>r.i===st.room);st.unit=+k;if(walk())enter(rooms().find(r=>n&&r.n===n.n)||rooms()[0]);else apply()});
 $('views').hidden=!H;if(H)seg('views',[['out','Outside'],...H.storeys.map((s,i)=>[String(i),s.replace(' floor','<i> floor</i>')]),['walk','Walk in<i>side</i>']],st.view,setView);
 const sh=H&&st.view!=='out';$('rooms').hidden=!sh;if(sh){const rs=rooms().filter(r=>walk()||r.s===st.view);$('rooms').innerHTML=rs.map(r=>`<button type="button" data-i="${r.i}" class="${walk()&&r.i===st.room?'on':''}">${esc(r.n)}<small>${r.a?r.a.toFixed(2)+' m²':H.storeys[r.s]}</small></button>`).join('');$('rooms').querySelectorAll('button').forEach(b=>b.onclick=()=>enter(rooms().find(r=>r.i===+b.dataset.i)));const on=$('rooms').querySelector('.on');if(on)$('rooms').scrollLeft=on.offsetLeft-$('rooms').clientWidth/2+on.clientWidth/2}
 $('hint').textContent=walk()?(matchMedia('(pointer:coarse)').matches?'Drag to look around. Use the arrows to walk, stairs included.':'Drag to look. Walk with W A S D or the arrow keys, stairs included.'):site_()?'Pick a house above to look inside. Drag to turn, scroll or pinch to zoom.':st.view==='out'?'Drag to turn, scroll or pinch to zoom. Pick a floor to lift the roof off.':'Tap a room to step inside it.';
 $('hint').hidden=walk()&&moved;$('map').hidden=$('pad').hidden=!walk();
 $('labels').innerHTML='';labels=[];
 if(H&&typeof st.view==='number')for(const r of rooms().filter(r=>r.s===st.view)){const q=r.rs.slice().sort((a,b)=>(b[2]-b[0])*(b[3]-b[1])-(a[2]-a[0])*(a[3]-a[1]))[0],b=document.createElement('button');b.type='button';b.innerHTML=esc(r.n)+(r.a?`<small>${r.a.toFixed(2)} m²</small>`:'');b.onclick=()=>enter(r);$('labels').append(b);labels.push({b,p:h().g.localToWorld(V((q[0]+q[2])/2,H.levels[st.view]+.5,(q[1]+q[3])/2)),a:(q[2]-q[0])*(q[3]-q[1])})}
 if(walk())drawMap()}
function place(){const w=cv.clientWidth,H=cv.clientHeight,used=[];for(const l of labels.slice().sort((a,b)=>b.a-a.a)){const v=l.p.clone().project(cam),x=(v.x+1)/2*w,y=(1-v.y)/2*H,bw=l.b.offsetWidth/2+2,bh=l.b.offsetHeight/2+2;let ok=v.z<1;for(const u of used)if(Math.abs(u[0]-x)<u[2]+bw&&Math.abs(u[1]-y)<u[3]+bh)ok=false;l.b.style.visibility=ok?'visible':'hidden';if(ok)used.push([x,y,bw,bh]);l.b.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`}}

/* ---------- walking ---------- */
const RAD=.22;
function hit(x,z,y,s){for(const r of h().storeys[s].solids){const k=r[5]?.1:RAD;if(r[4]-y<.4)continue;if(x>r[0]-k&&x<r[2]+k&&z>r[1]-k&&z<r[3]+k)return true}return false}
function floorAt(x,z,y){const H=h().H,c=[];H.levels.slice(0,H.storeys.length).forEach((L,i)=>{if(!inR(H.holes[i]||[],x,z))c.push(L)});for(const s of H.stairs)if(x>s.x0-.05&&x<s.x1+.05&&z>=s.zt-.02&&z<=s.zb+.02)c.push(h().stairY(s,z));const ok=c.filter(v=>v<=y+.45);if(!ok.length)return null;const f=Math.max(...ok);if(y-f>.45)return null;if(c.some(v=>v>y+.45&&v-.25<f+1.45))return null;return f}
function step(dx,dz){for(const[a,b]of[[dx,dz],[dx,0],[0,dz]]){if(!a&&!b)continue;const x=me.x+a,z=me.z+b,f=floorAt(x,z,me.y);if(f===null)continue;const s=storeyOf(f);if(hit(x,z,f,s)&&!hit(me.x,me.z,me.y,storeyOf(me.y)))continue;me.x=x;me.z=z;me.y=f;return true}}
function enter(r){if(!r)return;const L=h().H.levels[r.s];let best=[-1,(r.rs[0][0]+r.rs[0][2])/2,(r.rs[0][1]+r.rs[0][3])/2,0];
 const ray=(x,z,a)=>{let d=0;for(;d<8;d+=.12)if(!inR(r.rs,x-Math.sin(a)*d,z-Math.cos(a)*d))break;return d};
 for(const q of r.rs)for(let x=q[0]+.3;x<=q[2]-.29;x+=.2)for(let z=q[1]+.3;z<=q[3]-.29;z+=.2){if(hit(x,z,L,r.s)||floorAt(x,z,L)!==L)continue;for(let k=0;k<16;k++){const a=k*Math.PI/8;let s=0;for(const o of[-.55,-.28,0,.28,.55])s+=Math.min(5,ray(x,z,a+o))*.5;for(const f of h().storeys[r.s].furnRects){const fx=(f[0]+f[2])/2-x,fz=(f[1]+f[3])/2-z,d=Math.hypot(fx,fz);if(!inR(r.rs,(f[0]+f[2])/2,(f[1]+f[3])/2))continue;const an=Math.abs(Math.atan2(Math.sin(Math.atan2(-fx,-fz)-a),Math.cos(Math.atan2(-fx,-fz)-a)));if(an<.6&&d>1.1)s+=1+Math.min(1.4,(f[2]-f[0])*(f[3]-f[1])*.5);if(d<.7)s-=1.5}if(s>best[0])best=[s,x,z,a]}}
 me.x=best[1];me.z=best[2];me.y=L;me.yaw=best[3];me.pitch=-.12;st.room=r.i;st.view='walk';apply()}
const keys={};
function drawMap(){if(!walk())return;const H=h().H,T=H.units,s=storeyOf(me.y),b=T?[H.split[st.unit]-.2,-.1,H.split[st.unit+1]+.2,9.6]:[-.1,-3.9,10.8,10.9],small=innerWidth<=600||innerHeight<560,k=(small?112:176)/(b[3]-b[1]),c=$('mapc'),d=Math.min(2,devicePixelRatio||1),w=(b[2]-b[0])*k,q=(b[3]-b[1])*k;c.width=w*d;c.height=q*d;c.style.width=w+'px';c.style.height=q+'px';const g=c.getContext('2d');g.scale(d*k,d*k);g.translate(-b[0],-b[1]);
 g.fillStyle='#f3f1ec';for(const r of H.inside)g.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1]);const cur=rooms().find(r=>r.i===st.room);if(cur&&cur.s===s){g.fillStyle='#ecd3c2';for(const r of cur.rs)g.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1])}
 g.fillStyle='#d3d0c8';for(const r of h().storeys[s].furnRects)g.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1]);for(const o of H.stairs)if(o.s===s||o.s===s-1){g.strokeStyle='#8f8f8c';g.lineWidth=.04;for(let z=o.zt;z<=o.zb+.01;z+=(o.zb-o.zt)/13){g.beginPath();g.moveTo(o.x0,z);g.lineTo(o.x1,z);g.stroke()}}
 H.walls[s].forEach((n,i)=>{g.fillStyle=i?'#8f8f8c':'#3d3d3d';for(const r of WALLS[n])g.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1])});
 g.translate(me.x,me.z);g.rotate(-me.yaw);g.fillStyle='#a4562c55';g.beginPath();g.moveTo(0,0);g.arc(0,0,2.2,-Math.PI/2-.6,-Math.PI/2+.6);g.fill();g.fillStyle='#a4562c';g.beginPath();g.arc(0,0,.32,0,7);g.fill();$('mapc')._b=[b,k]}
$('mapc').onclick=e=>{const[b,k]=$('mapc')._b,r=$('mapc').getBoundingClientRect(),x=b[0]+(e.clientX-r.left)/k,z=b[1]+(e.clientY-r.top)/k,s=storeyOf(me.y),L=h().H.levels[s];if(inR(h().H.inside,x,z)&&floorAt(x,z,L)===L&&!hit(x,z,L,s)){me.x=x;me.z=z;me.y=L;where();drawMap();dirty=2}};
function where(){const s=storeyOf(me.y),r=rooms().find(r=>r.s===s&&inR(r.rs,me.x,me.z));if(r&&r.i!==st.room){st.room=r.i;$('rooms').querySelectorAll('button').forEach(b=>{const on=+b.dataset.i===r.i;b.className=on?'on':'';if(on)$('rooms').scrollLeft=b.offsetLeft-$('rooms').clientWidth/2+b.clientWidth/2})}}

/* ---------- input ---------- */
const pt=new Map();let pin=0;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);pin=0};
cv.onpointerup=cv.onpointercancel=e=>{pt.delete(e.pointerId);pin=0};
const pan=(dx,dy)=>{const k=go.r*.0011,c=Math.cos(go.th),s=Math.sin(go.th);go.t.x-=(dx*c+dy*s)*k;go.t.z-=(-dx*s+dy*c)*k};
cv.onpointermove=e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;dirty=2;
 if(walk()){if(!moved){moved=true;setTimeout(()=>{if(walk())$('hint').hidden=true},2500)}me.yaw+=dx*.0045;me.pitch=Math.max(-1.3,Math.min(1.3,me.pitch+dy*.0045));drawMap();return}
 if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)zoom(pin/d);pin=d;pan(dx/2,dy/2)}
 else if(e.buttons&2||e.shiftKey)pan(dx,dy);else{go.th-=dx*.006;go.ph=Math.max(.02,Math.min(1.5,go.ph-dy*.005))}};
const zoom=f=>{go.r=Math.max(4,Math.min(160,go.r*f));dirty=2};
cv.addEventListener('wheel',e=>{e.preventDefault();if(walk()){step(-Math.sin(me.yaw)*-e.deltaY*.002,-Math.cos(me.yaw)*-e.deltaY*.002);where();drawMap();dirty=2}else zoom(Math.exp(e.deltaY*.001))},{passive:false});
cv.oncontextmenu=e=>e.preventDefault();
const KM={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'sl',KeyD:'sr',ArrowLeft:'l',ArrowRight:'r',KeyQ:'l',KeyE:'r'};
addEventListener('keydown',e=>{if(!walk()||document.querySelector('dialog[open]')||!KM[e.code]||/INPUT/.test(e.target.tagName)||e.metaKey||e.ctrlKey)return;keys[KM[e.code]]=1;moved=true;setTimeout(()=>{if(walk())$('hint').hidden=true},2500);e.preventDefault()});addEventListener('keyup',e=>{if(KM[e.code])keys[KM[e.code]]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
$('pad').querySelectorAll('button').forEach(b=>{const k=b.dataset.k;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=1};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys[k]=0;b.oncontextmenu=e=>e.preventDefault();b.onclick=e=>{if(e.detail===0){if(k==='f'||k==='b')for(let i=0;i<6;i++)step(-Math.sin(me.yaw)*(k==='f'?.08:-.08),-Math.cos(me.yaw)*(k==='f'?.08:-.08));else me.yaw+=k==='l'?.35:-.35;where();drawMap();dirty=2}}});
$('sun').oninput=sunUp;$('info').onclick=()=>$('about').showModal();$('close').onclick=()=>$('about').close();$('about').onclick=e=>{if(e.target===$('about'))$('about').close()};

/* video tour: opens over the page; a modified click still opens the file itself */
$('watch').onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();for(const k in keys)keys[k]=0;$('film').showModal();const p=$('vid').play();if(p)p.catch(()=>{})};
$('filmx').onclick=()=>{$('vid').pause();$('film').close()};$('film').onclose=()=>$('vid').pause();$('film').onclick=e=>{if(e.target===$('film'))$('film').close()};$('vid').onerror=()=>$('vidn').textContent='The video could not be loaded. Please try again.';

/* ---------- loop ---------- */
let eye=0,last=performance.now();
function size(){const w=cv.clientWidth,q=cv.clientHeight;if(!w||!q)return;R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.setSize(w,q,false);cam.aspect=w/q;cam.updateProjectionMatrix();if(!walk())frame();dirty=3}
const ro=new ResizeObserver(size);ro.observe(cv);
function tick(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 if(walk()){const f=(keys.f||0)-(keys.b||0),s=(keys.sr||0)-(keys.sl||0),t=(keys.l||0)-(keys.r||0);if(t){me.yaw+=t*1.7*dt;dirty=2}if(f||s){const v=2.1*dt/Math.hypot(f,s),c=Math.cos(me.yaw),n=Math.sin(me.yaw);step((-n*f+c*s)*v,(-c*f-n*s)*v);where();dirty=2}if(f||s||t)drawMap();
  const d=me.y-eye;eye=Math.abs(d)>1||still?me.y:eye+d*Math.min(1,dt*12);if(Math.abs(d)>.002)dirty=2;
  if(dirty>0){cam.position.copy(h().g.localToWorld(V(me.x,eye+1.6,me.z)));cam.rotation.set(me.pitch,me.yaw+h().p.r,0)}}
 else{const k=still?1:1-Math.exp(-dt*9);let m=0;const e=(a,b)=>{m=Math.max(m,Math.abs(b-a));return a+(b-a)*k};orb.t.set(e(orb.t.x,go.t.x),e(orb.t.y,go.t.y),e(orb.t.z,go.t.z));orb.r=e(orb.r,go.r);orb.th=e(orb.th,go.th);orb.ph=e(orb.ph,go.ph);if(m>.001)dirty=2;
  if(dirty>0){cam.position.set(orb.t.x+orb.r*Math.sin(orb.ph)*Math.sin(orb.th),orb.t.y+orb.r*Math.cos(orb.ph),orb.t.z+orb.r*Math.sin(orb.ph)*Math.cos(orb.th));cam.position.y=Math.max(cam.position.y,ground(cam.position.x,cam.position.z)+.8);cam.rotation.set(0,0,0);cam.up.set(0,1,0);if(orb.ph<.03)cam.up.set(-Math.sin(orb.th),0,-Math.cos(orb.th));cam.lookAt(orb.t)}}
 if(dirty>0){{const w=cv.clientWidth,q=cv.clientHeight,o=walk()||site_()?0:typeof st.view==='number'?Math.min(60,q*.07):25;o?cam.setViewOffset(w,q,0,o,w,q):cam.clearViewOffset()}cam.updateMatrixWorld();R.render(S,cam);place();dirty--}requestAnimationFrame(tick)}
const start=img=>{terrain(img);size();apply(true);$('load').hidden=true;requestAnimationFrame(tick)};
const im=new Image();im.onload=()=>start(im);im.onerror=()=>start(null);im.src='ground.png';
window.MV={st,me,orb,go,HO,enter,rooms,setHouse,setView,apply,step,floorAt,storeyOf,R,sunUp,poke:()=>dirty=3};
}

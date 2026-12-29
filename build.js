/* Turns the house data into 3D geometry: walls, openings, floors, stairs, roofs and furniture. */
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
/* ---------- materials ---------- */
function tex(size,m,draw){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');draw(g,size);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/m,1/m);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const speck=(g,s,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${a*rnd()})`;g.fillRect(rnd()*s,rnd()*s,1+rnd()*2,1+rnd()*2)}};
const planks=(base,rows,joint)=>(g,s)=>{const h=s/rows;for(let i=0;i<rows;i++){let x=-rnd()*s*.5;while(x<s){const w=s*(.45+rnd()*.3),l=(rnd()-.5)*9;g.fillStyle=`hsl(${base[0]+(rnd()-.5)*4},${base[1]}%,${base[2]+l}%)`;g.fillRect(x,i*h,w,h);g.strokeStyle='rgba(60,35,10,.10)';for(let k=0;k<5;k++){const y=i*h+rnd()*h;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+w*.3,y+3,x+w*.6,y-3,x+w,y+1);g.stroke()}g.fillStyle=joint;g.fillRect(x,i*h,2,h);x+=w}g.fillStyle=joint;g.fillRect(0,i*h,s,2)}};
const tiles=(n,a,b,j)=>(g,s)=>{const w=s/n;for(let i=0;i<n;i++)for(let k=0;k<n;k++){const l=a+(rnd()-.5)*b;g.fillStyle=`hsl(35,8%,${l}%)`;g.fillRect(i*w,k*w,w,w)}speck(g,s,1500,.05);g.fillStyle=j;for(let i=0;i<n;i++){g.fillRect(i*w,0,3,s);g.fillRect(0,i*w,s,3)}};
const mk=(color,rough=.85,o={})=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:0,side:THREE.DoubleSide,...o});
const MAT={
 render:mk(0xe9e5db,.95,{map:tex(256,1.4,(g,s)=>{g.fillStyle='#fff';g.fillRect(0,0,s,s);speck(g,s,5000,.05)})}),
 paint:mk(0xf2eee5,.95,{vertexColors:true}),white:mk(0xf7f6f3,.6),ceil:mk(0xfaf9f6,.98),capE:mk(0x3d3d3d,1),capI:mk(0x8f8f8c,1),
 oak:mk(0xffffff,.55,{map:tex(1024,2.4,planks([32,38,62],13,'rgba(70,45,20,.35)'))}),
 tile:mk(0xffffff,.45,{map:tex(512,1.8,tiles(3,80,3,'#b5afa5'))}),wet:mk(0xffffff,.4,{map:tex(512,1.2,tiles(4,70,5,'#d8d4cc'))}),
 carpet:mk(0xcfc6b8,1,{map:tex(256,.6,(g,s)=>{g.fillStyle='#f4f4f4';g.fillRect(0,0,s,s);speck(g,s,9000,.16)})}),
 slate:mk(0xffffff,.7,{map:tex(512,2.4,(g,s)=>{const r=10,h=s/r;for(let i=0;i<r;i++)for(let k=-1;k<6;k++){const w=s/5;g.fillStyle=`hsl(214,14%,${23+rnd()*7}%)`;g.fillRect((k+(i%2)/2)*w,i*h,w-2,h-2.5)}})}),
 larch:mk(0xffffff,.75,{map:tex(512,1.3,planks([26,48,50],10,'rgba(40,20,8,.7)'))}),
 frame:mk(0x2f3236,.5),zinc:mk(0x3b4046,.45,{metalness:.35}),sill:mk(0xc9c6be,.9),stone:mk(0x55585c,.95),black:mk(0x202225,.5),
 door:mk(0xf3f1ec,.5),steel:mk(0xb9bdc0,.3,{metalness:.7}),lining:mk(0xffffff,.55),
 glass:new THREE.MeshStandardMaterial({color:0xbfd6de,transparent:true,opacity:.2,roughness:.05,metalness:.1,side:THREE.DoubleSide,depthWrite:false}),
 obs:new THREE.MeshStandardMaterial({color:0xe4ecee,transparent:true,opacity:.78,roughness:.6,side:THREE.DoubleSide,depthWrite:false}),
 wood:mk(0xb98a57,.55),dark:mk(0x4a3a2c,.6),sofa:mk(0x6f7f83,1),cush:mk(0x8a9a9c,1),throw:mk(0xb5673f,1),linen:mk(0xfbfaf6,1),duvet:mk(0xdfe3e1,1),head:mk(0x8c7f70,1),
 unit:mk(0x5b6b62,.6),top:mk(0xf0ede6,.3),ceramic:mk(0xffffff,.15),rug:mk(0xd9cdb8,1),leaf:mk(0x4d7340,.9),pot:mk(0xd7d2c6,.9),water:mk(0xdfeaec,.1),screen:mk(0x111315,.2),card:mk(0xb58d5f,1),book:mk(0xa9523a,.9),book2:mk(0x33566b,.9),
 fence:mk(0xa98b62,.95),conc:mk(0xaaa69c,.95),nbw:mk(0xd8bd99,1),nbt:mk(0xeee5d0,.95),nbf:mk(0xf6f5f1,.6),nbg:mk(0x3f4a52,.25),nbd:mk(0x2b86bd,.5),gold:mk(0xb08a34,1),trunk:mk(0x6d5a45,1),tree:mk(0x5d7d45,1),tree2:mk(0x708f50,1),lamp:mk(0x9aa0a4,.5,{metalness:.5})
};
const NOSHADOW=new Set(['glass','obs','water']);
/* ---------- geometry builder: everything is merged per material ---------- */
class Builder{
 constructor(){this.g={};this.st=[new THREE.Matrix4()]}
 at(x,y,z,r,fn){const m=new THREE.Matrix4().makeRotationY(r||0).setPosition(x,y,z);this.st.push(this.m.clone().multiply(m));fn();this.st.pop()}
 get m(){return this.st[this.st.length-1]}
 tri(mat,a,b,c,n){const G=this.g[mat]||(this.g[mat]={p:[],n:[],u:[],c:[]});const cr=b.clone().sub(a).cross(c.clone().sub(a));if(cr.dot(n)<0)[b,c]=[c,b];
  const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);const wn=n.clone().transformDirection(this.m);const T0=mat==='paint'&&this.tint&&this.st.length===1?this.tint((a.x+b.x+c.x)/3+n.x*.08,(a.z+b.z+c.z)/3+n.z*.08):null;
  for(const v of[a,b,c]){const w=v.clone().applyMatrix4(this.m);G.p.push(w.x,w.y,w.z);if(mat==='paint'){const k=this.tone(v.y,n),t=T0||[1,1,1];G.c.push(k*t[0],k*(1-(1-k)*.25)*t[1],k*(1-(1-k)*.5)*t[2])}G.n.push(wn.x,wn.y,wn.z);ay>=ax&&ay>=az?(ax>.3?G.u.push(v.z,v.x/ay):G.u.push(v.x,-v.z/ay)):ax>az?G.u.push(v.z,v.y):G.u.push(v.x,v.y)}}
 /* walls darken softly where they meet the floor and ceiling */
 tone(y,n){if(this.L===undefined||Math.abs(n.y)>.5)return 1;const f=(d,m)=>{const t=Math.max(0,Math.min(1,d/.45));return m+(1-m)*t};return Math.min(f(y-this.L,.8),f(this.C-y,.84))}
 quad(mat,a,b,c,d,n){if(mat==='paint'&&this.L!==undefined&&Math.abs(n.y)<.5){const ys=[a,b,c,d].map(v=>v.y),y0=Math.min(...ys),y1=Math.max(...ys);const k=[this.L,this.L+.45,this.C-.45,this.C].filter(y=>y>y0+1e-3&&y<y1-1e-3);if(k.length&&ys.every(y=>Math.abs(y-y0)<1e-4||Math.abs(y-y1)<1e-4)){const lo=[a,b,c,d].filter(v=>Math.abs(v.y-y0)<1e-4),lv=[y0,...k,y1];for(let i=0;i<lv.length-1;i++){const P=(v,y)=>V(v.x,y,v.z);const q=[P(lo[0],lv[i]),P(lo[1],lv[i]),P(lo[1],lv[i+1]),P(lo[0],lv[i+1])];this.tri(mat,q[0],q[1],q[2],n);this.tri(mat,q[0],q[2],q[3],n)}return}}
  this.tri(mat,a,b,c,n);this.tri(mat,a,c,d,n)}
 box(mat,x0,y0,z0,x1,y1,z1){if(x1-x0<1e-4||y1-y0<1e-4||z1-z0<1e-4)return;const f=typeof mat==='function'?mat:()=>mat,cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2;
  const F=[[V(1,0,0),x1,cy,cz,[V(x1,y0,z0),V(x1,y1,z0),V(x1,y1,z1),V(x1,y0,z1)]],[V(-1,0,0),x0,cy,cz,[V(x0,y0,z0),V(x0,y1,z0),V(x0,y1,z1),V(x0,y0,z1)]],[V(0,1,0),cx,y1,cz,[V(x0,y1,z0),V(x1,y1,z0),V(x1,y1,z1),V(x0,y1,z1)]],[V(0,-1,0),cx,y0,cz,[V(x0,y0,z0),V(x1,y0,z0),V(x1,y0,z1),V(x0,y0,z1)]],[V(0,0,1),cx,cy,z1,[V(x0,y0,z1),V(x1,y0,z1),V(x1,y1,z1),V(x0,y1,z1)]],[V(0,0,-1),cx,cy,z0,[V(x0,y0,z0),V(x1,y0,z0),V(x1,y1,z0),V(x0,y1,z0)]]];
  for(const[n,a,b,c,q]of F){const m=f(n,a,b,c);if(m)this.quad(m,...q,n)}}
 prism(mat,poly,e0,e1,axis){ // poly in (z,y) extruded along x, or (x,y) extruded along z
  const f=typeof mat==='function'?mat:()=>mat,P=axis==='x'?(a,b,e)=>V(e,b,a):(a,b,e)=>V(a,b,e);
  let ar=0;poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length];ar+=p[0]*q[1]-q[0]*p[1]});if(ar<0)poly=poly.slice().reverse();
  const T=THREE.ShapeUtils.triangulateShape(poly.map(p=>new THREE.Vector2(...p)),[]),cy=poly.reduce((s,p)=>s+p[1],0)/poly.length,ca=poly.reduce((s,p)=>s+p[0],0)/poly.length;
  for(const[e,s]of[[e0,-1],[e1,1]]){const n=axis==='x'?V(s,0,0):V(0,0,s),c=P(ca,cy,e),m=f(n,c.x,c.y,c.z);if(m)for(const t of T)this.tri(m,...t.map(i=>P(...poly[i],e)),n)}
  poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length],da=q[0]-p[0],db=q[1]-p[1],l=Math.hypot(da,db);if(l<1e-4)return;const n=axis==='x'?V(0,-da/l,db/l):V(db/l,-da/l,0),c=P((p[0]+q[0])/2,(p[1]+q[1])/2,(e0+e1)/2),m=f(n,c.x,c.y,c.z);if(m)this.quad(m,P(...p,e0),P(...q,e0),P(...q,e1),P(...p,e1),n)})}
 soft(mat,x0,y0,z0,x1,y1,z1,r=.05){const w=x1-x0,h=y1-y0,d=z1-z0;r=Math.min(r,w/2.1,h/2.1,d/2.1);const G=new THREE.BoxGeometry(w,h,d,5,5,5),p=G.attributes.position,nn=G.attributes.normal;
  const mp=(v,H)=>{const k=Math.round((v/H+1)*2.5);return[-H,-H+r*.35,-H+r,H-r,H-r*.35,H][k]};
  for(let i=0;i<p.count;i++){const a=V(mp(p.getX(i),w/2),mp(p.getY(i),h/2),mp(p.getZ(i),d/2)),b=V(Math.max(-w/2+r,Math.min(w/2-r,a.x)),Math.max(-h/2+r,Math.min(h/2-r,a.y)),Math.max(-d/2+r,Math.min(d/2-r,a.z))),n=a.clone().sub(b);if(n.lengthSq()<1e-9)n.set(nn.getX(i),nn.getY(i),nn.getZ(i));n.normalize();b.addScaledVector(n,r);p.setXYZ(i,b.x,b.y,b.z);nn.setXYZ(i,n.x,n.y,n.z)}
  this.geo(mat,G,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)}
 geo(mat,G,x,y,z){const g=G.toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,t=this.g[mat]||(this.g[mat]={p:[],n:[],u:[],c:[]});for(let i=0;i<p.count;i++){const a=V(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z).applyMatrix4(this.m),b=V(n.getX(i),n.getY(i),n.getZ(i)).transformDirection(this.m);t.p.push(a.x,a.y,a.z);t.n.push(b.x,b.y,b.z);t.u.push(p.getX(i),p.getZ(i)+p.getY(i))}}
 cyl(mat,x,y0,z,r,h,r2=r,s=20){this.geo(mat,new THREE.CylinderGeometry(r2,r,h,s),x,y0+h/2,z)}
 group(){const o=new THREE.Group();for(const k in this.g){const b=this.g[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));if(k==='paint')g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));const m=new THREE.Mesh(g,MAT[k]);m.castShadow=!NOSHADOW.has(k);m.receiveShadow=!NOSHADOW.has(k);if(NOSHADOW.has(k))m.renderOrder=2;o.add(m)}return o}
}
const sub=(r,h)=>{const[x0,z0,x1,z1]=r,a=Math.max(x0,h[0]),b=Math.max(z0,h[1]),c=Math.min(x1,h[2]),d=Math.min(z1,h[3]);if(a>=c||b>=d)return[r];return[[x0,z0,x1,b],[x0,d,x1,z1],[x0,b,a,d],[c,b,x1,d]].filter(q=>q[2]-q[0]>1e-3&&q[3]-q[1]>1e-3)};
const subAll=(rs,hs)=>hs.reduce((a,h)=>a.flatMap(r=>sub(r,h)),rs);
/* wall colours by room (assumed finishes). Multiplies the base off-white */
const tintOf=(n,f)=>f==='wet'?[.74,.85,.85]:/^(Bedroom 1|Master)/.test(n)?[.84,.88,.80]:/^Bedroom \/ office/.test(n)?[.80,.87,.92]:/^Bedroom 2/.test(n)?[.95,.86,.77]:/^Bedroom 3/.test(n)?[.82,.88,.93]:/^Bedroom 4/.test(n)?[.94,.89,.74]:/^Sitting/.test(n)?[.80,.85,.83]:/^Nook/.test(n)?[.92,.84,.75]:/^(Store|Attic|Plant|Walk)/.test(n)?[.93,.90,.84]:null;
const inR=(rs,x,z)=>rs.some(r=>x>r[0]&&x<r[2]&&z>r[1]&&z<r[3]);
const CUT=1.4;
/* ---------- roof shapes, from the section drawings ---------- */
const SL=.767; // pitch: 37.5 degrees
const tR={R:9.536,c:4.7}; const tUnder=z=>9.04-SL*Math.abs(z-4.7), tTop=z=>9.34-SL*Math.abs(z-4.7);

function buildHouse(key){
 const H=HOUSES[key],T=key==='terrace',out={H,storeys:[],roof:null,solids:[]},isIn=(x,z)=>inR(H.inside,x,z);
 const extMat=(n,x,y,z)=>n.y>.5?'capE':n.y<-.5?'paint':isIn(x+n.x*.06,z+n.z*.06)?'paint':'render';
 const intMat=n=>n.y>.5?'capI':'paint';
 const stairY=(s,z)=>H.levels[s.s]+(H.levels[s.s+1]-H.levels[s.s])*Math.max(0,Math.min(1,(s.zb-z)/(s.zb-s.zt)));
 H.storeys.forEach((_,si)=>{
  const L=H.levels[si],N=H.levels[si+1],st={},solids=[];
  const attic=T&&si===2, topE=attic?tTop:()=>key==='detached'&&si===1?5.385:N, topI=attic?z=>Math.min(tUnder(z)+.02,8.05):()=>(key==='detached'&&si===1?5.26:N-.02);
  const cupboard=r=>T&&si===0&&r[0]>4.6&&r[1]>5.2&&r[2]<5.65&&r[3]<6.7;
  for(const mode of['full','cut']){
   const b=new Builder(),cut=mode==='cut'?L+CUT:1e9;const RM=H.rooms.filter(r=>r[2]===si).map(r=>[r[3],tintOf(r[0],r[4])]);b.tint=(x,z)=>{const r=RM.find(r=>inR(r[0],x,z));return r&&r[1]&&r[1].map(v=>v**1.8)};
   const EX=[...new Set(RM.flatMap(r=>r[0].flatMap(q=>[q[0],q[2]])))],EZ=[...new Set(RM.flatMap(r=>r[0].flatMap(q=>[q[1],q[3]])))];
   // cut long walls where the room beside them changes, so each room can have its own colour
   const cuts=r=>{const al=r[2]-r[0]>r[3]-r[1],a=al?r[0]:r[1],e=al?r[2]:r[3],o=[a];for(const v of(al?EX:EZ).slice().sort((p,q)=>p-q))if(v>o[o.length-1]+.03&&v<e-.03)o.push(v);o.push(e);return o.slice(1).map((v,i)=>al?[o[i],r[1],v,r[3]]:[r[0],o[i],r[2],v])};
   b.L=L;b.C=mode==='cut'?1e9:H.ceil[si];
   const skirt=r=>{if(attic&&(r[1]<2||r[3]>7.5)&&r[3]-r[1]<1)return;const t=.014,cx=(r[0]+r[2])/2,cz=(r[1]+r[3])/2,k=[isIn(r[0]-.05,cz)?t:0,isIn(cx,r[1]-.05)?t:0,isIn(r[2]+.05,cz)?t:0,isIn(cx,r[3]+.05)?t:0];const o=r[0]===0&&key==='x';b.box('lining',r[0]-(k[0]||-.001),L,r[1]-(k[1]||-.001),r[2]+(k[2]||-.001),L+.13,r[3]+(k[3]||-.001))};
   const seg=(r,y0,fn,mat)=>{ // wall piece with a top that may follow the roof
    const c0=Math.min(fn(r[1]),cut),c1=Math.min(fn(r[3]),cut),ks=new Set([r[1],r[3]]);let flat=Math.abs(c0-c1)<1e-3;
    if(attic||fn.slope){for(let z=Math.ceil(r[1]*10)/10;z<r[3];z+=.1)ks.add(z);if([...ks].some(z=>Math.abs(Math.min(fn(z),cut)-c0)>1e-3))flat=false}
    if(flat){if(c0>y0)b.box(mat,r[0],y0,r[1],r[2],c0,r[3]);return}
    const zs=[...ks].sort((a,b)=>a-b),p=zs.map(z=>[z,Math.min(fn(z),cut)]);const q=p.filter((v,i)=>!i||i===p.length-1||Math.abs((p[i+1][1]-v[1])*(v[0]-p[i-1][0])-(v[1]-p[i-1][1])*(p[i+1][0]-v[0]))>1e-6);
    b.prism(mat,[[r[1],y0],[r[3],y0],...q.reverse()],r[0],r[2],'x')};
   const base=si?L-.03:-.7;
   for(const r of WALLS[H.walls[si][0]]){for(const q of cuts(r))seg(q,base,topE,extMat);skirt(r);if(mode==='full')solids.push([...r,99])}
   for(const r of WALLS[H.walls[si][1]]){
    if(cupboard(r)){const s=H.stairs[0],fn=z=>Math.min(topI(z),stairY(s,z)-.24);fn.slope=1;seg(r,L,fn,intMat);if(mode==='full')solids.push([...r,stairY(s,(r[1]+r[3])/2)-.2])}
    else{for(const q of cuts(r))seg(q,L,topI,intMat);skirt(r);if(mode==='full')solids.push([...r,99])}}
   // windows and outside doors
   for(const[x0,z0,x1,z1,sill,head,bars,kind]of H.win[si]||[]){
    const al=(x1-x0)>(z1-z0)||(kind==='front')||(kind==='arch');const s=L+sill,h=L+head;
    seg([x0,z0,x1,z1],base,()=>s,(n,x,y,z)=>n.y>.5?'sill':extMat(n,x,y,z));
    if(kind==='arch'){if(mode==='full'){const r=(x1-x0)/2,cx=(x0+x1)/2,sp=h-r,p=[[x0,sp]];for(let i=1;i<16;i++){const a=Math.PI-i*Math.PI/16;p.push([cx+r*Math.cos(a),sp+r*Math.sin(a)])}p.push([x1,sp],[x1,5.6],[x0,5.6]);b.prism(extMat,p,z0,z1,'z')}}
    else if(mode==='full'){const f=z=>topE(z);seg([x0,z0,x1,z1],h,f,extMat)}
    if(mode==='full')solids.push([x0,z0,x1,z1,99]);if(sill>.2)skirt([x0,z0,x1,z1]);
    // local frame: u along the opening, w across the wall, outer face at w=0
    const len=al?x1-x0:z1-z0,th=al?z1-z0:x1-x0,cx=(x0+x1)/2,cz=(z0+z1)/2,outPos=al?!isIn(cx,z1+.1):!isIn(x1+.1,cz);
    const rot=al?(outPos?0:Math.PI):(outPos?Math.PI/2:-Math.PI/2),ox=al?cx:(outPos?x1:x0),oz=al?(outPos?z1:z0):cz;
    b.at(ox,0,oz,rot,()=>{const F=.065,a=-len/2,e=len/2,w1=-.09,w0=-.16,top=Math.min(h,cut),bx=(m,u0,y0,u1,y1,d0=w0,d1=w1)=>b.box(m,u0,y0,d0,u1,Math.min(y1,cut),d1);
     const gl=kind==='obs'?'obs':'glass';
     if(sill>.1){b.box('sill',a-.05,s-.05,w1,e+.05,s,.05);b.box('white',a-.03,s-.01,-th-.03,e+.03,s+.02,w0)}
     if(kind.startsWith('front')){const d=kind==='front'?.98:len-.12,lo=kind!=='fronthi',dx=kind==='front'?a+.06:a+.06;bx('frame',a,s,a+.06,h);bx('frame',e-.06,s,e,h);bx('frame',a,h-.06,e,h);
      bx('unit',dx,s+.02,dx+d,h-.06,-.15,-.1);for(let i=0;i<3;i++){const y=s+.45+i*.52;bx('glass',dx+d/2-.13,y,dx+d/2+.13,y+(i===1?.42:.3),-.155,-.095);bx('frame',dx+d/2-.16,y-.03,dx+d/2+.16,y,-.155,-.09);bx('frame',dx+d/2-.16,y+(i===1?.42:.3),dx+d/2+.16,y+(i===1?.45:.33),-.155,-.09);}
      const kx=lo?dx+d-.1:dx+.1;if(s+1.35<cut+.1)bx('steel',kx-.015,s+.75,kx+.015,s+1.3,-.1,-.05);if(kind==='front'){bx('frame',dx+d,s,dx+d+.06,h);bx('glass',dx+d+.06,s+.1,e-.06,h-.06,-.13,-.12);bx('frame',dx+d,s,e,s+.1)}return}
     if(kind==='arch'){const r=len/2,sp=h-r;bx('frame',a,s,a+F,sp);bx('frame',e-F,s,e,sp);bx('frame',a,s,e,s+F);bx('glass',a+F,s+F,e-F,sp,-.13,-.12);
      if(mode==='full'){const o=[],i2=[],g=[];for(let i=0;i<=18;i++){const t=i*Math.PI/18;o.push([r*Math.cos(t),sp+r*Math.sin(t)]);i2.unshift([(r-F)*Math.cos(t),sp+(r-F)*Math.sin(t)]);g.push([(r-F)*Math.cos(t),sp+(r-F)*Math.sin(t)])}b.prism('frame',[...o,...i2],w0,w1,'z');b.prism('glass',g,-.13,-.12,'z')}return}
     bx('frame',a,s,a+F,h);bx('frame',e-F,s,e,h);bx('frame',a,s,e,s+F);bx('frame',a,h-F,e,h);bx(gl,a+F,s+F,e-F,h-F,-.13,-.12);
     for(let i=1;i<bars;i++){const u=a+len*i/bars;bx('frame',u-(kind==='french'?.09:.04),s,u+(kind==='french'?.09:.04),h)}
     if(kind==='sash')bx('frame',a,s+(h-s)*.48,e,s+(h-s)*.48+.06);
     if(kind==='french'){bx('frame',a,s,e,s+.2);bx('frame',a,s+.7,e,s+.8);bx('frame',a,s,a+.13,h);bx('frame',e-.13,s,e,h)}
    })}
   // inside doors
   for(const[x0,z0,x1,z1,hg,dir,deg]of H.door[si]||[]){
    const al=(x1-x0)>(z1-z0),head=Math.min(2.06,(attic?topI((z0+z1)/2)-L:9)-.05),h=L+head,len=al?x1-x0:z1-z0;
    if(mode==='full'){const fn=T&&si===0&&x0===4.67?(()=>{const f=z=>stairY(H.stairs[0],z)-.24;f.slope=1;return f})():topI;const lh=fn.slope?fn(z1)-L-.02:head;if(!fn.slope)seg([x0,z0,x1,z1],h,fn,intMat);b._lh=fn.slope?1.35:0}
    const hh=b._lh||head;b._lh=0;const tp=Math.min(L+hh,cut);
    if(al){b.box('lining',x0-.0,L,z0-.012,x0+.03,tp,z1+.012);b.box('lining',x1-.03,L,z0-.012,x1,tp,z1+.012);if(tp<cut)b.box('lining',x0,tp-.03,z0-.012,x1,tp,z1+.012)}
    else{b.box('lining',x0-.012,L,z0,x1+.012,tp,z0+.03);b.box('lining',x0-.012,L,z1-.03,x1+.012,tp,z1);if(tp<cut)b.box('lining',x0-.012,tp-.03,z0,x1+.012,tp,z1)}
    const s=hg==='lo'?1:-1,hx=al?(hg==='lo'?x0+.03:x1-.03):(dir>0?x1:x0),hz=al?(dir>0?z1:z0):(hg==='lo'?z0+.03:z1-.03);
    const a=deg*Math.PI/180,cl=al?[s,0]:[0,s],dv=al?[0,dir]:[dir,0],vx=cl[0]*Math.cos(a)+dv[0]*Math.sin(a),vz=cl[1]*Math.cos(a)+dv[1]*Math.sin(a);
    b.at(hx,L,hz,Math.atan2(-vz,vx),()=>{const w=len-.07,t=tp-L-.035;b.box('door',0,.01,-.02,w,t,.02);if(t>1.1)for(const q of[-1,1]){b.box('steel',w-.15,1,q>0?.02:-.05,w-.04,1.02,q>0?.05:-.02)}})}
   st[mode]=b.group();if(mode==='full'&&!attic)st.full.add(shade(H,si,[],H.holes[si+1]||[],H.ceil[si]-.012));
  }
  // floor slab (its underside is the ceiling below), finishes, stairs
  const b=new Builder(),holes=H.holes[si]||[],y0=si?H.ceil[si-1]:-.3;
  for(const r of subAll(H.inside.map(r=>r),holes))b.box(n=>n.y>.5?'oak':'ceil',r[0],y0,r[1],r[2],L,r[3]);
  if(si&&!T){b.box('ceil',4.29,y0,8.79,6.39,L,8.8)}
  for(const[n,ar,s,rs,f]of H.rooms)if(s===si&&f!=='oak')for(const r of rs)b.quad(f,V(r[0],L+.006,r[1]),V(r[2],L+.006,r[1]),V(r[2],L+.006,r[3]),V(r[0],L+.006,r[3]),V(0,1,0));
  st.slab=b.group();
  const c=new Builder();
  for(const s of H.stairs)if(s.s===si){const y=k=>L+(N-L)*k/s.n,g=(s.zb-s.zt)/(s.n-1),p=[];for(let k=0;k<s.n;k++){const z=s.zb-g*k;p.push([z,y(k)],[z,y(k+1)-(k===s.n-1?.01:0)])}
    p.push([s.zt,y(s.n)-.3],[s.zb-g*1.2,L],[s.zb,L]);const pp=p.filter((v,i)=>!i||Math.hypot(v[0]-p[i-1][0],v[1]-p[i-1][1])>1e-4);pp.pop();c.prism('white',pp,s.x0,s.x1,'x');
    for(let k=1;k<s.n;k++){const z=s.zb-g*(k-1);c.box('oak',s.x0,y(k),z-g,s.x1,y(k)+.022,z+.02)}
    if(!(T&&si===1)){const rx=s.open==='x1'?s.x1-.03:s.x0+.03,cup=T&&s.x0<5;const kmax=cup||T?6:9;for(let k=1;k<=kmax;k++){const z=s.zb-g*(k-.5);c.box('white',rx-.015,y(k),z-.015,rx+.015,y(k)+.9,z+.015)}
     c.box('oak',rx-.045,L,s.zb-.02,rx+.045,L+1.12,s.zb+.07);const zA=s.zb,zB=s.zb-g*kmax,yA=L+1.02,yB=y(kmax)+1.02;c.prism('oak',[[zA,yA],[zB,yB],[zB,yB+.06],[zA,yA+.06]],rx-.03,rx+.03,'x')}
   }
  for(const[s,ax,az,bx,bz]of H.guards)if(s===si){const len=Math.hypot(bx-ax,bz-az),n=Math.round(len/.12);for(let i=0;i<=n;i++){const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n,k=i%n?.014:.04;c.box(i%n?'white':'oak',x-k,L,z-k,x+k,L+(i%n?.95:1.05),z+k)}c.box('oak',Math.min(ax,bx)-.03,L+.95,Math.min(az,bz)-.03,Math.max(ax,bx)+.03,L+1,Math.max(az,bz)+.03);if(1)solids.push([Math.min(ax,bx)-.03,Math.min(az,bz)-.03,Math.max(ax,bx)+.03,Math.max(az,bz)+.03,99])}
  const FN={s:0,e:Math.PI/2,n:Math.PI,w:-Math.PI/2};
  st.furnRects=[];
  for(const[s,ty,x0,z0,x1,z1,fc,opt]of H.furn)if(s===si){const al=fc==='s'||fc==='n',w=al?x1-x0:z1-z0,d=al?z1-z0:x1-x0;c.at((x0+x1)/2,L,(z0+z1)/2,FN[fc],()=>FURN[ty](c,w,d,opt||''));if(ty!=='rug'){st.furnRects.push([x0,z0,x1,z1]);solids.push([x0,z0,x1,z1,99,1])}}
  st.furn=c.group();st.furn.add(shade(H,si,st.furnRects,holes));
  st.solids=solids;out.storeys.push(st)});
 out.roof=(T?roofT:roofD)(H).group();
 out.extra=(T?extraT:extraD)().group();
 out.stairY=stairY;return out;
}
/* soft shading where walls and furniture meet the floor */
function shade(H,si,furn,holes,yy){const X0=-.5,Z0=-4.2,W=18,D=15.4,K=36,c=document.createElement('canvas');c.width=W*K;c.height=D*K;const g=c.getContext('2d');
 const ds=(rs,bl,a)=>{g.shadowColor=`rgba(45,34,22,${a})`;g.shadowBlur=bl*K;g.shadowOffsetX=5000;g.fillStyle='#000';for(const r of rs)g.fillRect((r[0]-X0)*K-5000,(r[1]-Z0)*K,(r[2]-r[0])*K,(r[3]-r[1])*K)};
 ds(H.walls[si].flatMap(k=>WALLS[k]),yy?.9:.7,yy?.3:.42);ds(furn,.28,.6);
 const t=new THREE.CanvasTexture(c),P=[],U=[],N=[],y=yy||H.levels[si]+.014;for(const r of subAll(yy&&H.levels.length===3&&H.ceil.length===2&&si===1?H.inside.filter(q=>q[3]<10):H.inside,holes))for(const[i,k]of[[0,1],[0,3],[2,3],[0,1],[2,3],[2,1]]){P.push(r[i],y,r[k]);N.push(0,1,0);U.push((r[i]-X0)/W,1-(r[k]-Z0)/D)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
 const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));m.renderOrder=1;return m}
/* ---------- roofs ---------- */
function slopes(b,R,c,half,s,e0,e1,axis,th,holes=[],mat='slate'){ // ridge height R at c; holes: [e0,e1,side,d0,d1]
 for(const side of[-1,1]){const hs=holes.filter(h=>h[2]===side),es=[...new Set([e0,e1,...hs.flatMap(h=>[h[0],h[1]])])].sort((a,b)=>a-b);
  for(let i=0;i<es.length-1;i++){const h=hs.find(h=>h[0]<=es[i]+1e-6&&h[1]>=es[i+1]-1e-6),ds=h?[[0,h[3]],[h[4],half]]:[[0,half]];
   for(const[a,z]of ds)b.prism(mat,[[c+side*a,R-s*a],[c+side*z,R-s*z],[c+side*z,R-s*z-th],[c+side*a,R-s*a-th]],es[i],es[i+1],axis)}}}
function roofT(H){const b=new Builder(),R=9.536;
 const lights=[[1.72,2.67,1,1.3,2.28],[7.15,8.09,1,1.3,2.28],[14.3,15.25,1,1.3,2.28],[2.43,3.03,-1,1.22,1.95],[7.93,8.53,-1,1.22,1.95],[14.92,15.5,-1,1.22,1.95]];
 lights[4]=[7.92+.04,8.54,-1,1.22,1.95];
 slopes(b,R,4.7,4.92,SL,-.2,17.2,'x',.15,lights);slopes(b,R-.15,4.7,4.4,SL,.4,16.6,'x',.346,lights,'ceil');
 for(const[a,c]of[[.41,5.6],[5.91,11.08],[11.39,16.6]])b.box('ceil',a,8.037,3.42,c,8.057,5.98);
 for(const[a,c,s,d0,d1]of lights){const f=.07,pt=(d,up)=>[4.7+s*d,R-SL*d+up];const strip=(m,x0,x1,p,q,u0,u1)=>b.prism(m,[pt(p,u0),pt(q,u0),pt(q,u1),pt(p,u1)],x0,x1,'x');
  strip('frame',a-.04,a+f,d0-.04,d1+.04,-.05,.09);strip('frame',c-f,c+.04,d0-.04,d1+.04,-.05,.09);strip('frame',a,c,d0-.04,d0+f,-.05,.09);strip('frame',a,c,d1-f,d1+.04,-.05,.09);strip('glass',a+f,c-f,d0+f,d1-f,.03,.04)}
 b.box('slate',-.2,R-.06,4.6,17.2,R+.03,4.8);
 for(const s of[-1,1]){const z=4.7+s*4.92;b.box('black',-.2,R-SL*4.92-.13,z-.06,17.2,R-SL*4.92+.0,z+.06)}
 for(const x of[.15,5.75,11.24,16.85])for(const z of[9.46,-.05])if(!(z>9&&(x===5.75||x===11.24)))b.box('black',x-.035,-.1,z-.035,x+.035,5.7,z+.035);
 return b}
function roofD(H){const b=new Builder();const c=new Builder();
 // main roof, held back over the front nook so it does not cut into the room
 slopes(b,9.063,4.6,4.72,.767,-.05,4.2,'x',.15);slopes(b,9.063,4.6,4.3,.767,4.2,6.5,'x',.15);slopes(b,9.063,4.6,4.72,.767,6.5,10.75,'x',.15);
 b.prism('slate',[[-.12,5.443],[.3,5.765],[.3,5.615],[-.12,5.293]],4.2,6.5,'x');
 slopes(b,7.71,7.85,2.95,.767,-3.86,3,'z',.15);slopes(b,7.04,5.35,1.55,1,7,10.89,'z',.15);
 const top=z=>8.95-.767*Math.abs(z-4.6);
 for(const[a,e]of[[0,.4],[10.3,10.7]])b.prism((n)=>'render',[[0,5.385],[9.2,5.385],[9.2,top(9.2)],[4.6,8.95],[0,top(0)]],a,e,'x');
 b.prism('render',[[5,5.385],[10.7,5.385],[10.7,5.41],[7.85,7.6],[5,5.41]],-3.76,-3.36,'z');
 b.prism('render',[[3.91,5.55],[4.8,5.55],[5.9,5.55],[6.79,5.55],[5.35,6.93]],10.39,10.79,'z');b.box('render',3.91,5.385,10.41,4.8,5.6,10.79);b.box('render',5.9,5.385,10.41,6.79,5.6,10.79);
 b.box('render',3.91,5.385,9.2,4.29,5.5,10.41);b.box('render',6.41,5.385,9.2,6.79,5.5,10.41);
 for(const r of[[.4,.4,10.3,8.8],[5.4,-3.35,10.3,.4]])b.box('ceil',r[0],5.25,r[1],r[2],5.27,r[3]);b.box('ceil',4.29,5.56,8.8,6.41,5.58,10.41);b.box('paint',4.29,5.25,8.78,6.41,5.58,8.8);
 for(const x of[4.29,6.39])b.box('paint',x-.01,5.25,8.8,x+.01,5.58,10.41);
 b.box('black',-.05,5.36,-.17,5,5.47,-.07);b.box('black',-.05,5.36,9.27,3.86,5.47,9.37);b.box('black',6.84,5.36,9.27,10.75,5.47,9.37);b.box('black',4.88,5.36,-3.86,4.96,5.46,-.05);b.box('black',10.74,5.36,-3.86,10.82,5.46,.1);
 b.box('slate',-.05,9.0,4.5,10.75,9.09,4.7);return b}
/* outside pieces that stay with the house */
function extraD(){const b=new Builder();for(let i=0;i<14;i++){const w=i%2?.5:.32,y=.0+i*.38;for(const s of[0,1]){const x0=s?10.7-w:-.03,x1=s?10.73:w;b.box('stone',x0,y,9.0,x1,y+.36,9.24);b.box('stone',s?10.5:-.03,y,9.2-(i%2?.32:.5),s?10.73:.2,y+.36,9.24)}}b.box('conc',4.2,-.12,10.8,6.5,-.02,11.9);b.box('conc',1,-.12,-3.3,4.95,-.03,-.02);return b}
function extraT(){const b=new Builder();for(const[a,c]of[[3.49,3.77],[4.82,5.57],[8.99,9.26],[10.32,11.08],[11.32,12.22],[13.26,13.46]])b.box('larch',a,-.1,9.41,c,2.34,9.5);for(const[a,c]of[[3.77,4.82],[9.26,10.32],[12.22,13.26]])b.box('larch',a,2.08,9.41,c,2.34,9.5);
 for(const[a,c]of[[3.3,3.49],[5.57,5.82],[8.77,8.99],[11.08,11.32],[13.46,13.71]])b.box('zinc',a,-.5,9.41,c,2.34,9.85);b.box('zinc',3.25,2.34,9.41,5.87,2.64,9.9);b.box('zinc',8.72,2.34,9.41,13.76,2.64,9.9);
 for(const[a,c]of[[1.0,3],[6.5,8.5],[14,16]])b.box('conc',a,-.12,-1.6,c,-.03,0);for(const[a,c]of[[3.5,5.6],[9,11.05],[11.35,13.45]])b.box('conc',a,-.12,9.41,c,-.02,10.6);
 for(const x of[5.75,11.24])b.box('fence',x-.03,-.5,-2.4,x+.03,1.7,-.02);return b}
/* ---------- furniture: local x is width, back at -d/2, front at +d/2 ---------- */
const FURN={
 sofa(b,w,d){b.soft('sofa',-w/2,.08,-d/2,w/2,.4,d/2,.05);b.soft('sofa',-w/2,.2,-d/2,w/2,.82,-d/2+.22,.08);for(const s of[-1,1])b.soft('sofa',s<0?-w/2:w/2-.18,.1,-d/2,s<0?-w/2+.18:w/2,.6,d/2,.06);const n=w>1.6?3:2,iw=(w-.38)/n;for(let i=0;i<n;i++){const x=-w/2+.19+i*iw;b.soft('cush',x+.01,.38,-d/2+.2,x+iw-.01,.53,d/2+.01,.05);b.soft('cush',x+.02,.5,-d/2+.16,x+iw-.02,.88,-d/2+.34,.07)}b.soft('throw',-w/2+.22,.54,-d/2+.3,-w/2+.6,.84,-d/2+.44,.06)},
 arm(b,w,d){w=Math.min(w,.8);b.soft('throw',-w/2,.12,-d/2,w/2,.42,d/2,.06);b.soft('throw',-w/2,.3,-d/2,w/2,.9,-d/2+.18,.08);for(const s of[-1,1])b.soft('throw',s<0?-w/2:w/2-.13,.2,-d/2,s<0?-w/2+.13:w/2,.62,d/2,.05)},
 coffee(b,w,d){b.soft('wood',-w/2,.34,-d/2,w/2,.39,d/2,.02);for(const x of[-1,1])for(const z of[-1,1])b.box('dark',x*(w/2-.07)-.02,0,z*(d/2-.07)-.02,x*(w/2-.07)+.02,.34,z*(d/2-.07)+.02);b.box('book2',-.12,.39,-.09,.12,.42,.08);b.box('book',-.1,.42,-.08,.1,.445,.07)},
 tv(b,w,d){b.box('wood',-w/2,.12,-d/2,w/2,.5,d/2);b.box('dark',-w/2+.1,0,-d/2+.05,w/2-.1,.12,d/2-.05);const s=Math.min(w*.46,.62);b.box('screen',-s,.6,-.03,s,.6+s*1.13,.01);b.box('black',-.15,.5,-.06,.15,.52,.06);b.box('black',-.03,.5,-.02,.03,.62,.0)},
 rug(b,w,d){b.soft('rug',-w/2,.004,-d/2,w/2,.024,d/2,.008)},
 chair(b){b.soft('wood',-.21,.43,-.2,.21,.47,.2,.015);b.soft('wood',-.21,.62,-.22,.21,.88,-.19,.015);for(const x of[-1,1]){b.box('dark',x*.19-.015,0,.16,x*.19+.015,.44,.19);b.box('dark',x*.19-.015,0,-.22,x*.19+.015,.85,-.19)}},
 table(b,w,d,o){b.soft('wood',-w/2,.71,-d/2,w/2,.75,d/2,.015);for(const x of[-1,1])for(const z of[-1,1])b.box('wood',x*(w/2-.08)-.035,0,z*(d/2-.08)-.035,x*(w/2-.08)+.035,.71,z*(d/2-.08)+.035);const n=+o||2;for(let i=0;i<n;i++){const x=-w/2+w*(i+.5)/n;b.at(x,0,-d/2-.16,0,()=>FURN.chair(b));b.at(x,0,d/2+.16,Math.PI,()=>FURN.chair(b))}b.cyl('pot',0,.75,0,.07,.16,.09);for(let i=0;i<6;i++)b.geo('leaf',new THREE.IcosahedronGeometry(.06,1),Math.cos(i)*.06,.95+(i%3)*.05,Math.sin(i)*.06)},
 counter(b,w,d,o){const L=o.includes('low');b.box('black',-w/2,0,-d/2,w/2,.1,d/2-.05);b.box('unit',-w/2,.1,-d/2,w/2,.87,d/2-.025);const n=Math.max(1,Math.round(w/.6)),m=w/n;for(let i=0;i<n;i++){const x=-w/2+i*m;const wm=o.includes('washer')&&i<2;b.box(wm?'white':'unit',x+.006,.12,d/2-.025,x+m-.006,.86,d/2-.004);if(wm)b.at(x+m/2,.48,d/2,0,()=>{b.geo('black',new THREE.TorusGeometry(.16,.03,8,24),0,0,0);b.geo('screen',new THREE.CircleGeometry(.15,24),0,0,.005)});else b.box('steel',x+m/2-.08,.79,d/2-.004,x+m/2+.08,.805,d/2+.018)}
  b.box('top',-w/2,.87,-d/2,w/2,.91,d/2);if(!L)b.box('top',-w/2,.91,-d/2,w/2,1,-d/2+.012);
  if(o.includes('sink')){b.box('steel',-.3,.905,-d/2+.12,.3,.914,d/2-.1);b.box('screen',-.24,.912,-d/2+.16,.24,.916,d/2-.15);b.box('steel',-.015,.91,-d/2+.06,.015,1.16,-d/2+.09);b.box('steel',-.015,1.14,-d/2+.06,.015,1.165,-d/2+.25)}
  if(o.includes('hob')){const x=o.includes('sink')?w/2-.9:0;b.box('screen',x-.29,.91,-d/2+.08,x+.29,.918,d/2-.08);for(const[a,c]of[[-.14,-.1],[.14,-.1],[-.14,.12],[.14,.12]])b.geo('steel',new THREE.TorusGeometry(.07,.004,6,20).rotateX(Math.PI/2),x+a,.92,c)}
  if(o.includes('tall')){const x=-w/2;b.box('unit',x,.1,-d/2,x+.6,2.12,d/2-.02);b.box('unit',x+.006,.12,d/2-.02,x+.594,1.2,d/2);b.box('unit',x+.006,1.21,d/2-.02,x+.594,2.11,d/2);b.box('steel',x+.05,.9,d/2,x+.065,1.15,d/2+.025);b.box('steel',x+.05,1.27,d/2,x+.065,1.55,d/2+.025)}},
 island(b,w,d){b.box('black',-w/2+.05,0,-d/2+.05,w/2-.05,.1,d/2-.05);b.box('unit',-w/2,.1,-d/2+.02,w/2,.87,d/2-.25);b.box('top',-w/2-.02,.87,-d/2,w/2+.02,.92,d/2);for(let i=0;i<3;i++){const x=-w/2+w*(i+.5)/3;b.cyl('wood',x,.62,d/2+.02,.16,.05);b.cyl('dark',x,0,d/2+.02,.025,.62);b.cyl('dark',x,0,d/2+.02,.15,.02)}b.cyl('pot',-.3,.92,0,.13,.07,.17);for(let i=0;i<4;i++)b.geo(i%2?'throw':'leaf',new THREE.IcosahedronGeometry(.045,1),-.3+Math.cos(i*1.6)*.07,1.0,Math.sin(i*1.6)*.07)},
 bed(b,w,d){b.box('head',-w/2,.1,-d/2,w/2,.34,d/2);b.soft('head',-w/2-.02,.1,-d/2,w/2+.02,1.05,-d/2+.09,.03);b.soft('linen',-w/2+.01,.32,-d/2+.08,w/2-.01,.54,d/2-.01,.05);b.soft('duvet',-w/2-.02,.36,-d/2+.6,w/2+.02,.6,d/2+.015,.06);b.soft('throw',-w/2-.03,.38,d/2-.6,w/2+.03,.62,d/2-.2,.05);const n=w>1.1?2:1,pw=(w-.12)/n;for(let i=0;i<n;i++){const x=-w/2+.06+i*pw;b.soft('linen',x+.03,.52,-d/2+.12,x+pw-.03,.67,-d/2+.52,.07)}},
 side(b,w,d){b.box('wood',-w/2,.12,-d/2,w/2,.48,d/2);b.box('dark',-w/2+.03,0,-d/2+.03,w/2-.03,.12,d/2-.03);b.box('steel',-.05,.31,d/2,.05,.325,d/2+.015);b.cyl('pot',0,.48,0,.05,.16);b.cyl('linen',0,.64,0,.12,.17,.085)},
 robe(b,w,d){b.box('white',-w/2,0,-d/2,w/2,2.2,d/2-.02);const n=Math.round(w/.55),m=w/n;for(let i=0;i<n;i++){const x=-w/2+i*m;b.box('door',x+.005,.06,d/2-.02,x+m-.005,2.18,d/2);b.box('steel',x+(i%2?.05:m-.06),.95,d/2,x+(i%2?.06:m-.05),1.25,d/2+.025)}},
 shelf(b,w,d){b.box('wood',-w/2,0,-d/2,-w/2+.03,1.9,d/2);b.box('wood',w/2-.03,0,-d/2,w/2,1.9,d/2);for(let i=0;i<6;i++){const y=.05+i*.366;b.box('wood',-w/2,y,-d/2,w/2,y+.025,d/2);if(i<5){let x=-w/2+.05;const e=w/2-.1-(i*.37%.5);while(x<e){const t=.025+((x*97+i*13)%1+1)%1*.03;b.box(['book','book2','linen','unit'][Math.floor(Math.abs(x*53+i*7))%4],x,y+.025,-d/2+.02,x+t,y+.22+t,Math.min(d/2-.04,-d/2+.2));x+=t+.003}}}},
 desk(b,w,d){b.box('wood',-w/2,.7,-d/2,w/2,.74,d/2);for(const x of[-1,1])b.box('dark',x*(w/2-.05)-.02,0,-d/2+.04,x*(w/2-.05)+.02,.7,d/2-.04);b.box('screen',-.28,.86,-d/2+.12,.28,1.2,-d/2+.14);b.box('black',-.02,.74,-d/2+.1,.02,.9,-d/2+.13);b.at(0,0,d/2+.2,Math.PI,()=>FURN.chair(b))},
 toilet(b,w,d){b.soft('ceramic',-.18,.38,-d/2,.18,.8,-d/2+.17,.03);b.soft('ceramic',-.17,.1,-d/2+.12,.17,.4,d/2-.03,.11);b.soft('white',-.18,.39,-d/2+.15,.18,.43,d/2,.02)},
 basin(b,w,d){b.box('wood',-w/2+.02,.35,-d/2,w/2-.02,.78,d/2-.02);b.soft('ceramic',-w/2,.77,-d/2,w/2,.88,d/2,.025);b.soft('water',-w/2+.06,.865,-d/2+.1,w/2-.06,.885,d/2-.04,.01);b.box('steel',-.012,.88,-d/2+.04,.012,1.0,-d/2+.065);b.box('steel',-.012,.985,-d/2+.04,.012,1.0,-d/2+.16)},
 shower(b,w,d){b.box('ceramic',-w/2,0,-d/2,w/2,.06,d/2);b.box('glass',-w/2,.06,d/2-.015,w/2,1.95,d/2-.005);b.box('steel',-w/2,1.94,d/2-.02,w/2,1.965,d/2);b.box('steel',-.012,.9,-d/2+.02,.012,2,-d/2+.045);b.box('steel',-.012,1.99,-d/2+.02,.012,2.01,-d/2+.3);b.cyl('steel',0,1.97,-d/2+.3,.1,.02)},
 bath(b,w,d){b.box('white',-w/2,0,-d/2,w/2,.5,d/2);b.soft('ceramic',-w/2,.49,-d/2,w/2,.56,d/2,.02);b.soft('water',-w/2+.09,.545,-d/2+.08,w/2-.09,.566,d/2-.08,.01);b.box('steel',-w/2+.06,.56,-.02,-w/2+.09,.72,.02);b.box('steel',-w/2+.06,.7,-.02,-w/2+.22,.72,.02)},
 boxing(b,w,d){b.box('paint',-w/2,0,-d/2,w/2,1.05,d/2);b.box('white',-w/2,1.05,-d/2,w/2,1.075,d/2)},
 boxes(b,w,d){let x=-w/2;const S=[[.5,.36],[.42,.3],[.46,.4]];for(let i=0;x<w/2-.3;i++){const[q,h]=S[i%3],e=Math.min(q,w/2-x);b.box(i%2?'card':'linen',x,0,-d/2,x+e,h,d/2-.05);b.box(i%2?'book2':'card',x+.04,h,-d/2+.03,x+e-.05,h+.28,d/2-.1);x+=e+.05}},
 cyl(b,w,d){b.cyl('pot',0,.05,0,.26,1.5);b.cyl('steel',.0,1.55,0,.03,.4)},
 plant(b,w,d){b.cyl('pot',0,0,0,.13,.32,.17);b.cyl('trunk',0,.3,0,.02,.5);for(let i=0;i<11;i++){const a=i*2.4,r=.06+.02*i;b.geo('leaf',new THREE.IcosahedronGeometry(.13,1),Math.cos(a)*r,.7+i*.055,Math.sin(a)*r)}}
};

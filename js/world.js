const W=(()=>{const T=THREE,R=new T.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true});
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.5,8000);scene.background=new T.Color();scene.fog=new T.Fog(0,200,3000);
const hemi=new T.HemisphereLight(0xffffff,0x224466,.7),sun=new T.DirectionalLight(0xffffff,.8);sun.position.set(300,400,-500);scene.add(hemi,sun);
const resize=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',resize);resize();
const M=(c,e={})=>new T.MeshPhongMaterial({color:c,...e}),geo=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.5,.5,1,16),ball=new T.SphereGeometry(.5,10,8);
const add=(p,g,m,sx,sy,sz,x,y,z)=>{const o=new T.Mesh(g,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);p.add(o);return o};
const sg=new T.PlaneGeometry(1600,1600,80,80);sg.rotateX(-Math.PI/2);const sea=new T.Mesh(sg,M(0x0e5a8a,{shininess:120,specular:0x99bbcc,flatShading:true}));scene.add(sea);
const wave=(x,z,t,a)=>(Math.sin(x*.05+t*1.3)+Math.sin(z*.08+t)+Math.sin((x+z)*.11+t*2)*.5)*a;
function ocean(x,z,t,a){sea.position.set(Math.round(x/20)*20,0,Math.round(z/20)*20);const p=sg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,wave(p.getX(i)+sea.position.x,p.getZ(i)+sea.position.z,t,a));p.needsUpdate=true}
const glass=new T.MeshBasicMaterial({color:0x26485f}),red=M(0xb3261e),white=M(0xffffff),orange=M(0xff7a1a),dark=M(0x222222);
function ship(s){const g=new T.Group(),hullM=M(s.color),L=s.len,B=s.wid;
const shape=new T.Shape();shape.moveTo(-B/2,-L/2);shape.lineTo(B/2,-L/2);shape.lineTo(B/2,L*.25);shape.quadraticCurveTo(B/2,L*.42,0,L/2);shape.quadraticCurveTo(-B/2,L*.42,-B/2,L*.25);
const hg=new T.ExtrudeGeometry(shape,{depth:6,bevelEnabled:false});hg.rotateX(-Math.PI/2);
const hull=new T.Mesh(hg,hullM);hull.position.y=-1;g.add(hull);const keel=new T.Mesh(hg,red);keel.scale.set(1.01,.25,1.005);keel.position.y=-1.2;g.add(keel);
const decks=2+SHIPS.indexOf(s);for(let i=0;i<decks;i++){const w=B*(.92-i*.05),l=L*(.68-i*.06),y=6+i*2.4;add(g,geo,white,w,2.1,l,0,y,3);add(g,geo,glass,w+.2,.8,l-2,0,y+.1,3);add(g,geo,white,w+1.2,.2,l+1,0,y+1.2,3);for(let z=-l/2+2;z<l/2;z+=4)add(g,geo,white,w+.4,2.1,.4,0,y,3+z)}
const top=5+decks*2.4;add(g,geo,white,B*.95,2,6,0,top+1,3-L*.22);add(g,geo,glass,B*.97,.8,6.2,0,top+1.2,3-L*.22);
add(g,cyl,dark,.3,8,.3,0,top+6,3-L*.22);const radar=add(g,geo,white,4,.3,.6,0,top+9,3-L*.22);
for(let i=0;i<s.fun;i++){const z=L*.04+i*7;add(g,cyl,orange,4,7,5,0,top+3,z);add(g,cyl,dark,4.1,1.5,5.1,0,top+6.6,z)}
for(let z=-L*.25;z<L*.3;z+=8)for(const x of[-B/2,B/2])add(g,ball,orange,1.8,1.6,5,x,6,z);
const lamps=new T.MeshBasicMaterial({color:0xffdd88});g.lamps=[];for(let z=-L*.45;z<L*.4;z+=5)for(const x of[-B/2,B/2])g.lamps.push(add(g,ball,lamps,.5,.5,.5,x,5.6,z));
const c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d');x.fillStyle='#e8bd63';x.font='bold 46px Georgia';x.textAlign='center';x.fillText(s.name,256,48);
const nm=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true});for(const d of[-1,1]){const n=new T.Mesh(new T.PlaneGeometry(24,3),nm);n.position.set(d*(B/2+.1),3,0);n.rotation.y=d*Math.PI/2;g.add(n)}
g.radar=radar;g.top=top;return g}
const port=new T.Group();add(port,cyl,M(0xd9c38f),120,6,120,0,0,-95);add(port,geo,M(0x777b80),14,3,90,28,1.5,-5);
for(let i=0;i<26;i++){const h=8+Math.random()*30;add(port,geo,M([0xeeeeee,0xc96f4a,0x8fb3c9][i%3]),9,h,9,(i%7-3)*13,3+h/2,-120+(i/7|0)*13)}
add(port,cyl,red,7,30,7,48,18,-60);add(port,ball,new T.MeshBasicMaterial({color:0xffee99}),8,8,8,48,36,-60);
const beacon=add(port,cyl,new T.MeshBasicMaterial({color:0x3ee08f,transparent:true,opacity:.35}),24,60,24,0,30,45);scene.add(port);
for(let i=0;i<14;i++){const a=i*2.4,r=900+i*110;add(scene,ball,M(0x3f7a45),180,50+i*4,140,Math.sin(a)*r,0,Math.cos(a)*r)}
const clouds=new T.Group();for(let i=0;i<90;i++)add(clouds,ball,white,60+Math.random()*120,25,60,Math.random()*4000-2000,250+Math.random()*120,Math.random()*4000-2000);scene.add(clouds);
const pool=(n,m,s)=>Array.from({length:n},()=>add(scene,ball,m,s,s,s,0,-99,0));
const foam=pool(120,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6}),3),smoke=pool(40,new T.MeshBasicMaterial({color:0x999999,transparent:true,opacity:.35}),3);
const rg=new T.BufferGeometry(),rp=new Float32Array(3600).map(()=>Math.random()*200-100);rg.setAttribute('position',new T.BufferAttribute(rp,3));const rain=new T.Points(rg,new T.PointsMaterial({color:0xddeeff,size:.8}));scene.add(rain);
const inside=new T.Group();inside.position.y=2000;scene.add(inside);let npcs=[];
function room(name){inside.clear();npcs=[];const [floor,col,n,w,h]=ROOMS[name],m=M(col),f=M(floor);add(inside,geo,f,40,1,40,0,-.5,0);
for(const [x,z,a,b] of[[0,-20,40,1],[-20,0,1,40],[20,0,1,40]])add(inside,geo,M(0xcbbfa8),a,10,b,x,5,z);
const cols=Math.ceil(Math.sqrt(n));for(let i=0;i<n;i++){const x=(i%cols-(cols-1)/2)*(32/cols),z=(Math.floor(i/cols)-(cols-1)/2)*(28/cols)-3;add(inside,name=='Engine Room'||name=='Restaurant'||name=='Casino'?cyl:geo,m,w,h,w,x,h/2,z);if(name=='Hotel'||name=='VIP')add(inside,geo,white,w,.5,1,x,h+.2,z-w/2)}
if(name=='Pool')add(inside,geo,M(0x1fa6e0),14,.3,10,0,.2,2);if(name=='Cinema'||name=='Bridge')add(inside,geo,glass,24,6,.3,0,5,-19.3);
if(name!='Engine Room')for(let i=0;i<6;i++){const p=new T.Group();add(p,cyl,M(Math.random()*0xffffff),1,2,1,0,1,0);add(p,ball,M(0xe0ac7e),1,1,1,0,2.5,0);p.phase=i*1.7;inside.add(p);npcs.push(p)}}
return{T,R,scene,cam,hemi,sun,sea,ocean,wave,ship,port,beacon,clouds,foam,smoke,rain,rg,inside,room,get npcs(){return npcs}}})();

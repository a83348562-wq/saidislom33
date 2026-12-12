const $=q=>document.querySelector(q),KEY='oe-save',money=n=>'$'+Math.round(n).toLocaleString('en-US'),clean=v=>String(v).replace(/[<>&"]/g,'');
const fresh=()=>({name:'Kapitan',company:'Ocean Empire',logo:'⚓',flag:'🇺🇿',money:50000,xp:0,rep:10,ship:0,own:[0],cart:[],ups:{},crew:[],port:0,dest:10,hp:100,fuel:100,fare:120,done:[],st:{trips:0,pax:0,countries:[],earned:0,storms:0,nights:0,docks:0},lang:0,snd:1,mus:1,q:1,sens:1,fps:0,fx:1,weather:'sunny',time:'auto',trip:null});
let S=fresh(),has=false;try{const d=JSON.parse(localStorage.getItem(KEY));if(d){S={...S,...d};has=true}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));has=true}catch(e){note('Saqlab bo‘lmadi')}};
const up=k=>S.ups[k]||0,sh=()=>SHIPS[S.ship],capacity=()=>Math.round(sh().pax*(1+.15*up('capacity')));
const km=(a,b)=>{const r=Math.PI/180,h=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2;return Math.round(12742*Math.asin(Math.sqrt(h)))};
const LANG=[['O‘ynash','Играть','Play'],['Davom etish','Продолжить','Continue'],['Yangi o‘yin','Новая игра','New game'],['Erkin suzish','Свободное плавание','Free sail'],['Topshiriqlar','Задания','Missions'],['Kemalar do‘koni','Верфь','Shipyard'],['Savatcha','Корзина','Cart'],['Kompaniya','Компания','Company'],['Dunyo xaritasi','Карта мира','World map'],['Sozlamalar','Настройки','Settings'],['Loyiha haqida','О проекте','About'],['Tezlik','Скорость','Speed'],['Kurs','Курс','Heading'],['Yoqilg‘i','Топливо','Fuel'],['Dvigatel','Двигатель','Engine'],['Port','Порт','Port'],['Korpus','Корпус','Hull']];
const L=i=>LANG[i][S.lang];
let mode='menu',view='menu',model,G=null,cam=0,yaw=0,tilt=0,zoom=1,lights=true,t=0,last=performance.now(),fi=0,si=0,frames=0,fpsT=0,fps=0,toastT;
const keys=new Set,joy={x:0,y:0},walk={x:0,z:12,a:0};
function note(m){$('#toast').textContent=m;clearTimeout(toastT);toastT=setTimeout(()=>$('#toast').textContent='',3500)}
function setShip(i){if(model)W.scene.remove(model);model=W.ship(SHIPS[i]);model.rotation.order='YXZ';W.scene.add(model)}
const M40=[['trips','Safar',[1,3,10,25]],['pax','Yo‘lovchi tashish',[100,500,1000,10000]],['countries','Davlatga borish',[1,3,6,12]],['earned','Daromad ($)',[10000,100000,1000000,5000000]],['ships','Kema egaligi',[2,3,4,5]],['crew','Ekipaj yollash',[1,3,5,8]],['storms','Bo‘ronli safar',[1,3,5,10]],['nights','Tungi safar',[1,3,5,10]],['docks','Aniq joylashish',[1,5,10,20]],['rep','Obro‘',[25,50,75,100]]].flatMap(([k,n,v])=>v.map((goal,i)=>({k,goal,title:`${n}: ${goal.toLocaleString('en-US')}`,level:['Oson','O‘rta','Qiyin','Afsonaviy'][i],pay:[2000,5000,12000,30000][i]})));
const stat=k=>k=='ships'?S.own.length:k=='crew'?S.crew.length:k=='rep'?S.rep:k=='countries'?S.st.countries.length:S.st[k];
function check(){M40.forEach((m,i)=>{if(!S.done.includes(i)&&stat(m.k)>=m.goal){S.done.push(i);S.money+=m.pay;S.xp+=100;note('Topshiriq bajarildi: '+m.title)}})}
const B=(a,txt,v='')=>`<button data-a="${a}" data-v="${v}">${txt}</button>`,go=(p,txt)=>B('go',txt,p);
const sel=(k,list)=>`<select data-s="${k}">${list.map(([v,n])=>`<option value="${v}" ${v==S[k]?'selected':''}>${n}</option>`).join('')}</select>`;
const P={
menu:()=>`<h1>CRUISE SHIP SIMULATOR<small>OCEAN EMPIRE</small></h1><p>${S.logo} ${clean(S.company)} ${S.flag} | ${money(S.money)}</p><div class="menu">${go('prep',L(0))}${S.trip?B('cont',L(1)):''}${go('new',L(2))}${B('free',L(3))}${go('missions',L(4))}${go('yard',L(5))}${go('cart',`${L(6)} (${S.cart.length})`)}${go('company',L(7))}${go('map',L(8))}${go('settings',L(9))}${go('about',L(10))}</div>`,
new:()=>`<h2>Yangi profil</h2><p>Tasdiqlasangiz, eski progress o‘chadi.</p><label>Kapitan <input id="nm" maxlength="20" value="Kapitan"></label><label>Kompaniya <input id="co" maxlength="24" value="Ocean Empire"></label><label>Logotip <select id="lg"><option>⚓</option><option>🌊</option><option>🐬</option><option>👑</option></select></label><label>Bayroq <select id="fg"><option>🇺🇿</option><option>🇹🇷</option><option>🇦🇪</option><option>🇺🇸</option></select></label><p>Boshlang‘ich kema: OCEAN STAR</p>${B('create','Tasdiqlash va boshlash')}`,
prep:()=>{const a=PORTS[S.port],b=PORTS[S.dest];return`<h2>${a.name} → ${b.name}</h2><p>${b.country}, ${km(a,b)} km. Port to‘lovi ${money(b.fee)}.</p><p>${sh().name}: ${capacity()} o‘rin. Yoqilg‘i ${S.fuel|0}%, korpus ${S.hp|0}%.</p><label>Chipta narxi ${sel('fare',[[80,'$80 (to‘la kema)'],[120,'$120'],[200,'$200 (kam yo‘lovchi)']])}</label><label>Ob-havo ${sel('weather',[['sunny','Quyoshli'],['cloudy','Bulutli'],['rain','Yomg‘ir'],['storm','Bo‘ron'],['fog','Tuman'],['snow','Qor']])}</label>${B('start','Yo‘lovchilarni chiqarib, suzish')} ${go('map','Boshqa port')} ${B('refuel','Yoqilg‘i quyish')} ${B('repair','Ta’mirlash')}`},
missions:()=>`<h2>${L(4)} ${S.done.length}/40</h2><div class="grid">${M40.map((m,i)=>`<div class="card"><b>${m.title}</b><br>${m.level}, ${money(m.pay)}<br>${S.done.includes(i)?'Bajarildi ✔':`${Math.min(stat(m.k),m.goal)|0} / ${m.goal}`}</div>`).join('')}</div>`,
yard:()=>`<h2>${L(5)}</h2><p>${money(S.money)} ${go('cart',`${L(6)} (${S.cart.length})`)}</p><div class="grid">${SHIPS.map((s,i)=>`<div class="card"><b>${s.name}</b><br>${s.len*3} × ${s.wid*3} m, ${s.speed} tugun<br>${s.pax} yo‘lovchi, ${s.fuel} t<br>${money(s.price)}<br>${B('see','3D ko‘rish',i)}${S.own.includes(i)?(S.ship==i?' Tanlangan':B('pick','Tanlash',i)):S.cart.includes(i)?B('uncart','Olib tashlash',i):B('add','Savatga',i)}</div>`).join('')}</div>`,
cart:()=>`<h2>${L(6)}</h2>${S.cart.map(i=>`<p>${SHIPS[i].name}, ${money(SHIPS[i].price)} ${B('uncart','O‘chirish',i)}</p>`).join('')||'<p>Savat bo‘sh. Do‘kondan kema tanlang.</p>'}<p>Jami ${money(S.cart.reduce((n,i)=>n+SHIPS[i].price,0))}, balans ${money(S.money)}</p>${S.cart.length?B('buy','Sotib olish'):''} ${go('yard',L(5))}`,
company:()=>`<h2>${S.logo} ${clean(S.company)}</h2><p>Markaz: Tashkent. Kapitan ${clean(S.name)}, daraja ${1+S.xp/500|0}, obro‘ ${S.rep|0}, safarlar ${S.st.trips}.</p><h2>Ekipaj</h2><div class="grid">${CREW.map(([n,p],i)=>`<div class="card"><b>${n}</b><br>${money(p)} / safar<br>${S.crew.includes(i)?B('fire','Bo‘shatish',i):B('hire','Yollash',i)}</div>`).join('')}</div><h2>Yaxshilash</h2><div class="grid">${Object.entries(UPS).map(([k,[n,p]])=>`<div class="card"><b>${n}</b><br>Daraja ${up(k)}/3<br>${up(k)<3?B('up',money(p*(up(k)+1)),k):'To‘liq'}</div>`).join('')}</div>`,
map:()=>`<h2>${L(8)}</h2><canvas id="map" width="720" height="360"></canvas><p>${mode=='menu'?'Manzil portini bosing.':''} Yo‘nalish: ${PORTS[S.port].name} → ${PORTS[S.dest].name}, ${km(PORTS[S.port],PORTS[S.dest])} km. Taxminan ${(km(PORTS[S.port],PORTS[S.dest])/(sh().speed*1.852*24)).toFixed(1)} kun.</p>${mode=='menu'?go('prep',L(0)):B('resume','Davom etish')}`,
settings:()=>`<h2>${L(9)}</h2><label>Til ${sel('lang',[[0,'O‘zbekcha'],[1,'Русский'],[2,'English']])}</label><label>Ovoz ${sel('snd',[[1,'ON'],[0,'OFF']])}</label><label>Musiqa ${sel('mus',[[1,'ON'],[0,'OFF']])}</label><label>Grafika ${sel('q',[[.6,'LOW'],[1,'MEDIUM'],[1.5,'HIGH'],[2,'ULTRA']])}</label><label>Zarrachalar ${sel('fx',[[1,'ON'],[0,'OFF']])}</label><label>Vaqt ${sel('time',[['auto','Avtomatik'],['dawn','Tong'],['day','Kunduz'],['sunset','Shom'],['night','Tun']])}</label><label>Sichqoncha sezgirligi ${sel('sens',[[.5,'Past'],[1,'O‘rta'],[2,'Yuqori']])}</label><label>FPS ${sel('fps',[[0,'OFF'],[1,'ON']])}</label>${B('save','Saqlash')} ${B('load','Yuklash')}`,
about:()=>`<h2>${L(10)}</h2><p>Three.js da yaratilgan dengiz sayohati o‘yini. Masofalar o‘yin uchun qisqartirilgan.</p><p>Multiplayer server talab qiladi va bu versiyada yo‘q.</p>`,
pause:()=>`<h2>Pauza</h2><div class="menu">${B('resume','Davom etish')}${go('map',L(8))}${B('quit','Saqlab menyuga')}</div><p>W/S gaz, A/D rul, Space tormoz, R dvigatel, E port, I ichkari.</p>`,
rooms:()=>`<h2>Kema ichi</h2><div class="grid">${Object.keys(ROOMS).map(r=>B('room',r,r)).join('')}</div>${B('resume','Palubaga qaytish')}`,
result:r=>`<h2>${r.title}</h2><p>${r.text}</p>${go('menu','Bosh menyu')}`};
function show(p,a){view=p;$('#ui').hidden=false;$('#ui').innerHTML=`<div class="panel">${P[p](a)}${mode=='menu'&&!['menu','result'].includes(p)?'<p>'+go('menu','← Orqaga')+'</p>':''}</div>`;if(p=='map')drawMap()}
function drawMap(){const c=$('#map'),x=c.getContext('2d'),at=p=>[(p.lon+180)*2,(90-p.lat)*2];
x.fillStyle='#4f8a5b';for(const [a,b,w,h] of[[-100,45,55,28],[-60,-15,28,35],[20,5,35,35],[90,50,100,30],[20,50,30,14],[135,-25,22,16]]){x.beginPath();x.ellipse((a+180)*2,(90-b)*2,w,h,0,0,7);x.fill()}
const a=at(PORTS[S.port]),b=at(PORTS[S.dest]);x.strokeStyle='#e8bd63';x.lineWidth=2;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();
PORTS.forEach((p,i)=>{const [px,py]=at(p);x.fillStyle=i==S.dest?'#e8bd63':i==S.port?'#37d6e6':'#fff';x.fillRect(px-3,py-3,7,7);x.fillText(p.name,px+5,py-4)});
if(G&&!G.free){const k=Math.max(0,Math.min(1,1-Math.hypot(G.x-G.px,G.z-G.pz)/G.D));x.font='18px serif';x.fillText('🚢',a[0]+(b[0]-a[0])*k-9,a[1]+(b[1]-a[1])*k+6)}
c.onclick=e=>{if(mode!='menu')return;const r=c.getBoundingClientRect(),mx=(e.clientX-r.left)*720/r.width,my=(e.clientY-r.top)*360/r.height;const i=PORTS.findIndex(p=>Math.hypot(at(p)[0]-mx,at(p)[1]-my)<12);if(i>=0&&i!=S.port){S.dest=i;save();show('map')}}}
function begin(free,old){const a=PORTS[S.port],b=PORTS[S.dest],D=900+Math.min(1800,km(a,b)/8),ang=Math.atan2(b.lon-a.lon,b.lat-a.lat),px=Math.sin(ang)*D,pz=-Math.cos(ang)*D;
G=old||{free,x:0,z:0,h:ang,v:0,thr:0,rud:0,on:false,D,px,pz,pax:Math.min(capacity(),Math.round(capacity()*({80:1,120:.85,200:.55}[S.fare]))),alarm:null,mood:80,hit:false};
setShip(S.ship);W.port.position.set(G.px,0,G.pz);mode='sail';$('#ui').hidden=true;$('#hud').hidden=false;$('#alarm').hidden=!G.alarm;if(G.alarm)$('#alarm').textContent=G.alarm;hudBar();Sound.horn();note(`${G.pax} yo‘lovchi bortda. R bilan dvigatelni yoqing.`)}
function leave(){mode='menu';$('#hud').hidden=true;G=null;W.port.position.set(70,0,-120);setShip(S.ship)}
function dock(){const d=Math.hypot(G.x-G.px,G.z-(G.pz+45));if(G.free)return note('Erkin rejimda portga kirish shart emas');if(d>110)return note(`Yashil ustungacha yaqinlashing: ${d|0} m`);if(Math.abs(G.v)>4)return note('Juda tez! 4 tugundan sekinlashing');
const b=PORTS[S.dest],km_=km(PORTS[S.port],b),mood=Math.max(0,Math.min(100,G.mood+S.crew.length*3+up('luxury')*5-(100-S.hp)/2));
const income=G.pax*S.fare*(1+up('luxury')*.1)+G.pax*mood*.3,cost=b.fee+S.crew.reduce((n,i)=>n+CREW[i][1],0)+G.pax*20+1500,net=Math.round(income-cost);
S.money=Math.max(0,S.money+net);S.xp+=200;S.rep=Math.max(0,Math.min(100,S.rep+(mood-60)/6));const s=S.st;s.trips++;s.pax+=G.pax;s.earned+=Math.max(0,net);s.docks++;if(!s.countries.includes(b.country))s.countries.push(b.country);if(S.weather=='storm')s.storms++;if(G.night)s.nights++;
S.port=S.dest;S.dest=(S.dest+1)%PORTS.length;S.trip=null;check();Sound.horn();leave();save();show('result',{title:`${b.name} portiga keldingiz`,text:`Km: ${km_}. Yo‘lovchi bahosi ${mood|0}/100. Daromad ${money(income)}, xarajat ${money(cost)}, sof ${money(net)}.`})}
function pay(cost,fn){if(S.money<cost)return note('Pul yetarli emas');S.money-=cost;fn();check();save();show(view)}
const A={go:v=>show(v),
create:()=>{const d=fresh();d.name=$('#nm').value||d.name;d.company=$('#co').value||d.company;d.logo=$('#lg').value;d.flag=$('#fg').value;d.lang=S.lang;S=d;setShip(0);save();show('prep')},
see:i=>{setShip(+i);note(SHIPS[i].name)},add:i=>{S.cart.push(+i);show('yard')},uncart:i=>{S.cart=S.cart.filter(x=>x!=i);show(view)},
buy:()=>pay(S.cart.reduce((n,i)=>n+SHIPS[i].price,0),()=>{S.own.push(...S.cart);S.cart=[]}),
pick:i=>{S.ship=+i;S.trip=null;setShip(S.ship);show('yard')},
hire:i=>{S.crew.push(+i);check();show('company')},fire:i=>{S.crew=S.crew.filter(x=>x!=i);show('company')},
up:k=>pay(UPS[k][1]*(up(k)+1),()=>S.ups[k]=up(k)+1),
refuel:()=>pay(Math.round((100-S.fuel)*sh().fuel*.06),()=>S.fuel=100),repair:()=>pay(Math.round((100-S.hp)*200),()=>S.hp=100),
start:()=>{if(S.fuel<20)return note('Avval yoqilg‘i quying');if(S.hp<30)return note('Avval ta’mirlang');S.trip=null;begin(false)},
free:()=>begin(true),cont:()=>{const g=S.trip;begin(g.free,{...g,on:false,v:0})},
resume:()=>{mode='sail';$('#ui').hidden=true;hudBar()},
quit:()=>{S.trip=G;leave();save();show('menu')},
room:r=>{mode='room';W.room(r);walk.x=0;walk.z=16;walk.a=0;$('#ui').hidden=true;hudBar();note(r+': W/S yurish, A/D burilish')},
save:()=>{save();note('Saqlandi')},load:()=>{try{const d=JSON.parse(localStorage.getItem(KEY));if(!d)return note('Saqlangan o‘yin yo‘q');S={...fresh(),...d};setShip(S.ship);show('settings');note('Yuklandi')}catch(e){note('Yuklab bo‘lmadi')}}};
$('#ui').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;Sound.init();Sound.tone(600,.06);A[b.dataset.a](b.dataset.v)};
$('#ui').onchange=e=>{const k=e.target.dataset.s;if(!k)return;const v=e.target.value;S[k]=['weather','time'].includes(k)?v:+v;if(k=='q')W.R.setPixelRatio(S.q);save();if(k=='lang')show('settings')};
function hudBar(){const list=mode=='room'?[['KeyI','Xonalar'],['Escape','Palubaga']]:[['KeyR','Dvigatel R'],['KeyW','Gaz +'],['KeyS','Gaz −'],['Space','Tormoz'],['KeyG','Signal G'],['KeyH','Chiroq H'],['KeyC','Kamera C'],['KeyM','Xarita M'],['KeyE','Port E'],['KeyI','Ichkari I'],['KeyP','Pauza P']];
$('#bar').innerHTML=list.map(([k,n])=>`<button data-k="${k}">${n}</button>`).join('');$('#top').hidden=$('#radar').hidden=mode=='room'}
function press(k){if(mode=='menu')return;Sound.init();
if(mode=='pause'){if(k=='KeyP'||k=='Escape')A.resume();return}
if(mode=='room'){if(k=='KeyI'){mode='pause';show('rooms')}if(k=='Escape')A.resume();return}
if(k=='KeyR'){if(S.fuel<=0)return note('Yoqilg‘i tugadi');G.on=!G.on;note(G.on?'Dvigatel yondi':'Dvigatel o‘chdi')}
if(k=='KeyG')Sound.horn();if(k=='KeyH')lights=!lights;if(k=='KeyC'){cam=(cam+1)%7;yaw=tilt=0;note(['Orqadan','Oldindan','Yondan','Yuqoridan','Kino','Ko‘prik','Paluba'][cam])}
if(k=='KeyE')return dock();if(k=='KeyM'){mode='pause';show('map')}if(k=='KeyI'){mode='pause';show('rooms')}if(k=='KeyP'||k=='Escape'){mode='pause';show('pause')}}
addEventListener('keydown',e=>{if(mode=='menu')return;if(e.code=='Space')e.preventDefault();keys.add(e.code);if(!e.repeat)press(e.code)});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
const bar=$('#bar'),release=()=>['KeyW','KeyS','Space'].forEach(k=>keys.delete(k));
bar.onpointerdown=e=>{const k=e.target.dataset.k;if(!k)return;e.preventDefault();if(['KeyW','KeyS','Space'].includes(k))keys.add(k);else press(k)};addEventListener('pointerup',release);addEventListener('pointercancel',release);
const J=$('#joy');J.onpointerdown=J.onpointermove=e=>{if(!e.buttons)return;J.setPointerCapture(e.pointerId);const r=J.getBoundingClientRect(),c=v=>Math.max(-1,Math.min(1,v));joy.x=c((e.clientX-r.x-60)/50);joy.y=c((e.clientY-r.y-60)/50);J.firstChild.style.transform=`translate(${joy.x*38}px,${joy.y*38}px)`};
J.onpointerup=J.onpointercancel=()=>{joy.x=joy.y=0;J.firstChild.style.transform=''};
const gl=$('#gl');gl.onpointermove=e=>{if(e.buttons){yaw-=e.movementX*.005*S.sens;tilt=Math.max(-.2,Math.min(1,tilt+e.movementY*.003*S.sens))}};gl.onwheel=e=>zoom=Math.max(.5,Math.min(3,zoom+e.deltaY*.001));
$('#alarm').onclick=()=>{if(!G||mode!='sail')return;const need=G.alarm.startsWith('Dvigatel')?1:5,ok=S.crew.includes(need);if(!ok&&S.money<3000)return note('Yordam uchun $3,000 yoki mos xodim kerak');if(!ok)S.money-=3000;G.alarm=null;$('#alarm').hidden=true;note(ok?'Ekipaj muammoni hal qildi':'Tashqi yordam: $3,000')};
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;frames++;if(now-fpsT>1000){fps=frames;frames=0;fpsT=now}
if(mode!='pause')t+=dt;
const time=S.time=='auto'?['dawn','day','sunset','night'][t/60%4|0]:S.time,wt=S.weather,rough={sunny:.35,cloudy:.5,rain:.8,storm:2.2,fog:.3,snow:.6}[wt];
const sky=new W.T.Color({dawn:0xf2b39a,day:0x87c8ee,sunset:0xe8895a,night:0x061024}[time]);if(!['sunny','cloudy'].includes(wt))sky.lerp(new W.T.Color(time=='night'?0x10151c:0x7d8791),.7);
const inRoom=mode=='room'||view=='rooms'&&mode=='pause';W.scene.background=sky;W.scene.fog.color=sky;W.scene.fog.near=inRoom?100:wt=='fog'?40:200;W.scene.fog.far=inRoom?500:{fog:500,storm:900,rain:1500,snow:1200}[wt]||3500;W.hemi.intensity=time=='night'&&!inRoom?.25:.75;W.sun.intensity=time=='night'?.1:.7;W.sun.color.set(time=='day'?0xffffff:0xffaa77);
const c=W.cam,V=W.T.Vector3;
if(mode=='sail'){const h=k=>keys.has(k)?1:0,max=sh().speed*(1+.08*up('engine'));
G.thr=Math.max(-.25,Math.min(1,G.thr+(h('KeyW')-h('KeyS')-joy.y)*dt*.4));if(h('Space'))G.thr=0;if(S.fuel<=0)G.on=false;
const target=G.on&&G.alarm?.startsWith('Dvigatel')!==true?G.thr*max:0;G.v+=(target-G.v)*dt*(h('Space')?.8:.18);
const steer=Math.max(-1,Math.min(1,h('KeyD')-h('KeyA')+joy.x));G.rud+=(steer-G.rud)*dt*1.5;G.h+=G.rud*sh().turn*(1+.12*up('steering'))*Math.max(-.3,Math.min(1,G.v/10))*dt;
const s=G.v*1.3*dt;G.x+=Math.sin(G.h)*s+(wt=='storm'?dt*1.5:0);G.z-=Math.cos(G.h)*s;
if(G.on){S.fuel=Math.max(0,S.fuel-dt*(.03+Math.abs(G.thr)*.2)/(1+.2*up('fuel')));G.night=G.night||time=='night'}
if(wt=='storm')G.mood=Math.max(30,G.mood-dt*.3/(1+up('stability')));
const hit=Math.hypot(G.x-G.px,G.z-(G.pz-95))<75;if(hit){if(!G.hit){S.hp=Math.max(0,S.hp-20);S.money=Math.max(0,S.money-5000);note('To‘qnashuv! Jarima $5,000');Sound.tone(70,.8,.3,'square')}G.x-=Math.sin(G.h)*s*3;G.z+=Math.cos(G.h)*s*3;G.v=0;G.thr=0}G.hit=hit;
if(!G.alarm&&!G.free&&G.on&&Math.random()<dt*.008/(1+up('safety'))){G.alarm=Math.random()<.5?'Dvigatel nosozligi! Ta’mirlash':'Yo‘lovchi betob! Shifokor chaqirish';$('#alarm').textContent=G.alarm;$('#alarm').hidden=false;Sound.tone(880,.6)}
if(S.fuel<=0&&!G.free&&!G.sos){G.sos=true;S.fuel=15;S.money=Math.max(0,S.money-8000);note('Yoqilg‘i tugadi: favqulodda yetkazib berish $8,000')}
const d=Math.hypot(G.x-G.px,G.z-(G.pz+45)),brg=(Math.atan2(G.px-G.x,-(G.pz+45-G.z))*57.3+360)%360;
$('#top').innerHTML=[[money(S.money),''],['Obro‘',S.rep|0],[L(11),G.v.toFixed(1)+' kn'],[L(12),(((G.h*57.3)%360+360)%360|0)+'°'],[L(13),(S.fuel|0)+'%'],[L(14),G.on?'ON':'OFF'],[L(16),(S.hp|0)+'%'],['Gaz',(G.thr*100|0)+'%'],[L(15),G.free?'erkin':`${PORTS[S.dest].name} ${d|0} m / ${brg|0}°`],['Chuqurlik',(d<250?12+d/10|0:80)+' m'],['Shamol',{storm:25,windy:15,rain:10}[wt]||4+' m/s'],[time,wt],...(S.fps?[['FPS',fps]]:[])].map(([a,b])=>`<span>${a} <b>${b}</b></span>`).join('');
const x=$('#radar').getContext('2d'),range=1200*(1+.4*up('radar'));x.clearRect(0,0,150,150);x.strokeStyle='#37d6e655';for(const r of[25,50,73]){x.beginPath();x.arc(75,75,r,0,7);x.stroke()}
let dx=(G.px-G.x)/range*70,dz=(G.pz+45-G.z)/range*70,len=Math.hypot(dx,dz);if(len>68){dx*=68/len;dz*=68/len}x.fillStyle='#3ee08f';x.fillRect(72+dx,72+dz,7,7);x.strokeStyle='#e8bd63';x.beginPath();x.moveTo(75,75);x.lineTo(75+Math.sin(G.h)*22,75-Math.cos(G.h)*22);x.stroke();
$('#wheel').style.transform=`rotate(${G.rud*120}deg)`}
const gx=G?G.x:0,gz=G?G.z:0,h=G?G.h:0;W.ocean(gx,gz,t,rough);
const roll=rough*.025/(1+up('stability')*.5);model.position.set(gx,W.wave(gx,gz,t,rough)*.3,gz);model.rotation.set(Math.sin(t*.9)*roll*.6,-h+(SHIPS.length?0:0),Math.sin(t*1.2)*roll-(G?G.rud*G.v*.001:0));model.rotation.y=-h;
model.radar.rotation.y=t*2;model.lamps.forEach(l=>l.visible=lights);
const fx=S.fx&&mode!='pause';if(fx){const sn=Math.sin(h),cs=Math.cos(h),half=sh().len/2;
if(G&&Math.abs(G.v)>1){const o=W.foam[fi++%W.foam.length];o.position.set(gx-sn*half+(Math.random()-.5)*sh().wid,1,gz+cs*half+(Math.random()-.5)*4);o.scale.set(2+G.v*.1,.4,2+G.v*.1)}
if((G?G.on:true)&&frames%6==0){const o=W.smoke[si++%W.smoke.length];o.position.set(gx-sn*sh().len*.04,model.top+8,gz+cs*sh().len*.04);o.scale.setScalar(3)}
W.smoke.forEach(o=>{o.position.y+=dt*6;o.scale.multiplyScalar(1+dt*.25)});W.foam.forEach(o=>o.scale.multiplyScalar(1-dt*.15))}
W.foam.concat(W.smoke).forEach(o=>o.visible=!!S.fx);
W.rain.visible=S.fx&&!inRoom&&['rain','storm','snow'].includes(wt);if(W.rain.visible){const p=W.rg.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*(wt=='snow'?12:90);p.setY(i,y<-100?100:y)}p.needsUpdate=true;W.rain.position.copy(c.position)}
W.clouds.visible=wt!='sunny'||time=='day';W.beacon.visible=!!G&&!G.free;
$('#hud').classList.toggle('bridge',mode!='room'&&cam==5);
if(inRoom){const k=q=>keys.has(q)?1:0;if(mode=='room'){walk.a+=(k('KeyD')-k('KeyA')+joy.x)*dt*2;const s=(k('KeyW')-k('KeyS')-joy.y)*dt*10;walk.x=Math.max(-18,Math.min(18,walk.x+Math.sin(walk.a)*s));walk.z=Math.max(-18,Math.min(18,walk.z-Math.cos(walk.a)*s))}
W.npcs.forEach(p=>p.position.set(Math.sin(t*.3+p.phase)*13,0,Math.cos(t*.23+p.phase*2)*12));c.position.set(walk.x,2004,walk.z);c.rotation.set(-.12-tilt*.3,-walk.a+yaw,0,'YXZ')}
else{const size=sh().len,p=model.position,at=(x,y,z)=>new V(x,y,z).applyEuler(model.rotation).add(p),orbit=(a,d,y)=>{c.position.set(p.x+Math.sin(a)*d*zoom,y*zoom+tilt*60,p.z+Math.cos(a)*d*zoom);c.lookAt(p.x,8,p.z)},base=-h+yaw;c.up.set(0,1,0);
if(!G)orbit(t*.08+yaw+.8,size*1.6,28);else if(cam==0)orbit(base,size*1.5,38);else if(cam==1)orbit(base+Math.PI,size*1.4,22);else if(cam==2)orbit(base+Math.PI/2,size*1.5,24);
else if(cam==3){c.position.set(p.x,220*zoom,p.z+1);c.lookAt(p)}else if(cam==4)orbit(t*.15+yaw,size*1.8,16+Math.sin(t*.2)*10);
else{c.position.copy(cam==5?at(0,model.top+4,-size*.3):at(0,model.top+3,size*.3));c.rotation.set(-.15-tilt*.4,-h+yaw,0,'YXZ')}}
Sound.on=S.snd;Sound.music=S.mus;Sound.update(mode=='sail'&&G.on,G?G.thr:0,rough,!G);W.R.render(W.scene,c)}
let pct=0,open_=false;function enter(){if(open_)return;open_=true;clearInterval(timer);$('#load').hidden=true;show('menu')}
const timer=setInterval(()=>{pct+=2;$('#prog').style.width=$('#pct').textContent=pct+'%';if(pct>=100)enter()},60);
$('#skip').onclick=()=>{Sound.init();enter()};addEventListener('pointerdown',()=>Sound.init(),{once:true});
W.port.position.set(70,0,-120);setShip(S.ship);W.R.setPixelRatio(S.q);requestAnimationFrame(loop);

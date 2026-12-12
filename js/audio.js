const Sound={c:null,on:1,music:1,init(){if(this.c)return this.c.resume();const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.c=new C();
const osc=(type,f)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.value=0;o.connect(g).connect(c.destination);o.start();return{o,g}};
this.eng=osc('sawtooth',40);this.pad=[196,247,294].map(f=>osc('sine',f));
const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;f.frequency.value=600;s.connect(f).connect(g).connect(c.destination);g.gain.value=0;s.start();this.sea=g},
update(engine,thr,rough,menu){if(!this.c)return;this.eng.o.frequency.value=35+thr*50;this.eng.g.gain.value=engine&&this.on?.04:0;this.sea.gain.value=this.on?.05+rough*.05:0;this.pad.forEach(p=>p.g.gain.value=menu&&this.music?.02:0)},
tone(f,d=.1,v=.12,type='sine'){if(!this.c||!this.on)return;const o=this.c.createOscillator(),g=this.c.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;o.connect(g).connect(this.c.destination);o.start();o.stop(this.c.currentTime+d)},
horn(){this.tone(98,1.8,.25,'sawtooth');this.tone(131,1.8,.2,'sawtooth')}};

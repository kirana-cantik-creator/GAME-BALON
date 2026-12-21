import {WORLDS,BOSSES,makeLevel} from './levels.js';
const $=s=>document.querySelector(s),cv=$('#cv'),cx=cv.getContext('2d'),ui=$('#ui'),hud=$('#hud');
const R=18,W=360,H=640,RH=R*1.7320508,SX=180,SY=555,LOSE=14;
const COL=['#ff4d6d','#3d8bff','#3ddc84','#ffd93d','#a66bff','#ff8fd0','#ff9a3d','#2fe6d6'];
const KEY='kirana-save-v1';
let S={coins:100,gems:5,unlocked:1,stars:{},bomb:2,rb:2,shots:2,lang:'id',snd:true,vib:true,daily:'',streak:0,played:0,wins:0,best:0,popped:0};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const T=(id,en)=>S.lang==='id'?id:en;
let ac,G=null,rec=0;
function beep(f,d=.1,ty='sine',v=.1){if(!S.snd)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=f;g.gain.value=v;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
const vib=n=>{if(S.vib&&navigator.vibrate)navigator.vibrate(n)};
const show=h=>{ui.innerHTML=h;ui.style.display=h?'flex':'none'};
const pos=(r,c)=>[R+c*2*R+(r%2?R:0),R+r*RH];
const ok=(r,c)=>r>=0&&r<16&&c>=0&&c<(r%2?9:10);
const get=(r,c)=>ok(r,c)?G.grid[r][c]:null;
const nb=(r,c)=>(r%2?[[r,c-1],[r,c+1],[r-1,c],[r-1,c+1],[r+1,c],[r+1,c+1]]:[[r,c-1],[r,c+1],[r-1,c-1],[r-1,c],[r+1,c-1],[r+1,c]]).filter(p=>ok(...p));
const cells=()=>{const a=[];G.grid.forEach((row,r)=>row.forEach((b,c)=>b&&a.push([r,c,b])));return a};
// ---------- screens ----------
function menu(){G=null;hud.innerHTML='';show(`<div class=panel><img class=logo src=assets/icons/icon.svg alt=Kirana><h1>KIRANA CANTIK</h1><h2>BUBBLE BLAST 3D</h2><p>${T('Tembak gelembung, ledakkan warna, taklukkan semua level!','Shoot bubbles, blast colors, conquer every level!')}</p><p>🪙 ${S.coins} &nbsp; 💎 ${S.gems} &nbsp; ${T('Level terakhir','Latest level')}: ${S.unlocked}</p><button class=btn data-a=play data-v=${S.unlocked}>▶ ${T('MAIN','PLAY')}</button><button class="btn b2" data-a=map>🗺 ${T('PETA LEVEL','LEVEL MAP')}</button><button class="btn b3" data-a=endless>♾ Endless</button><button class="btn b2" data-a=pets>🐾 ${T('KOLEKSI PET','PETS')}</button><button class="btn b2" data-a=mis>📋 ${T('MISI','MISSIONS')}</button><button class="btn b3" data-a=daily>🎁 ${T('HADIAH HARIAN','DAILY REWARD')}</button><button class="btn b2" data-a=shop>🛒 ${T('TOKO','SHOP')}</button><button class="btn b3" data-a=set>⚙ ${T('PENGATURAN & STATISTIK','SETTINGS & STATS')}</button><button class="btn b2" data-a=help>❓ ${T('PANDUAN','GUIDE')}</button></div>`)}
function mapScreen(w=Math.floor((S.unlocked-1)/50)){
 let b='';for(let i=1;i<=50;i++){const n=w*50+i,lk=n>S.unlocked,st=S.stars[n]||0;b+=`<button class="btn ${lk?'lock':''}" ${lk?'disabled':`data-a=play data-v=${n}`}>${i===50?'👑':i}<br>${lk?'🔒':'★'.repeat(st)+'☆'.repeat(3-st)}</button>`}
 show(`<div class=panel><h2>${WORLDS[w][0]}</h2><div class=tabs>${WORLDS.map((x,i)=>`<button class="btn b2" data-a=world data-v=${i}>${i+1}</button>`).join('')}</div><p>Boss: ${BOSSES[w]} (${T('level','level')} ${w*50+50})</p><div class=grid>${b}</div><button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`)}
function daily(){const d=new Date().toDateString();let m;
 if(S.daily===d)m=T('Hadiah hari ini sudah diambil. Kembali besok!','Already claimed today. Come back tomorrow!');
 else{const y=new Date(Date.now()-864e5).toDateString();S.streak=S.daily===y?S.streak%7+1:1;const c=50*S.streak,g=S.streak===7?10:S.streak>=4?2:0;S.coins+=c;S.gems+=g;S.daily=d;save();beep(880,.2);m=T(`Hari ke-${S.streak}/7: +${c} koin${g?` +${g} kristal`:''}!`,`Day ${S.streak}/7: +${c} coins${g?` +${g} gems`:''}!`)}
 show(`<div class=panel><h2>🎁 ${T('HADIAH HARIAN','DAILY REWARD')}</h2><p>${m}</p><button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`)}
function shop(){show(`<div class=panel><h2>🛒 ${T('TOKO','SHOP')}</h2><p>🪙 ${S.coins} 💎 ${S.gems}</p>${[['bomb','💣 Bomb',50],['rb','🌈 Rainbow',60],['shots','➕ Extra Shots +5',40]].map(([k,n,p])=>`<button class=btn data-a=buy data-v=${k},${p}>${n} (${S[k]}) — 🪙${p}</button>`).join('')}<button class="btn b2" data-a=buy data-v=gem,10>💎 → 🪙 150 (10💎)</button><button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`)}
function setScreen(){show(`<div class=panel><h2>⚙ ${T('PENGATURAN','SETTINGS')}</h2><button class="btn b2" data-a=tg data-v=snd>🔊 ${T('Suara','Sound')}: ${S.snd?'ON':'OFF'}</button><button class="btn b2" data-a=tg data-v=vib>📳 ${T('Getar','Vibration')}: ${S.vib?'ON':'OFF'}</button><button class="btn b2" data-a=lang>🌐 ${S.lang==='id'?'Bahasa Indonesia':'English'}</button><p>📊 ${T('Main','Played')}: ${S.played} | ${T('Menang','Wins')}: ${S.wins} | ${T('Skor tertinggi','Best score')}: ${S.best} | ${T('Gelembung pecah','Popped')}: ${S.popped}</p><button class="btn b2" data-a=sens>🎯 ${T('Sensitivitas bidik','Aim sensitivity')}: ${['Low','Mid','High'][(S.sens||3)-1]}</button><button class=btn data-a=backup>💾 Backup</button><button class=btn data-a=restore>📂 Restore</button><input id=rf type=file accept=.json hidden><button class="btn b3" data-a=reset>🗑 ${T('Reset progres','Reset progress')}</button><button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`);
 $('#rf').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{Object.assign(S,JSON.parse(t));save();menu()}catch(x){alert('File tidak valid / Invalid file')}})}}
function help(){show(`<div class=panel><h2>❓ ${T('PANDUAN','GUIDE')}</h2><p>${T('Sentuh & geser untuk membidik, lepaskan untuk menembak. Cocokkan 3+ warna yang sama. Gelembung yang tergantung akan jatuh. 🔄 menukar bola. 💣 meledakkan area, 🌈 menghapus satu warna, ➕ menambah 5 tembakan. 🧊 es perlu 1 ledakan di sampingnya, ⚫ batu hanya jatuh bila tak tertopang. Bola spesial: 🚀 satu baris, ⚡ satu kolom, ⭐ bonus skor, 💎 kristal. Misi harian memberi hadiah. Mode: Classic, Limited Shots, Time Challenge, Boss Battle. Bintang tergantung sisa tembakan.','Touch & drag to aim, release to shoot. Match 3+ of one color. Unsupported bubbles fall. 🔄 swaps balls. 💣 blasts an area, 🌈 clears one color, ➕ adds 5 shots. Ice needs one adjacent pop to melt, stone only falls when unsupported. Special balls: 🚀 clears a row, ⚡ a column, ⭐ bonus score, 💎 gem. Missions give rewards. Modes: Classic, Limited Shots, Time Challenge, Boss Battle. Stars depend on shots left.')}</p><button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`)}
const mref=()=>{const d=new Date().toDateString();if(!S.m||S.m.d!==d)S.m={d,pop:0,win:0,cl:[]};return S.m};
const MIS=[['pop',60,'Pecahkan 60 gelembung','Pop 60 bubbles',40,0],['pop',200,'Pecahkan 200 gelembung','Pop 200 bubbles',80,0],['win',2,'Menangkan 2 level','Win 2 levels',60,0],['win',5,'Menangkan 5 level','Win 5 levels',100,2]];
function missions(){const m=mref();show(`<div class=panel><h2>📋 ${T('MISI HARIAN','DAILY MISSIONS')}</h2>${MIS.map((q,i)=>{const v=Math.min(m[q[0]],q[1]),done=m.cl.includes(i);return `<p>${T(q[2],q[3])} (${v}/${q[1]})</p>${done?'<p>✅</p>':v>=q[1]?`<button class=btn data-a=claim data-v=${i}>🎁 +🪙${q[4]}${q[5]?' +💎'+q[5]:''}</button>`:''}`}).join('')}<button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`)}
const PETS=[['🐰','Kelinci Crystal','Crystal Bunny','coin',200,'+20% koin kemenangan','+20% win coins'],['🐱','Kucing Pink','Pink Cat','shots',150,'+2 tembakan tiap level','+2 shots per level'],['🐉','Naga Mini','Mini Dragon','bomb',300,'+1 Bomb tiap menang','+1 Bomb per win'],['🦄','Unicorn Rainbow','Rainbow Unicorn','star',400,'bola spesial lebih sering','more special balls'],['🐻','Beruang Candy','Candy Bear','score',250,'+10% skor','+10% score']];
function pets(){S.pets=S.pets||[];show(`<div class=panel><h2>🐾 ${T('KOLEKSI PET','PET COLLECTION')}</h2><p>🪙 ${S.coins}</p>${PETS.map((p,i)=>{const own=S.pets.includes(p[3]);return `<div style="font-size:42px;animation:bob 2s infinite">${p[0]}</div><p><b>${T(p[1],p[2])}</b><br>${T(p[5],p[6])}</p><button class="btn ${S.pet===p[3]?'b2':''}" data-a=${own?'equip':'buypet'} data-v=${i}>${own?(S.pet===p[3]?'✅ '+T('Dipakai','Equipped'):T('Pakai','Equip')):'🪙 '+p[4]}</button>`}).join('')}<button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`)}
function endless(){const mk=l=>Array.from({length:l},()=>[Math.floor(Math.random()*5),0]);return{n:0,w:Math.floor(Math.random()*10),i:0,boss:false,mode:'endless',colors:5,grid:[mk(10),mk(9),mk(10),mk(9),mk(10)],count:49,shots:9999,time:0,bossMax:0}}
function addRows(){const mk=l=>Array.from({length:l},()=>({c:Math.floor(Math.random()*5),t:0}));G.grid.unshift(mk(10),mk(9));const gone=G.grid.splice(16,2);if(gone.some(r=>r.some(Boolean)))return false;return cells().every(([r])=>r<LOSE)}
const A={pets,endless:()=>start(0),
 buypet:v=>{S.pets=S.pets||[];const p=PETS[+v];if(S.coins<p[4])return beep(150,.2);S.coins-=p[4];S.pets.push(p[3]);S.pet=p[3];save();beep(900,.3);pets()},
 equip:v=>{S.pet=S.pet===PETS[+v][3]?null:PETS[+v][3];save();beep(600,.1);pets()},
 sens:()=>{S.sens=(S.sens||3)%3+1;save();setScreen()},
 claim:v=>{const q=MIS[+v],m=mref();if(m[q[0]]>=q[1]&&!m.cl.includes(+v)){m.cl.push(+v);S.coins+=q[4];S.gems+=q[5];save();beep(900,.2)}missions()},mis:missions,menu,map:()=>mapScreen(),world:v=>mapScreen(+v),daily,shop,set:setScreen,help,play:v=>start(+v),
 buy:v=>{const[k,p]=v.split(',');if(k==='gem'){if(S.gems<10)return beep(150,.2);S.gems-=10;S.coins+=150}else{if(S.coins<+p)return beep(150,.2);S.coins-=+p;S[k]++}save();beep(700);shop()},
 tg:v=>{S[v]=!S[v];save();setScreen()},lang:()=>{S.lang=S.lang==='id'?'en':'id';save();setScreen()},
 backup:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='kirana-backup.json';a.click()},
 restore:()=>$('#rf').click(),
 reset:()=>{if(confirm(T('Hapus semua progres?','Delete all progress?'))){localStorage.removeItem(KEY);location.reload()}},
 swap:()=>{if(G&&!G.shot&&!G.over){[G.cur,G.next]=[G.next,G.cur];beep(500,.06);hudUpd()}},
 bomb:()=>boost('bomb'),rb:()=>boost('rb'),
 shots:()=>{if(G&&!G.over&&S.shots>0){S.shots--;G.shots+=5;save();beep(900);hudUpd()}},
 pause:()=>{if(G&&!G.over){G.paused=true;show(`<div class=panel><h2>⏸ Pause</h2><button class=btn data-a=resume>▶ ${T('Lanjut','Resume')}</button><button class="btn b2" data-a=play data-v=${G.n}>🔁 Restart</button><button class="btn b3" data-a=menu>🏠 ${T('Menu','Menu')}</button></div>`)}},
 resume:()=>{G.paused=false;show('')}};
ui.onclick=e=>{const b=e.target.closest('[data-a]');if(b&&A[b.dataset.a])A[b.dataset.a](b.dataset.v)};
hud.onclick=ui.onclick;
function boost(k){if(!G||G.shot||G.over||S[k]<1||G.cur.k)return;S[k]--;G.cur={c:G.cur.c,k};save();beep(650,.15);hudUpd()}
// ---------- game ----------
function pick(){const cs=[...new Set(cells().filter(x=>x[2].t!==1).map(x=>x[2].c))];const c=cs.length?cs[Math.floor(Math.random()*cs.length)]:0;if(G&&G.lv.i>2&&Math.random()<(S.pet==='star'?.22:.1))return{c,k:['rocket','lightning','star','crystal'][Math.floor(Math.random()*4)]};return{c}}
function start(n){if(n>500)return menu();const lv=n===0?endless():makeLevel(n);S.played++;
 const grid=[];for(let r=0;r<16;r++)grid.push(Array(r%2?9:10).fill(null));
 lv.grid.forEach((row,r)=>row.forEach((c,i)=>{if(c)grid[r][i]={c:c[0],t:c[1]}}));
 G={n,lv,grid,shots:lv.shots+(S.pet==='shots'?2:0),score:0,cnt:0,aim:-Math.PI/2,shot:null,parts:[],fall:[],over:false,paused:false,popped:0,time:lv.time,recoil:0,shake:0,shots0:lv.shots+(S.pet==='shots'?2:0)};
 G.cur=pick();G.next=pick();show('');
 hud.innerHTML=`<div class=top><span id=hl></span><span id=hs></span><span id=hh></span></div><div class=bar id=bb style="display:none"><i></i></div><div class=bot><button class=btn data-a=swap>🔄</button><button class="btn b2" data-a=bomb id=hb></button><button class="btn b2" data-a=rb id=hr></button><button class="btn b3" data-a=shots id=hx></button><button class=btn data-a=pause>⏸</button></div>`;hudUpd();if(!S.tut){S.tut=1;save();G.paused=true;show(`<div class=panel><h2>👋 ${T('Halo, aku Kirana!','Hi, I am Kirana!')}</h2><p>1️⃣ ${T('Sentuh dan geser untuk membidik.','Touch and drag to aim.')}</p><p>2️⃣ ${T('Lepas jari untuk menembak.','Release to shoot.')}</p><p>3️⃣ ${T('Cocokkan 3 warna sama atau lebih.','Match 3 or more of one color.')}</p><p>4️⃣ ${T('Putuskan gelembung dari atas agar jatuh.','Cut bubbles from the top so they fall.')}</p><button class=btn data-a=resume>▶ ${T('Mulai!','Start!')}</button></div>`)}}
function hudUpd(){if(!G)return;$('#hl').textContent=`Lv ${G.n} · ${G.lv.mode==='boss'?BOSSES[G.lv.w]:G.lv.mode}`;$('#hs').textContent='⭐ '+G.score;$('#hh').textContent=(G.lv.time?'⏱'+Math.ceil(G.time)+' ':'')+'🎯'+(G.lv.mode==='endless'?'∞':G.shots);
 $('#hb').textContent='💣'+S.bomb;$('#hr').textContent='🌈'+S.rb;$('#hx').textContent='➕'+S.shots;
 const bb=$('#bb');if(G.lv.boss){bb.style.display='block';bb.firstChild.style.width=Math.max(0,100-G.popped/G.lv.bossMax*100)+'%'}}
function shoot(){if(!G||G.shot||G.over||G.paused||G.shots<1)return;G.shots--;const sp=16;G.shot={x:SX,y:SY,vx:Math.cos(G.aim)*sp,vy:Math.sin(G.aim)*sp,k:G.cur};G.recoil=1;beep(420,.1,'square',.06);vib(10);hudUpd()}
function sparks(x,y,c,n=8){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=60+Math.random()*160;G.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.6,c})}}
function popList(list){let n=0;for(const[r,c]of list){const b=G.grid[r][c];if(!b)continue;G.grid[r][c]=null;n++;const[x,y]=pos(r,c);sparks(x,y,COL[b.c]||'#fff')}
 for(const[r,c]of list)for(const[a,b]of nb(r,c)){const q=get(a,b);if(q&&q.t===2)q.t=0}return n}
function drop(){const seen=new Set(),st=[];G.grid[0].forEach((b,c)=>{if(b){seen.add('0,'+c);st.push([0,c])}});
 while(st.length){const[r,c]=st.pop();for(const[a,b]of nb(r,c))if(get(a,b)&&!seen.has(a+','+b)){seen.add(a+','+b);st.push([a,b])}}
 let n=0;for(const[r,c,b]of cells())if(!seen.has(r+','+c)){G.grid[r][c]=null;const[x,y]=pos(r,c);G.fall.push({x,y,vy:0,b});n++}return n}
function attach(s){const rr=Math.round((s.y-R)/RH);let best=null,bd=1e9;
 for(let pass=0;pass<2&&!best;pass++)for(let r=Math.max(0,rr-2);r<=Math.min(15,rr+2);r++)for(let c=0;c<(r%2?9:10);c++){if(G.grid[r][c])continue;
  if(!pass&&r>0&&!nb(r,c).some(p=>get(...p)))continue;const[x,y]=pos(r,c),d=(x-s.x)**2+(y-s.y)**2;if(d<bd){bd=d;best=[r,c]}}
 const[r,c]=best,k=s.k;let n=0,gained=0;
 if(k.k==='bomb'){const[x,y]=pos(r,c);n=popList(cells().filter(([a,b])=>{const[px,py]=pos(a,b);return Math.hypot(px-x,py-y)<=R*3.3}).map(q=>[q[0],q[1]]));G.shake=.4;beep(120,.4,'sawtooth',.15);vib(60)}
 else if(k.k==='rocket'){n=popList(G.grid[r].map((b,i)=>b?[r,i]:null).filter(Boolean));G.shake=.25;beep(700,.3,'sawtooth',.1);vib(40)}
 else if(k.k==='lightning'){const[x0]=pos(r,c);n=popList(cells().filter(([a,b])=>Math.abs(pos(a,b)[0]-x0)<R).map(q=>[q[0],q[1]]));beep(1200,.25,'square',.08);vib(40)}
 else if(k.k==='rb'){const t=nb(r,c).map(p=>get(...p)).find(b=>b&&b.t===0);const col=t?t.c:k.c;n=popList(cells().filter(q=>q[2].t!==1&&q[2].c===col).map(q=>[q[0],q[1]]));beep(1000,.3,'triangle')}
 else{if(k.k==='star'){G.score+=300;beep(1300,.3,'triangle')}if(k.k==='crystal'){S.gems++;beep(1500,.3,'triangle')}G.grid[r][c]={c:k.c,t:0};const seen=new Set([r+','+c]),st=[[r,c]],grp=[];
  while(st.length){const p=st.pop();grp.push(p);for(const[a,b]of nb(...p)){const q=get(a,b);if(q&&q.t===0&&q.c===k.c&&!seen.has(a+','+b)){seen.add(a+','+b);st.push([a,b])}}}
  if(grp.length>=3){n=popList(grp);beep(520+n*30,.15,'triangle')}else beep(260,.05)}
 const f=drop();if(f){beep(200,.3);}
 G.popped+=n;S.popped+=n;mref().pop+=n;gained=n*10+Math.max(0,n-3)*15+f*20;G.score+=Math.round(gained*(S.pet==='score'?1.1:1));if(n>=6)vib([30,30,60]);
 S.coins+=Math.floor((n+f)/5);if(r>=LOSE&&!k.k)return end(false);
 const left=cells().filter(q=>q[2].t!==1).length;
 if(G.lv.mode==='endless'){if(++G.cnt%6===0||!left){if(!addRows())return end(false)}return}
 if(!left||(G.lv.boss&&G.popped>=G.lv.bossMax))return end(true);
 if(G.shots<1)return end(false)}
function end(win){G.over=true;hud.innerHTML='';
 const ratio=G.shots/G.shots0,st=win?(ratio>=.4?3:ratio>=.15?2:1):0;let bonus=win?G.shots*5:0;G.score+=bonus;
 if(win){S.wins++;mref().win++;if(S.pet==='bomb')S.bomb++;S.stars[G.n]=Math.max(S.stars[G.n]||0,st);if(G.n===S.unlocked&&G.n<500)S.unlocked++;const c=Math.floor((20+st*10+(G.lv.boss?100:0))*(S.pet==='coin'?1.2:1));S.coins+=c;if(G.lv.boss)S.gems+=5;bonus=c}
 S.best=Math.max(S.best,G.score);save();beep(win?880:150,.5,'triangle');
 setTimeout(()=>show(`<div class=panel><h2>${win?'🎉 '+T('MENANG!','VICTORY!'):(G.n===0?'🏁 GAME OVER':'😢 '+T('KALAH','DEFEAT'))}</h2><h1>${'★'.repeat(st)}${'☆'.repeat(3-st)}</h1><p>⭐ ${G.score}</p>${win?`<p>+🪙 ${bonus}${G.lv.boss?' +💎 5':''}</p>`:''}${win&&G.n<500?`<button class=btn data-a=play data-v=${G.n+1}>▶ ${T('Level berikutnya','Next level')}</button>`:''}<button class="btn b2" data-a=play data-v=${G.n}>🔁 ${T('Ulangi','Retry')}</button><button class="btn b3" data-a=map>🗺 ${T('Peta','Map')}</button></div>`),700)}
// ---------- input ----------
function aimAt(e){if(!G||G.over||G.paused)return;const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*W,y=(e.clientY-b.top)/b.height*H;
 const t=Math.min(-.12,Math.max(-Math.PI+.12,Math.atan2(y-SY,x-SX)));G.aim=e.type==='pointermove'?G.aim+(t-G.aim)*[.4,.7,1][(S.sens||3)-1]:t}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);aimAt(e)});cv.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='mouse')aimAt(e)});cv.addEventListener('pointerup',e=>{aimAt(e);shoot()});
// ---------- update/draw ----------
function update(dt){if(G.paused||G.over&&!G.shot&&0)return;
 G.recoil=Math.max(0,G.recoil-dt*5);G.shake=Math.max(0,G.shake-dt);
 if(G.lv.time&&!G.over){G.time-=dt;if(G.time<=0){G.time=0;end(false)}if(!(rec++%15))hudUpd()}
 const s=G.shot;if(s&&!G.over){for(let i=0;i<4;i++){s.x+=s.vx/4;s.y+=s.vy/4;
  if(s.x<R){s.x=R;s.vx=-s.vx;beep(330,.04)}if(s.x>W-R){s.x=W-R;s.vx=-s.vx;beep(330,.04)}
  let hit=s.y<=R;if(!hit)for(const[r,c]of cells().map(q=>q)){const[x,y]=pos(r,c);if((x-s.x)**2+(y-s.y)**2<(2*R-4)**2){hit=true;break}}
  if(hit){G.shot=null;attach(s);if(!G.over){G.cur=G.next;G.next=pick()}hudUpd();break}}}
 for(const p of G.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt;p.l-=dt}G.parts=G.parts.filter(p=>p.l>0);
 for(const f of G.fall){f.vy+=900*dt;f.y+=f.vy*dt}G.fall=G.fall.filter(f=>f.y<H+30)}
function bub(x,y,c,t=0,k){const r=R-1;let g;cx.save();cx.shadowColor='rgba(0,0,0,.3)';cx.shadowBlur=6;cx.shadowOffsetY=3;
 if(t===1){g=cx.createRadialGradient(x-5,y-6,2,x,y,r);g.addColorStop(0,'#ddd');g.addColorStop(1,'#556')}
 else if(k==='bomb'){g=cx.createRadialGradient(x-5,y-6,2,x,y,r);g.addColorStop(0,'#888');g.addColorStop(1,'#111')}
 else if(k==='rb'){g=cx.createLinearGradient(x-r,y-r,x+r,y+r);['#f55','#fd4','#5d8','#49f','#a6f'].forEach((q,i)=>g.addColorStop(i/4,q))}
 else{g=cx.createRadialGradient(x-5,y-6,2,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.3,COL[c]);g.addColorStop(1,COL[c])}
 cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,6.283);cx.fill();cx.restore();cx.strokeStyle='rgba(0,0,0,.25)';cx.lineWidth=1.5;cx.stroke();
 if(t===2){cx.fillStyle='rgba(200,240,255,.6)';cx.fill();cx.strokeStyle='#fff';cx.stroke()}
 const E={bomb:'💣',rocket:'🚀',lightning:'⚡',star:'⭐',crystal:'💎'};if(E[k])cx.fillText(E[k],x-8,y+5);
 cx.fillStyle='rgba(255,255,255,.75)';cx.beginPath();cx.ellipse(x-5,y-7,4.5,2.6,-.6,0,6.283);cx.fill()}
function bg(){const w=WORLDS[G?G.lv.w:0],g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,w[1]);g.addColorStop(1,w[2]);cx.fillStyle=g;cx.fillRect(0,0,W,H);
 const t=performance.now()/1000;cx.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<9;i++){cx.beginPath();cx.arc((i*97+t*8*(i%3+1))%420-30,(i*71+t*14)%700-30,10+i*3,0,6.283);cx.fill()}}
function guide(){let x=SX,y=SY,vx=Math.cos(G.aim)*5,vy=Math.sin(G.aim)*5,b=0;const pts=cells();cx.fillStyle='rgba(255,255,255,.85)';
 for(let i=0;i<160;i++){x+=vx;y+=vy;if(x<R||x>W-R){vx=-vx;x=Math.max(R,Math.min(W-R,x));if(++b>2)break}if(y<=R)break;
  if(pts.some(([r,c])=>{const[a,d]=pos(r,c);return(a-x)**2+(d-y)**2<(2*R-4)**2}))break;if(i%3===0&&i>4){cx.beginPath();cx.arc(x,y,2.5,0,6.283);cx.fill()}}}
function draw(){bg();cx.save();if(G.shake>0)cx.translate((Math.random()-.5)*8,(Math.random()-.5)*8);cx.font='14px sans-serif';
 cx.strokeStyle='rgba(255,80,120,.6)';cx.setLineDash([6,6]);cx.beginPath();const ly=R+(LOSE-.5)*RH;cx.moveTo(0,ly);cx.lineTo(W,ly);cx.stroke();cx.setLineDash([]);
 for(const[r,c,b]of cells()){const[x,y]=pos(r,c);bub(x,y,b.c,b.t)}
 for(const f of G.fall)bub(f.x,f.y,f.b.c,f.b.t);
 if(!G.shot&&!G.over)guide();
 const a=G.aim;cx.save();cx.translate(SX,SY);cx.fillStyle='#7a4bd8';cx.beginPath();cx.arc(0,12,34,0,6.283);cx.fill();cx.strokeStyle='#ffd93d';cx.lineWidth=4;cx.stroke();
 cx.rotate(a+Math.PI/2);cx.translate(0,G.recoil*8);const g=cx.createLinearGradient(-14,0,14,0);g.addColorStop(0,'#ff9ad5');g.addColorStop(.5,'#fff');g.addColorStop(1,'#c04fb0');cx.fillStyle=g;cx.beginPath();cx.roundRect(-14,-46,28,60,8);cx.fill();cx.strokeStyle='#8f1f64';cx.lineWidth=2;cx.stroke();cx.restore();
 if(!G.shot&&!G.over)bub(SX,SY,G.cur.c,0,G.cur.k);if(G.shot)bub(G.shot.x,G.shot.y,G.shot.k.c,0,G.shot.k.k);
 cx.fillStyle='#fff';cx.font='bold 11px sans-serif';cx.fillText('NEXT',SX+58,SY-6);bub(SX+72,SY+14,G.next.c,0);
 for(const p of G.parts){cx.globalAlpha=Math.max(0,p.l/.6);cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,3,0,6.283);cx.fill()}cx.globalAlpha=1;cx.restore()}
let last=0;function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;if(G){update(dt);draw()}else bg();requestAnimationFrame(loop)}
requestAnimationFrame(loop);menu();
if('serviceWorker'in navigator)navigator.serviceWorker.register('service-worker.js').catch(()=>{});

const NOTES=[523,659,784,880,784,659,587,698];let mi=0;setInterval(()=>{if(S.snd&&ac&&G&&!G.paused&&!G.over&&document.visibilityState==='visible')beep(NOTES[mi++%8]*(G.lv.boss?.5:1),.25,'sine',.025)},320);

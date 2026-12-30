import {WORLDS,BOSSES,makeLevel} from './levels.js';
const $=s=>document.querySelector(s),cv=$('#cv'),cb=$('#cb'),c3=$('#c3'),bx=cb.getContext('2d'),ui=$('#ui'),hud=$('#hud');let cx=cv.getContext('2d');
const R=18,W=360,H=640,RH=R*1.7320508,SX=180,SY=555,LOSE=14;
const COL=['#ff4d6d','#3d8bff','#3ddc84','#ffd93d','#a66bff','#ff8fd0','#ff9a3d','#2fe6d6','#4a3a5a'];
const KEY='kirana-save-v1';
let S={coins:100,gems:5,unlocked:1,stars:{},bomb:2,rb:2,shots:2,lang:'id',snd:true,vib:true,mus:true,voice:true,mv:.5,sv:1,ms:0,daily:'',streak:0,played:0,wins:0,best:0,popped:0};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const CB=['shots','coin','shots','score','star'],has=k=>S.pet===k||CB[S.cost||0]===k;
const IMG={};if(typeof Image!=='undefined')for(let i=0;i<5;i++)for(const k of['skin','pet']){const m=new Image();m.src=`assets/characters/${k}${i}.webp`;IMG[k+i]=m}
const rdy=m=>m&&m.complete&&m.naturalWidth;
const T=(id,en)=>S.lang==='id'?id:en;
let ac,G=null,rec=0;
function AC(){ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume();return ac}
function beep(f,d=.1,ty='sine',v=.1){if(!S.snd)return;try{AC();const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=f;g.gain.value=v*(S.sv??1);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
const vib=n=>{if(S.vib&&navigator.vibrate)navigator.vibrate(n)};
const show=h=>{ui.innerHTML=h;ui.style.display=h?'flex':'none'};
const pos=(r,c)=>[R+c*2*R+(r%2?R:0),R+r*RH];
const ok=(r,c)=>r>=0&&r<16&&c>=0&&c<(r%2?9:10);
const get=(r,c)=>ok(r,c)?G.grid[r][c]:null;
const nb=(r,c)=>(r%2?[[r,c-1],[r,c+1],[r-1,c],[r-1,c+1],[r+1,c],[r+1,c+1]]:[[r,c-1],[r,c+1],[r-1,c-1],[r-1,c],[r+1,c-1],[r+1,c]]).filter(p=>ok(...p));
const cells=()=>{const a=[];G.grid.forEach((row,r)=>row.forEach((b,c)=>b&&a.push([r,c,b])));return a};
// ---------- screens ----------
function menu(){G=null;hud.innerHTML='';show(`<div class=panel><img class=logo2 src=assets/images/logo.webp alt="Kirana Cantik – Bubble Blast 3D"><p>${T('Tembak gelembung, ledakkan warna, taklukkan semua level!','Shoot bubbles, blast colors, conquer every level!')}</p><p>🪙 ${S.coins} &nbsp; 💎 ${S.gems} &nbsp; ${T('Level terakhir','Latest level')}: ${S.unlocked}</p><p style="font-size:11px;opacity:.7;margin:0">v${VER}</p>${upd?`<button class="btn b3" data-a=updscr>🆕 ${T('Pembaruan tersedia','Update available')} v${upd.version}</button>`:''}<button class=btn data-a=play data-v=${S.unlocked}>▶ ${T('MAIN','PLAY')}</button><button class="btn b2" data-a=map>🗺 ${T('PETA LEVEL','LEVEL MAP')}</button><button class="btn b3" data-a=dc>📅 ${T('DAILY CHALLENGE','DAILY CHALLENGE')}</button><button class="btn b2" data-a=wheel>🎡 ${T('RODA KEBERUNTUNGAN','LUCKY WHEEL')}</button><button class="btn b3" data-a=cost>👗 ${T('KOLEKSI KARAKTER','CHARACTERS')}</button><button class="btn b2" data-a=ach>🏆 ${T('PENCAPAIAN','ACHIEVEMENTS')}</button><button class="btn b2" data-a=rush>🌈 Color Rush (8 ${T('warna','colors')})</button><button class="btn b3" data-a=endless>♾ Endless</button><button class="btn b2" data-a=pets>🐾 ${T('KOLEKSI PET','PETS')}</button><button class="btn b2" data-a=mis>📋 ${T('MISI','MISSIONS')}</button><button class="btn b3" data-a=daily>🎁 ${T('HADIAH HARIAN','DAILY REWARD')}</button><button class="btn b3" data-a=share data-v=game>📲 ${T('BAGIKAN KE WHATSAPP','SHARE ON WHATSAPP')}</button><button class="btn b2" data-a=shop>🛒 ${T('TOKO','SHOP')}</button><button class="btn b3" data-a=set>⚙ ${T('PENGATURAN & STATISTIK','SETTINGS & STATS')}</button><button class="btn b2" data-a=help>❓ ${T('PANDUAN','GUIDE')}</button></div>`)}
function mapScreen(w=Math.floor((S.unlocked-1)/100)){
 let b='';for(let i=1;i<=100;i++){const n=w*100+i,lk=n>S.unlocked,st=S.stars[n]||0;b+=`<button class="btn ${lk?'lock':''}" ${lk?'disabled':`data-a=play data-v=${n}`}>${i===100?'👑':i}<br>${lk?'🔒':'★'.repeat(st)+'☆'.repeat(3-st)}</button>`}
 show(`<div class=panel><h2>${WORLDS[w][0]}</h2><div class=tabs>${WORLDS.map((x,i)=>`<button class="btn b2" data-a=world data-v=${i}>${i+1}</button>`).join('')}</div><p>Boss: ${BOSSES[w]} (${T('level','level')} ${w*100+100})</p><div class=grid>${b}</div><button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`)}
function daily(){const d=new Date().toDateString();let m;
 if(S.daily===d)m=T('Hadiah hari ini sudah diambil. Kembali besok!','Already claimed today. Come back tomorrow!');
 else{const y=new Date(Date.now()-864e5).toDateString();S.streak=S.daily===y?S.streak%7+1:1;const c=50*S.streak,g=S.streak===7?10:S.streak>=4?2:0;S.coins+=c;S.gems+=g;S.daily=d;save();beep(880,.2);m=T(`Hari ke-${S.streak}/7: +${c} koin${g?` +${g} kristal`:''}!`,`Day ${S.streak}/7: +${c} coins${g?` +${g} gems`:''}!`)}
 show(`<div class=panel><h2>🎁 ${T('HADIAH HARIAN','DAILY REWARD')}</h2><p>${m}</p><button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`)}
let shopMsg='';
function shop(){show(`<div class=panel><h2>🛒 ${T('TOKO','SHOP')}</h2><p>🪙 ${S.coins} 💎 ${S.gems}</p>${[['bomb','💣 Bomb',50],['rb','🌈 Rainbow',60],['shots','➕ Extra Shots +5',40]].map(([k,n,p])=>`<button class=btn data-a=buy data-v=${k},${p}>${n} (${S[k]}) — 🪙${p}</button>`).join('')}<button class="btn b2" data-a=buy data-v=gem,10>💎 → 🪙 150 (10💎)</button><input id=cc class=inp placeholder="${T('Kode cheat','Cheat code')}" inputmode=numeric><button class="btn b3" data-a=cheat>🔑 ${T('Masukkan kode','Enter code')}</button><p>${shopMsg}</p><button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`)}
function setScreen(){show(`<div class=panel><h2>⚙ ${T('PENGATURAN','SETTINGS')}</h2><button class="btn b2" data-a=tg data-v=snd>🔊 ${T('Efek suara','Sound effects')}: ${S.snd?'ON':'OFF'}</button><button class="btn b2" data-a=tg data-v=mus>🎵 ${T('Musik','Music')}: ${S.mus?'ON':'OFF'}</button><button class="btn b2" data-a=tg data-v=voice>🗣 ${T('Suara Kirana','Kirana voice')}: ${S.voice?'ON':'OFF'}</button><button class="btn b2" data-a=mstyle>🎼 ${T('Gaya musik','Music style')}: ${[T('Ceria','Cheerful'),T('Santai','Relaxed'),T('Semangat','Energetic')][S.ms||0]}</button><p>🎵 ${T('Volume musik','Music volume')}<input id=mv type=range min=0 max=100 value=${Math.round((S.mv??.5)*100)}></p><p>🔊 ${T('Volume efek','Effects volume')}<input id=sv type=range min=0 max=100 value=${Math.round((S.sv??1)*100)}></p><button class="btn b2" data-a=tg data-v=vib>📳 ${T('Getar','Vibration')}: ${S.vib?'ON':'OFF'}</button><button class="btn b2" data-a=lang>🌐 ${S.lang==='id'?'Bahasa Indonesia':'English'}</button><p>📊 ${T('Main','Played')}: ${S.played} | ${T('Menang','Wins')}: ${S.wins} | ${T('Skor tertinggi','Best score')}: ${S.best} | ${T('Gelembung pecah','Popped')}: ${S.popped}</p><button class="btn b2" data-a=qual>✨ ${T('Kualitas grafis','Graphics quality')}: ${S.q===0?'2D · '+T('Rendah','Low'):'3D · '+T('Tinggi','High')}</button><button class="btn b2" data-a=sens>🎯 ${T('Sensitivitas bidik','Aim sensitivity')}: ${['Low','Mid','High'][(S.sens||3)-1]}</button><button class="btn b2" data-a=upd>🔄 ${T('Cek pembaruan','Check for updates')}</button><button class=btn data-a=backup>💾 Backup</button><button class=btn data-a=restore>📂 Restore</button><input id=rf type=file accept=.json hidden><div class=about><img class=dev src=assets/images/dev.webp alt="KIRANA CANTIK"><p><b>KIRANA CANTIK – BUBBLE BLAST 3D</b></p><p>${T('Dibuat oleh','Made by')} <b>KIRANA CANTIK</b></p><p style="font-size:12px;opacity:.8">Developer: KIRANA CANTIK · v${VER} · ${T('Mode offline','Offline mode')}</p></div><button class="btn b3" data-a=reset>🗑 ${T('Reset progres','Reset progress')}</button><button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`);
 $('#mv').oninput=e=>{S.mv=e.target.value/100;save()};$('#sv').oninput=e=>{S.sv=e.target.value/100;save();beep(700,.08)};
 $('#rf').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{Object.assign(S,JSON.parse(t));save();menu()}catch(x){alert('File tidak valid / Invalid file')}})}}
function help(){show(`<div class=panel><h2>❓ ${T('PANDUAN','GUIDE')}</h2><p>${T('Sentuh & geser untuk membidik, lepaskan untuk menembak. Cocokkan 3+ warna yang sama. Gelembung yang tergantung akan jatuh. 🔄 menukar bola. 💣 meledakkan area, 🌈 menghapus satu warna, ➕ menambah 5 tembakan. 🧊 es perlu 1 ledakan di sampingnya, ⚫ batu hanya jatuh bila tak tertopang. Bola spesial: 🚀 satu baris, ⚡ satu kolom, ⭐ bonus skor, 💎 kristal. Misi harian memberi hadiah. Mode: Classic, Limited Shots, Time Challenge, Boss Battle. Bintang tergantung sisa tembakan.','Touch & drag to aim, release to shoot. Match 3+ of one color. Unsupported bubbles fall. 🔄 swaps balls. 💣 blasts an area, 🌈 clears one color, ➕ adds 5 shots. Ice needs one adjacent pop to melt, stone only falls when unsupported. Ice ❄️ melts ice, chains and timers nearby; Magic 🪄 clears the adjacent color group; ⛓ chains need 2 adjacent pops; ? dark bubbles reveal when a neighbor pops; finishing a world boss gives a world reward. Rescue: free every caged animal 🐾. Treasure Hunt: find every 🎁. Boss wins open a treasure chest. Daily Challenge: one new level per day with bonus rewards. Lucky Wheel: 3 free spins a day. Special balls: 🔥 burns a line, ×2 doubles score, ⏲ red-ring bubbles explode when their number hits 0 (you lose 4 shots), so pop them first, bosses add rows every 7 shots, 🚀 clears a row, ⚡ a column, ⭐ bonus score, 💎 gem. Missions give rewards. Modes: Classic, Limited Shots, Time Challenge, Boss Battle. Stars depend on shots left.')}</p><button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`)}
const mref=()=>{const d=new Date().toDateString();if(!S.m||S.m.d!==d)S.m={d,pop:0,win:0,cl:[]};return S.m};
const MIS=[['pop',60,'Pecahkan 60 gelembung','Pop 60 bubbles',40,0],['pop',200,'Pecahkan 200 gelembung','Pop 200 bubbles',80,0],['win',2,'Menangkan 2 level','Win 2 levels',60,0],['win',5,'Menangkan 5 level','Win 5 levels',100,2]];
function missions(){const m=mref();show(`<div class=panel><h2>📋 ${T('MISI HARIAN','DAILY MISSIONS')}</h2>${MIS.map((q,i)=>{const v=Math.min(m[q[0]],q[1]),done=m.cl.includes(i);return `<p>${T(q[2],q[3])} (${v}/${q[1]})</p>${done?'<p>✅</p>':v>=q[1]?`<button class=btn data-a=claim data-v=${i}>🎁 +🪙${q[4]}${q[5]?' +💎'+q[5]:''}</button>`:''}`}).join('')}<button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`)}
const PETS=[['🐰','Kelinci Crystal','Crystal Bunny','coin',200,'+20% koin kemenangan','+20% win coins'],['🐱','Kucing Pink','Pink Cat','shots',150,'+2 tembakan tiap level','+2 shots per level'],['🐉','Naga Mini','Mini Dragon','bomb',300,'+1 Bomb tiap menang','+1 Bomb per win'],['🦄','Unicorn Rainbow','Rainbow Unicorn','star',400,'bola spesial lebih sering','more special balls'],['🐻','Beruang Candy','Candy Bear','score',250,'+10% skor','+10% score']];
function pets(){S.pets=S.pets||[];show(`<div class=panel><h2>🐾 ${T('KOLEKSI PET','PET COLLECTION')}</h2><p>🪙 ${S.coins}</p>${PETS.map((p,i)=>{const own=S.pets.includes(p[3]);return `<img class=pic src=assets/characters/pet${i}.webp alt=""><p><b>${T(p[1],p[2])}</b><br>${T(p[5],p[6])}</p><button class="btn ${S.pet===p[3]?'b2':''}" data-a=${own?'equip':'buypet'} data-v=${i}>${own?(S.pet===p[3]?'✅ '+T('Dipakai','Equipped'):T('Pakai','Equip')):'🪙 '+p[4]}</button>`}).join('')}<button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`)}
function endless(){const mk=l=>Array.from({length:l},()=>[Math.floor(Math.random()*5),0]);return{n:0,w:Math.floor(Math.random()*10),i:0,boss:false,mode:'endless',colors:5,grid:[mk(10),mk(9),mk(10),mk(9),mk(10)],count:49,shots:9999,time:0,bossMax:0}}
function rush(){const mk=l=>Array.from({length:l},()=>[Math.floor(Math.random()*8),0]),g=[];for(let r=0;r<5;r++)g.push(mk(r%2?9:10));return{n:-2,w:Math.floor(Math.random()*10),i:0,boss:false,mode:'colorful',colors:8,grid:g,count:48,shots:130,time:0,bossMax:0}}
function addRows(){const mk=l=>Array.from({length:l},()=>({c:Math.floor(Math.random()*(G.lv.colors||5)),t:0}));G.grid.unshift(mk(10),mk(9));const gone=G.grid.splice(16,2);if(gone.some(r=>r.some(Boolean)))return false;return cells().every(([r])=>r<LOSE)}
const ACH=[['Pemula','Beginner',()=>S.wins>=1,30],['Pemenang 10x','10 Wins',()=>S.wins>=10,80],['Pemecah 500','500 Popped',()=>S.popped>=500,60],['Level 50','Level 50',()=>S.unlocked>=50,150],['Pecinta Pet','Pet Lover',()=>(S.pets||[]).length>=1,50]];
function achs(){S.ach=S.ach||[];show(`<div class=panel><h2>🏆 ${T('PENCAPAIAN','ACHIEVEMENTS')}</h2>${ACH.map((a,i)=>{const d=a[2](),c=S.ach.includes(i);return `<p>${c?'✅':d?'🏆':'🔒'} ${T(a[0],a[1])}</p>${d&&!c?`<button class=btn data-a=aclaim data-v=${i}>🎁 +🪙${a[3]}</button>`:''}`}).join('')}<button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`)}
const WH=[['🪙 +30',()=>S.coins+=30],['🪙 +80',()=>S.coins+=80],['🪙 +150',()=>S.coins+=150],['💎 +2',()=>S.gems+=2],['💣 +1',()=>S.bomb++],['🌈 +1',()=>S.rb++],['➕ +1',()=>S.shots++],['💎 +5',()=>S.gems+=5]],WC=['#ff6fb5','#7fe9ff','#ffd93d','#a66bff'];let whDeg=0,spinning=false;
function wheel(){const d=new Date().toDateString();if(!S.wh||S.wh.d!==d)S.wh={d,n:0};const left=3-S.wh.n,N=WH.length;
 show(`<div class=panel><h2>🎡 ${T('RODA KEBERUNTUNGAN','LUCKY WHEEL')}</h2><div class=wheelbox><div class=ptr>▼</div><div id=wheel style="transform:rotate(${whDeg}deg);background:conic-gradient(${WH.map((w,i)=>`${WC[i%4]} ${i*100/N}% ${(i+1)*100/N}%`).join(',')})">${WH.map((w,i)=>`<span style="transform:rotate(${(i+.5)*360/N}deg) translateY(-82px)">${w[0]}</span>`).join('')}</div></div><p id=wr>${T('Sisa putaran hari ini','Spins left today')}: ${left}</p><button id=spinbtn class=btn data-a=spin ${left?'':'disabled'}>🎲 ${T('PUTAR','SPIN')}</button><button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`)}
const COST=[['Pink Princess','👑',0,0],['Crystal Queen','💎',200,170],['Rainbow Girl','🌈',150,300],['Golden Princess','✨',250,45],['Magic Star','⭐',500,230]];
const CBT=[['+2 tembakan tiap level','+2 shots per level'],['+20% koin kemenangan','+20% win coins'],['+2 tembakan tiap level','+2 shots per level'],['+10% skor','+10% score'],['bola spesial lebih sering','more special balls']];
function costs(){S.cs=S.cs||[0];show(`<div class=panel><h2>👗 ${T('KOLEKSI KARAKTER','CHARACTERS')}</h2><p>🪙 ${S.coins}</p>${COST.map((c,i)=>`<img class=pic src=assets/characters/skin${i}.webp alt=""><p><b>Kirana ${c[0]}</b><br>${T(CBT[i][0],CBT[i][1])}</p><button class="btn ${(S.cost||0)===i?'b2':''}" data-a=${S.cs.includes(i)?'wear':'buycost'} data-v=${i}>${S.cs.includes(i)?((S.cost||0)===i?'✅ '+T('Dipakai','Worn'):T('Pakai','Wear')):'🪙 '+c[2]}</button>`).join('')}<button class="btn b3" data-a=menu>${T('Kembali','Back')}</button></div>`)}
const VER=23,PAGE='https://kirana-cantik-creator.github.io/GAME-BALON/',APKURL='https://github.com/kirana-cantik-creator/GAME-BALON/releases/download/apk-terbaru/Kirana-Bubble-Blast.apk';
const NATIVE=!!(globalThis.Capacitor&&globalThis.Capacitor.isNativePlatform&&globalThis.Capacitor.isNativePlatform());let upd=null;
const openUrl=u=>{const B=globalThis.Capacitor&&globalThis.Capacitor.Plugins&&globalThis.Capacitor.Plugins.Browser;if(B&&B.open)B.open({url:u});else window.open(u,'_blank')};
async function checkUpd(manual){try{const r=await fetch(PAGE+'version.json?t='+Date.now(),{cache:'no-store'}),j=await r.json();upd=j.version>VER?j:null;if(manual)updScreen(j)}catch(e){if(manual)updScreen(null)}}
function updScreen(j){show(`<div class=panel><h2>🔄 ${T('PEMBARUAN','UPDATE')}</h2>${!j?`<p>${T('Tidak bisa memeriksa. Pastikan internet aktif.','Cannot check. Make sure you are online.')}</p>`:j.version>VER?`<p>🆕 ${T('Versi baru tersedia','New version available')}: v${j.version}</p><p>${j.catatan||''}</p><button class=btn data-a=getapk>⬇ ${T('Unduh & pasang pembaruan','Download & install update')}</button><p style="font-size:12px">${T('Setelah selesai diunduh, buka file APK lalu pilih Perbarui/Install. Data permainan tetap aman.','When the download finishes, open the APK and tap Update/Install. Your progress is kept.')}</p>`:`<p>✅ ${T('Kamu sudah memakai versi terbaru','You have the latest version')} (v${VER})</p>`}<button class="btn b3" data-a=set>${T('Kembali','Back')}</button></div>`)}
const A={share:v=>openUrl('https://wa.me/?text='+encodeURIComponent(shareMsg(v))),mstyle:()=>{S.ms=((S.ms||0)+1)%3;save();beep(800,.1);setScreen()},upd:()=>{show(`<div class=panel><p>⏳ ${T('Memeriksa pembaruan...','Checking for updates...')}</p></div>`);checkUpd(true)},updscr:()=>updScreen(upd),getapk:()=>openUrl((upd&&upd.apk)||APKURL),cheat:()=>{const v=(($('#cc')||{}).value||'').trim();if(v==='170845'){S.coins+=1000000;save();beep(1200,.4,'triangle');shopMsg=T('Kode benar! +1.000.000 koin','Code accepted! +1,000,000 coins')}else{shopMsg=T('Kode salah','Wrong code');beep(150,.2)}shop()},rush:()=>start(-2),qual:()=>{S.q=S.q===0?1:0;save();setScreen()},dc:()=>start(-1),wheel,cost:costs,
 spin:()=>{if(spinning)return;const d=new Date().toDateString();if(!S.wh||S.wh.d!==d)S.wh={d,n:0};if(S.wh.n>=3)return;S.wh.n++;save();spinning=true;
  const N=WH.length,seg=360/N,i=Math.floor(Math.random()*N),jit=(Math.random()-.5)*seg*.6,cur=((whDeg%360)+360)%360;
  whDeg+=360*5+((360-((i*seg+seg/2+jit+cur)%360))%360);
  const el=$('#wheel'),sb=$('#spinbtn');if(el){el.style.transition='transform 4s cubic-bezier(.12,.6,.1,1)';el.style.transform=`rotate(${whDeg}deg)`}if(sb)sb.disabled=true;
  for(let k=0;k<26;k++)setTimeout(()=>beep(500+k*12,.03,'square',.04),4000*(1-Math.pow(1-k/26,2)));
  setTimeout(()=>{spinning=false;WH[i][1]();save();beep(1000,.4,'triangle');vib(40);const wr=$('#wr'),b2=$('#spinbtn');if(wr)wr.textContent=T('Hadiah','Prize')+': '+WH[i][0]+' — '+T('sisa','left')+' '+(3-S.wh.n);if(b2)b2.disabled=S.wh.n>=3},4100)},
 buycost:v=>{S.cs=S.cs||[0];const c=COST[+v];if(S.coins<c[2])return beep(150,.2);S.coins-=c[2];S.cs.push(+v);S.cost=+v;save();beep(900,.3);costs()},
 wear:v=>{S.cost=+v;save();beep(600,.1);costs()},
 ach:achs,aclaim:v=>{S.ach=S.ach||[];const a=ACH[+v];if(a[2]()&&!S.ach.includes(+v)){S.ach.push(+v);S.coins+=a[3];save();beep(900,.2)}achs()},pets,endless:()=>start(0),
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
function pick(){const cs=[...new Set(cells().filter(x=>x[2].t!==1).map(x=>x[2].c))];let c=cs.length?cs[Math.floor(Math.random()*cs.length)]:0;if(G){const bb=cells().filter(q=>q[2].t===3);if(bb.length&&Math.random()<.6)c=bb[Math.floor(Math.random()*bb.length)][2].c}if(G&&G.lv.i>2&&Math.random()<(has('star')?.22:.1))return{c,k:(a=>a[Math.floor(Math.random()*a.length)])(['rocket','lightning','star','crystal','fire','double','ice','magic'])};return{c}}
function start(n){if(n>1000)return menu();const lv=n===0?endless():n===-2?rush():n<0?makeLevel(10+Math.floor(Date.now()/864e5)%400):makeLevel(n);S.played++;
 const grid=[];for(let r=0;r<16;r++)grid.push(Array(r%2?9:10).fill(null));
 lv.grid.forEach((row,r)=>row.forEach((c,i)=>{if(c)grid[r][i]={c:c[0],t:c[1],cd:c[1]===3?24:0,h:c[1]===4?2:0,dk:c[3]||0,a:c[2]||0,e:c[2]?(lv.mode==='treasure'?'🎁':'🐰🐱🐻🦄🐉'.match(/./gu)[(r+i)%5]):''}}));
 G={n,lv,grid,shots:lv.shots+(has('shots')?2:0),score:0,cnt:0,bc:0,rescued:0,mood:'greet',moodT:2.5,dbl:0,aim:-Math.PI/2,shot:null,parts:[],fall:[],over:false,paused:false,popped:0,time:lv.time,recoil:0,shake:0,shots0:lv.shots+(has('shots')?2:0)};
 G.cur=pick();G.next=pick();show('');setTimeout(()=>say('start',true),700);
 hud.innerHTML=`<div class=top><span id=hl></span><span id=hs></span><span id=hh></span></div><div class=bar id=bb style="display:none"><i></i></div><div class=bot><button class=btn data-a=swap>🔄</button><button class="btn b2" data-a=bomb id=hb></button><button class="btn b2" data-a=rb id=hr></button><button class="btn b3" data-a=shots id=hx></button><button class=btn data-a=pause>⏸</button></div>`;hudUpd();if(!S.tut){S.tut=1;save();G.paused=true;show(`<div class=panel><h2>👋 ${T('Halo, aku Kirana!','Hi, I am Kirana!')}</h2><p>1️⃣ ${T('Sentuh dan geser untuk membidik.','Touch and drag to aim.')}</p><p>2️⃣ ${T('Lepas jari untuk menembak.','Release to shoot.')}</p><p>3️⃣ ${T('Cocokkan 3 warna sama atau lebih.','Match 3 or more of one color.')}</p><p>4️⃣ ${T('Putuskan gelembung dari atas agar jatuh.','Cut bubbles from the top so they fall.')}</p><button class=btn data-a=resume>▶ ${T('Mulai!','Start!')}</button></div>`)}}
function hudUpd(){if(!G)return;$('#hl').textContent=`${G.n===-2?'Color Rush':G.n<0?'Daily':'Lv '+G.n} · ${G.lv.mode==='boss'?BOSSES[G.lv.w]:G.lv.mode}`;$('#hs').textContent='⭐ '+G.score;$('#hh').textContent=(G.lv.animals?(G.lv.mode==='treasure'?'🎁':'🐾')+G.rescued+'/'+G.lv.animals+' ':'')+(G.lv.boss?'👹'+((G.lv.w>=8?11:9)-G.bc%(G.lv.w>=8?11:9))+' ':'')+(G.lv.time?'⏱'+Math.ceil(G.time)+' ':'')+'🎯'+(G.lv.mode==='endless'?'∞':G.shots);
 $('#hb').textContent='💣'+S.bomb;$('#hr').textContent='🌈'+S.rb;$('#hx').textContent='➕'+S.shots;
 const bb=$('#bb');if(G.lv.boss){bb.style.display='block';bb.firstChild.style.width=Math.max(0,100-G.popped/G.lv.bossMax*100)+'%'}}
function shoot(){if(!G||G.shot||G.over||G.paused||G.shots<1)return;if(!isFinite(G.aim))G.aim=-Math.PI/2;G.shots--;if(G.shots===3)say('low');const sp=16;G.shot={x:SX,y:SY,vx:Math.cos(G.aim)*sp,vy:Math.sin(G.aim)*sp,k:G.cur};G.recoil=1;beep(420,.1,'square',.06);vib(10);hudUpd()}
function sparks(x,y,c,n=(T3&&S.q!==0?12:8)){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=60+Math.random()*160;G.parts.push({x,y,z:0,vz:(Math.random()-.3)*220,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.6,c})}}
function popList(list){let n=0;for(const[r,c]of list){const b=G.grid[r][c];if(!b)continue;G.grid[r][c]=null;n++;if(b.a)G.rescued++;const[x,y]=pos(r,c);sparks(x,y,COL[b.c]||'#fff')}
 for(const[r,c]of list)for(const[a,b]of nb(r,c)){const q=get(a,b);if(q&&q.t===2)q.t=0;if(q&&q.t===4&&--q.h<=0)q.t=0;if(q&&q.dk)q.dk=0}return n}
function drop(){const seen=new Set(),st=[];G.grid[0].forEach((b,c)=>{if(b){seen.add('0,'+c);st.push([0,c])}});
 while(st.length){const[r,c]=st.pop();for(const[a,b]of nb(r,c))if(get(a,b)&&!seen.has(a+','+b)){seen.add(a+','+b);st.push([a,b])}}
 let n=0;for(const[r,c,b]of cells())if(!seen.has(r+','+c)){G.grid[r][c]=null;const[x,y]=pos(r,c);G.fall.push({x,y,vy:0,b});n++;if(b.a)G.rescued++}return n}
function attach(s){const rr=Math.round((s.y-R)/RH);let best=null,bd=1e9;
 for(let pass=0;pass<3&&!best;pass++)for(let r=pass===2?0:Math.max(0,rr-2);r<=(pass===2?15:Math.min(15,rr+2));r++)for(let c=0;c<(r%2?9:10);c++){if(G.grid[r][c])continue;
  if(!pass&&r>0&&!nb(r,c).some(p=>get(...p)))continue;const[x,y]=pos(r,c),d=(x-s.x)**2+(y-s.y)**2;if(d<bd){bd=d;best=[r,c]}}
 if(!best)return end(false);const[r,c]=best,k=s.k;let n=0,gained=0;
 if(k.k==='bomb'){const[x,y]=pos(r,c);n=popList(cells().filter(([a,b])=>{const[px,py]=pos(a,b);return Math.hypot(px-x,py-y)<=R*3.3}).map(q=>[q[0],q[1]]));G.shake=.4;beep(120,.4,'sawtooth',.15);vib(60)}
 else if(k.k==='fire'){const m=Math.hypot(s.vx,s.vy)||1,dx=s.vx/m,dy=s.vy/m;n=popList(cells().filter(([a,b])=>{const[px,py]=pos(a,b);for(let d=0;d<=R*8;d+=R*.8)if(Math.hypot(px-(s.x+dx*d),py-(s.y+dy*d))<R*.9)return true;return false}).map(q=>[q[0],q[1]]));G.shake=.25;beep(300,.3,'sawtooth',.1);vib(30)}
 else if(k.k==='magic'){const t0=nb(r,c).map(p=>[...p,get(...p)]).find(q=>q[2]&&(q[2].t===0||q[2].t===3));if(t0){const col=t0[2].c,seen=new Set([t0[0]+','+t0[1]]),st=[[t0[0],t0[1]]],grp=[];while(st.length){const p=st.pop();grp.push(p);for(const[a,b]of nb(...p)){const q=get(a,b);if(q&&(q.t===0||q.t===3)&&q.c===col&&!seen.has(a+','+b)){seen.add(a+','+b);st.push([a,b])}}}n=popList(grp)}beep(1100,.3,'sine');vib(30)}
 else if(k.k==='rocket'){n=popList(G.grid[r].map((b,i)=>b?[r,i]:null).filter(Boolean));G.shake=.25;beep(700,.3,'sawtooth',.1);vib(40)}
 else if(k.k==='lightning'){const[x0]=pos(r,c);n=popList(cells().filter(([a,b])=>Math.abs(pos(a,b)[0]-x0)<R).map(q=>[q[0],q[1]]));beep(1200,.25,'square',.08);vib(40)}
 else if(k.k==='rb'){const t=nb(r,c).map(p=>get(...p)).find(b=>b&&b.t===0);const col=t?t.c:k.c;n=popList(cells().filter(q=>q[2].t!==1&&q[2].c===col).map(q=>[q[0],q[1]]));beep(1000,.3,'triangle')}
 else{if(k.k==='ice'){const[x,y]=pos(r,c);cells().forEach(([a,b,q])=>{const[px,py]=pos(a,b);if(Math.hypot(px-x,py-y)<=R*3.3){if(q.t===2||q.t===3||q.t===4)q.t=0;q.dk=0}});beep(1400,.3,'triangle')}if(k.k==='double'){G.dbl=4;beep(1100,.3,'triangle')}if(k.k==='star'){G.score+=300;beep(1300,.3,'triangle')}if(k.k==='crystal'){S.gems++;beep(1500,.3,'triangle')}G.grid[r][c]={c:k.c,t:0};const seen=new Set([r+','+c]),st=[[r,c]],grp=[];
  while(st.length){const p=st.pop();grp.push(p);for(const[a,b]of nb(...p)){const q=get(a,b);if(q&&(q.t===0||q.t===3)&&q.c===k.c&&!seen.has(a+','+b)){seen.add(a+','+b);st.push([a,b])}}}
  if(grp.length>=3){n=popList(grp);beep(520+n*30,.15,'triangle')}else beep(260,.05)}
 const f=drop();if(f){beep(200,.3);}
 if(n>=8){mood('shock',1.6);say('combo')}else if(n>=5)say('combo');if(k.k==='star'||k.k==='crystal'){mood('gift',1.8);say('gift')}G.popped+=n;S.popped+=n;mref().pop+=n;gained=n*10+Math.max(0,n-3)*15+f*20;G.score+=Math.round(gained*(has('score')?1.1:1)*(G.dbl>0?2:1));if(G.dbl>0)G.dbl--;if(n>=6)vib([30,30,60]);
 S.coins+=Math.floor((n+f)/5);if(r>=LOSE-3&&r<LOSE)say('danger');if(r>=LOSE&&!k.k)return end(false);
 for(const q of cells())if(q[2].t===3&&--q[2].cd<=0){const[px2,py2]=pos(q[0],q[1]);sparks(px2,py2,'#ff3b3b',16);G.grid[q[0]][q[1]]=null;drop();G.shots=Math.max(0,G.shots-4);G.shake=.6;mood('shock',1.6);say('danger');beep(90,.5,'sawtooth',.2);vib([80,40,80])}
 if(G.lv.boss&&G.popped<G.lv.bossMax&&++G.bc%(G.lv.w>=8?11:9)===0){if(!addRows())return end(false);G.shake=.5;beep(100,.4,'sawtooth',.15)}
 const left=cells().filter(q=>q[2].t!==1).length;
 if(G.lv.mode==='endless'){if(++G.cnt%6===0||!left){if(!addRows())return end(false)}return}
 if(!left||(G.lv.animals&&G.rescued>=G.lv.animals)||(G.lv.boss&&G.popped>=G.lv.bossMax))return end(true);
 if(G.shots<1)return end(false)}
function end(win){G.over=true;say(win?'win':'lose',true);G.mood=win?'win':'lose';G.moodT=99;hud.innerHTML='';
 const ratio=G.shots/G.shots0,st=win?(ratio>=.4?3:ratio>=.15?2:1):0;let bonus=win?G.shots*5:0;G.score+=bonus;
 if(win){S.wins++;mref().win++;if(has('bomb'))S.bomb++;S.stars[G.n]=Math.max(S.stars[G.n]||0,st);if(G.n===S.unlocked&&G.n<1000)S.unlocked++;const c=Math.floor((20+st*10+(G.lv.boss?100:0))*(has('coin')?1.2:1));S.coins+=c;if(G.lv.boss)S.gems+=5;bonus=c;if(G.n===-1&&S.dc!==new Date().toDateString()){S.dc=new Date().toDateString();S.coins+=100;S.gems+=3;bonus+=100}}
 let chest='';if(win&&G.lv.animals){S.gems+=G.lv.mode==='treasure'?2:1;chest=G.lv.mode==='treasure'?'🎁 +💎2':'🐾 +💎1'}if(win&&G.lv.boss&&G.n>0){const q=Math.random();if(q<.4){S.coins+=200;chest='🧰 +🪙200'}else if(q<.7){S.gems+=10;chest='🧰 +💎10'}else{S.bomb+=3;S.rb+=3;chest='🧰 +💣3 +🌈3'}}
 if(win&&G.n>0&&G.n%100===0&&!(S.wr||[]).includes(G.n/100)){S.wr=(S.wr||[]).concat(G.n/100);S.gems+=20;S.coins+=300;chest+=' 🌍 +💎20 +🪙300'}
 S.best=Math.max(S.best,G.score);save();win?[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.25,'triangle'),i*120)):beep(150,.5,'triangle');
 setTimeout(()=>{try{show(`<div class=panel><h2>${win?'🎉 '+T('MENANG!','VICTORY!'):(G.n===0?'🏁 GAME OVER':'😢 '+T('KALAH','DEFEAT'))}</h2><h1>${'★'.repeat(st)}${'☆'.repeat(3-st)}</h1><p>⭐ ${G.score}</p>${chest?`<p>${chest}</p>`:''}${win?`<p>+🪙 ${bonus}${G.lv.boss?' +💎 5':''}</p>`:''}${win&&G.n>0&&G.n<1000?`<button class=btn data-a=play data-v=${G.n+1}>▶ ${T('Level berikutnya','Next level')}</button>`:''}<button class="btn b2" data-a=play data-v=${G.n}>🔁 ${T('Ulangi','Retry')}</button><button class="btn b2" data-a=share data-v=score>📲 ${T('Bagikan skor ke WhatsApp','Share score on WhatsApp')}</button><button class="btn b3" data-a=map>🗺 ${T('Peta','Map')}</button></div>`)}catch(e){showErr(e,'panel');show(`<div class=panel><h2>${win?'🎉':'😢'}</h2><button class=btn data-a=play data-v=${G.n}>🔁</button><button class="btn b3" data-a=map>🗺</button><button class="btn b3" data-a=menu>🏠</button></div>`)}},700)}
// ---------- input ----------
function aimAt(e){if(!G||G.over||G.paused)return;const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*W,y=(e.clientY-b.top)/b.height*H;
 const t=Math.min(-.12,Math.max(-Math.PI+.12,Math.atan2(y-SY,x-SX)));if(!isFinite(t))return;G.aim=e.type==='pointermove'?G.aim+(t-G.aim)*[.4,.7,1][(S.sens||3)-1]:t}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);aimAt(e)});cv.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='mouse')aimAt(e)});cv.addEventListener('pointerup',e=>{aimAt(e);shoot()});
// ---------- update/draw ----------
function update(dt){if(G.paused||G.over&&!G.shot&&0)return;
 G.recoil=Math.max(0,G.recoil-dt*5);G.shake=Math.max(0,G.shake-dt);if(G.moodT>0&&(G.moodT-=dt)<=0&&!G.over)G.mood='idle';if(G.sayT>0)G.sayT-=dt;
 if(G.lv.time&&!G.over){G.time-=dt;if(G.time<=0){G.time=0;end(false)}if(!(rec++%15))hudUpd()}
 const s=G.shot;if(s&&!G.over){if((s.age=(s.age||0)+dt)>12){G.shot=null;s.y=Math.max(R,Math.min(s.y,SY));s.x=Math.max(R,Math.min(W-R,s.x));attach(s);if(!G.over){G.cur=G.next;G.next=pick()}hudUpd()}else for(let i=0;i<4;i++){s.x+=s.vx/4;s.y+=s.vy/4;
  if(s.x<R){s.x=R;s.vx=-s.vx;beep(330,.04)}if(s.x>W-R){s.x=W-R;s.vx=-s.vx;beep(330,.04)}
  let hit=s.y<=R;if(!hit)for(const[r,c]of cells().map(q=>q)){const[x,y]=pos(r,c);if((x-s.x)**2+(y-s.y)**2<(2*R-4)**2){hit=true;break}}
  if(hit){G.shot=null;attach(s);if(!G.over){G.cur=G.next;G.next=pick()}hudUpd();break}}}
 for(const p of G.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z=(p.z||0)+(p.vz||0)*dt;p.vy+=300*dt;p.l-=dt}G.parts=G.parts.filter(p=>p.l>0);
 for(const f of G.fall){f.vy+=900*dt;f.y+=f.vy*dt}G.fall=G.fall.filter(f=>f.y<H+30)}
let T3=null,nul=null,FDT=.016;const B3=[],D3=[],P3=[];const NUL=()=>nul||(nul=document.createElement('canvas').getContext('2d'));
function over(x,y,t,k,e){const r=R-1;
 if(t===2){cx.fillStyle='rgba(200,240,255,.5)';cx.beginPath();cx.arc(x,y,r,0,6.283);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=1.5;cx.stroke()}
 if(t===3){cx.strokeStyle='#f22';cx.lineWidth=3;cx.beginPath();cx.arc(x,y,r,0,6.283);cx.stroke()}
 if(t===4){cx.strokeStyle='#888';cx.lineWidth=4;cx.setLineDash([3,3]);cx.beginPath();cx.arc(x,y,r,0,6.283);cx.stroke();cx.setLineDash([])}
 const E={bomb:'💣',rocket:'🚀',lightning:'⚡',star:'⭐',crystal:'💎',fire:'🔥',double:'×2',ice:'❄️',magic:'🪄'};cx.font='14px sans-serif';cx.fillStyle='#fff';if(E[k])cx.fillText(E[k],x-8,y+5);if(e)cx.fillText(e,x-8,y+5)}
function render3D(){const on=!!T3&&S.q!==0;c3.style.display=on?'block':'none';if(!on)return;const{R3,sc,cam,mesh,MAX,dummy,col}=T3;let n=0;
 for(const o of B3){if(n>=MAX)break;const[x,y,c,t,k]=o;dummy.position.set(x,-y,0);dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix);
  col.set(t===1?'#9a9aa8':k==='bomb'?'#2a2a38':k==='rb'?`hsl(${(performance.now()/8)%360},90%,60%)`:(COL[c]||'#ffffff'));mesh.setColorAt(n,col);n++}
 mesh.count=n;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 const{can,barrel,rec,dots,pts}=T3;can.visible=!!G;if(G){barrel.rotation.z=-G.aim-Math.PI/2;rec.position.y=-G.recoil*8}
 let m=0;dummy.scale.setScalar(1);for(const[x,y]of D3){if(m>=120)break;dummy.position.set(x,-y,20);dummy.updateMatrix();dots.setMatrixAt(m++,dummy.matrix)}dots.count=m;dots.instanceMatrix.needsUpdate=true;
 m=0;for(const p of P3){if(m>=400)break;dummy.position.set(p.x,-p.y,p.z||0);dummy.scale.setScalar(Math.max(.1,p.l/.6)*1.4);dummy.updateMatrix();pts.setMatrixAt(m,dummy.matrix);col.set(p.c);pts.setColorAt(m,col);m++}pts.count=m;pts.instanceMatrix.needsUpdate=true;if(pts.instanceColor)pts.instanceColor.needsUpdate=true;dummy.scale.setScalar(1);
 const sh=G&&G.shake>0?8:0,sx=(Math.random()-.5)*sh,sy=(Math.random()-.5)*sh;cam.position.set(W/2+sx,-H/2+sy,700);cam.lookAt(W/2+sx,-H/2+sy,0);
 const w=G?G.lv.w:0,deco=T3.deco;if(T3.dw!==w){T3.dw=w;for(let i=0;i<T3.dd.length;i++)deco.setColorAt(i,col.set(i%3?WORLDS[w][1]:'#ffffff'));deco.instanceColor.needsUpdate=true}
 if(!T3.lite){deco.visible=true;const t=performance.now()/1000,H2=H+80;T3.dd.forEach((o,i)=>{const y=(((o.y-t*o.v)%H2)+H2)%H2-40;dummy.position.set(o.x+Math.sin(t*.5+o.ph)*14,-y,o.z);dummy.scale.setScalar(o.s);dummy.updateMatrix();deco.setMatrixAt(i,dummy.matrix)});deco.instanceMatrix.needsUpdate=true;dummy.scale.setScalar(1)}else deco.visible=false;
 R3.render(sc,cam);
 if(G&&!G.paused){T3.frames++;T3.acc+=FDT;if(T3.frames>=150){const avg=T3.acc/T3.frames;T3.frames=0;T3.acc=0;
  if(avg>.03){if(T3.pr>1){T3.pr=1;R3.setPixelRatio(1);R3.setSize(W,H,false)}else if(!T3.lite)T3.lite=true;else if(avg>.05){S.q=0;save()}}}}}
function init3(THREE){try{const R3=new THREE.WebGLRenderer({canvas:c3,alpha:true,antialias:true});const pr=Math.min(globalThis.devicePixelRatio||1,1.5);R3.setPixelRatio(pr);R3.setSize(W,H,false);R3.setClearColor(0x000000,0);
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(2*Math.atan(H/2/700)*180/Math.PI,W/H,10,2000);
 sc.add(new THREE.HemisphereLight(0xffffff,0x9a7acc,1.1));const d1=new THREE.DirectionalLight(0xffffff,2.4);d1.position.set(-120,220,420);sc.add(d1);const d2=new THREE.DirectionalLight(0xbfe9ff,.8);d2.position.set(200,-100,200);sc.add(d2);
 const MAX=400,mesh=new THREE.InstancedMesh(new THREE.SphereGeometry(R-1,24,16),new THREE.MeshStandardMaterial({roughness:.16,metalness:.08}),MAX);mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);const col=new THREE.Color();mesh.setColorAt(0,col.set('#ffffff'));mesh.count=0;mesh.frustumCulled=false;sc.add(mesh);
 const gold=new THREE.MeshStandardMaterial({color:0xffd93d,metalness:.8,roughness:.25}),pink=new THREE.MeshStandardMaterial({color:0xff7ac8,metalness:.35,roughness:.3}),purple=new THREE.MeshStandardMaterial({color:0x7a4bd8,metalness:.4,roughness:.35});
 const can=new THREE.Group();can.position.set(SX,-SY,0);
 const base=new THREE.Mesh(new THREE.SphereGeometry(32,28,18),purple);base.scale.set(1,1,.55);base.position.set(0,-12,-22);can.add(base);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(32,3.5,12,36),gold);ring.position.set(0,-12,-12);can.add(ring);
 const barrel=new THREE.Group();barrel.position.set(0,0,-14);can.add(barrel);const rec=new THREE.Group();barrel.add(rec);
 const cyl=new THREE.Mesh(new THREE.CylinderGeometry(15,12,58,28),pink);cyl.position.y=17;rec.add(cyl);
 const r1=new THREE.Mesh(new THREE.TorusGeometry(15.5,3.2,10,28),gold);r1.rotation.x=Math.PI/2;r1.position.y=44;rec.add(r1);
 const r2=new THREE.Mesh(new THREE.TorusGeometry(15.5,3.2,10,28),gold);r2.rotation.x=Math.PI/2;r2.position.y=6;rec.add(r2);
 can.visible=false;sc.add(can);
 const dots=new THREE.InstancedMesh(new THREE.SphereGeometry(3,10,8),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9}),120);dots.count=0;dots.frustumCulled=false;sc.add(dots);
 const pts=new THREE.InstancedMesh(new THREE.SphereGeometry(3,10,8),new THREE.MeshStandardMaterial({roughness:.2}),400);pts.setColorAt(0,col.set('#ffffff'));pts.count=0;pts.frustumCulled=false;sc.add(pts);
 const ND=22,deco=new THREE.InstancedMesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial({roughness:.1,metalness:.1,transparent:true,opacity:.38}),ND),dd=[];
 for(let i=0;i<ND;i++)dd.push({x:(Math.random()*1.4-.2)*W,y:Math.random()*H,z:-60-Math.random()*220,s:8+Math.random()*20,v:6+Math.random()*14,ph:Math.random()*6.28});
 deco.setColorAt(0,col.set('#ffffff'));deco.count=ND;deco.renderOrder=-1;deco.frustumCulled=false;sc.add(deco);
 T3={R3,sc,cam,mesh,MAX,dummy:new THREE.Object3D(),col,can,barrel,rec,dots,pts,deco,dd,dw:-1,pr,frames:0,acc:0,lite:false}}catch(e){T3=null}}
import('./three.module.min.js').then(init3).catch(()=>{T3=null});
function bub(x,y,c,t=0,k,e,flat){if(T3&&S.q!==0&&!flat){B3.push([x,y,c,t,k]);over(x,y,t,k,e);return}const r=R-1;let g;cx.save();cx.shadowColor='rgba(0,0,0,.3)';cx.shadowBlur=S.q===0?0:6;cx.shadowOffsetY=3;
 if(t===1){g=cx.createRadialGradient(x-5,y-6,2,x,y,r);g.addColorStop(0,'#ddd');g.addColorStop(1,'#556')}
 else if(k==='bomb'){g=cx.createRadialGradient(x-5,y-6,2,x,y,r);g.addColorStop(0,'#888');g.addColorStop(1,'#111')}
 else if(k==='rb'){g=cx.createLinearGradient(x-r,y-r,x+r,y+r);['#f55','#fd4','#5d8','#49f','#a6f'].forEach((q,i)=>g.addColorStop(i/4,q))}
 else{g=cx.createRadialGradient(x-5,y-6,2,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.3,COL[c]);g.addColorStop(1,COL[c])}
 cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,6.283);cx.fill();cx.restore();cx.strokeStyle='rgba(0,0,0,.25)';cx.lineWidth=1.5;cx.stroke();if(S.q!==0){const s2=cx.createLinearGradient(x-r,y-r,x+r,y+r);s2.addColorStop(.45,'rgba(0,0,0,0)');s2.addColorStop(1,'rgba(20,0,60,.32)');cx.fillStyle=s2;cx.beginPath();cx.arc(x,y,r,0,6.283);cx.fill();cx.strokeStyle='rgba(255,255,255,.4)';cx.lineWidth=1.5;cx.beginPath();cx.arc(x,y,r-2,.35,1.25);cx.stroke()}
 if(t===2){cx.fillStyle='rgba(200,240,255,.6)';cx.fill();cx.strokeStyle='#fff';cx.stroke()}if(t===3){cx.strokeStyle='#f22';cx.lineWidth=3;cx.stroke()}if(t===4){cx.strokeStyle='#888';cx.lineWidth=4;cx.setLineDash([3,3]);cx.stroke();cx.setLineDash([])}
 cx.font='14px sans-serif';const E={bomb:'💣',rocket:'🚀',lightning:'⚡',star:'⭐',crystal:'💎',fire:'🔥',double:'×2',ice:'❄️',magic:'🪄'};if(E[k])cx.fillText(E[k],x-8,y+5);if(e)cx.fillText(e,x-8,y+5);
 cx.fillStyle='rgba(255,255,255,.75)';cx.beginPath();cx.ellipse(x-5,y-7,4.5,2.6,-.6,0,6.283);cx.fill()}
function bg(){const w=WORLDS[G?G.lv.w:0],g=bx.createLinearGradient(0,0,0,H);g.addColorStop(0,w[1]);g.addColorStop(1,w[2]);bx.fillStyle=g;bx.fillRect(0,0,W,H);
 const t=performance.now()/1000;bx.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<9;i++){bx.beginPath();bx.arc((i*97+t*8*(i%3+1))%420-30,(i*71+t*14)%700-30,10+i*3,0,6.283);bx.fill()}}
function guide(){let x=SX,y=SY,vx=Math.cos(G.aim)*5,vy=Math.sin(G.aim)*5,b=0;const pts=cells();cx.fillStyle='rgba(255,255,255,.85)';
 for(let i=0;i<160;i++){x+=vx;y+=vy;if(x<R||x>W-R){vx=-vx;x=Math.max(R,Math.min(W-R,x));if(++b>2)break}if(y<=R)break;
  if(pts.some(([r,c])=>{const[a,d]=pos(r,c);return(a-x)**2+(d-y)**2<(2*R-4)**2}))break;if(i%3===0&&i>4){if(T3&&S.q!==0)D3.push([x,y]);else{cx.beginPath();cx.arc(x,y,2.5,0,6.283);cx.fill()}}}}
const mood=(m,d=1.5)=>{if(G&&!G.over){G.mood=m;G.moodT=d}};
const HIJ=['#ff4fa3','#43c6e8','#b57bff','#e8b630','#6a4bd8'];
function mascot(x,y){const m=G.mood,t=performance.now()/1000,by=y+Math.sin(t*3)*3-(m==='win'?Math.abs(Math.sin(t*8))*8:0),bx=x+(m==='shock'?Math.sin(t*50)*2:0);
 const im=IMG['skin'+(S.cost||0)];
 if(rdy(im)){cx.save();cx.shadowColor='rgba(0,0,0,.35)';cx.shadowBlur=S.q===0?0:8;cx.fillStyle='#d9a8ff';cx.beginPath();cx.arc(bx,by,34,0,6.283);cx.fill();cx.shadowBlur=0;cx.clip();cx.drawImage(im,bx-34,by-34,68,68);cx.restore();cx.strokeStyle='#ffd93d';cx.lineWidth=3;cx.beginPath();cx.arc(bx,by,34,0,6.283);cx.stroke();
  const e2={greet:'👋',win:'🎉',lose:'💧',gift:'🎁',shock:'❗'}[m];if(e2){cx.font='22px sans-serif';cx.fillText(e2,bx+14,by-26)}return}
 cx.save();cx.shadowColor='rgba(0,0,0,.3)';cx.shadowBlur=6;cx.fillStyle=HIJ[S.cost||0];cx.beginPath();cx.arc(bx,by,30,0,6.283);cx.fill();cx.shadowBlur=0;
 cx.fillStyle='#ffe0c8';cx.beginPath();cx.ellipse(bx,by+3,21,23,0,0,6.283);cx.fill();
 cx.fillStyle='#3b2250';cx.strokeStyle='#3b2250';cx.lineWidth=2.5;cx.lineCap='round';
 for(const ex of[bx-8,bx+8]){cx.beginPath();
  if(m==='win'){cx.arc(ex,by,4,Math.PI,0);cx.stroke()}
  else if(m==='lose'){cx.moveTo(ex-4,by-2);cx.lineTo(ex+4,by+1);cx.stroke()}
  else if(m==='shock'){cx.arc(ex,by,5.5,0,6.283);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(ex+1.5,by-1.5,1.8,0,6.283);cx.fill();cx.fillStyle='#3b2250'}
  else if(m==='gift'){cx.font='12px sans-serif';cx.fillText('⭐',ex-6,by+4)}
  else{cx.arc(ex,by,3.5,0,6.283);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(ex+1,by-1,1.2,0,6.283);cx.fill();cx.fillStyle='#3b2250'}}
 cx.beginPath();if(m==='lose')cx.arc(bx,by+17,6,1.15*Math.PI,1.85*Math.PI);else if(m==='shock')cx.ellipse(bx,by+13,3.5,5,0,0,6.283);else cx.arc(bx,by+9,6,.15*Math.PI,.85*Math.PI);m==='shock'?cx.fill():cx.stroke();
 cx.fillStyle='rgba(255,120,160,.5)';for(const ex of[bx-15,bx+15]){cx.beginPath();cx.arc(ex,by+9,4.5,0,6.283);cx.fill()}
 cx.save();cx.translate(bx+27,by+22);cx.scale(.7,.7);bub(0,0,5,0,undefined,undefined,true);cx.restore();
 cx.font='16px sans-serif';cx.fillText(COST[S.cost||0][1],bx+8,by-24);
 const em={greet:'👋',win:'🎉',lose:'💧',gift:'🎁',shock:'❗'}[m];if(em){cx.font='20px sans-serif';cx.fillText(em,bx-10,by-34)}cx.restore()}
function draw(){bg();cx.clearRect(0,0,W,H);B3.length=0;D3.length=0;P3.length=0;cx.save();if(G.shake>0)cx.translate((Math.random()-.5)*8,(Math.random()-.5)*8);cx.font='14px sans-serif';
 cx.strokeStyle='rgba(255,80,120,.6)';cx.setLineDash([6,6]);cx.beginPath();const ly=R+(LOSE-.5)*RH;cx.moveTo(0,ly);cx.lineTo(W,ly);cx.stroke();cx.setLineDash([]);
 for(const[r,c,b]of cells()){const[x,y]=pos(r,c);bub(x,y,b.dk?8:b.c,b.t,null,b.dk?'?':b.e);if(b.t===3){cx.fillStyle='#fff';cx.font='bold 12px sans-serif';cx.fillText(b.cd,x-(b.cd>9?7:4),y+4)}}
 for(const f of G.fall)bub(f.x,f.y,f.b.dk?8:f.b.c,f.b.t,null,f.b.dk?'?':f.b.e);
 if(!G.shot&&!G.over)guide();
 const svc=cx;if(T3&&S.q!==0)cx=NUL();const a=G.aim;cx.save();cx.translate(SX,SY);const bg2=cx.createRadialGradient(-10,0,4,0,12,36);bg2.addColorStop(0,'#c9a0ff');bg2.addColorStop(1,'#4b2a9a');cx.fillStyle=bg2;cx.beginPath();cx.arc(0,12,34,0,6.283);cx.fill();cx.strokeStyle='#ffd93d';cx.lineWidth=4;cx.stroke();
 cx.rotate(a+Math.PI/2);cx.translate(0,G.recoil*8);const g=cx.createLinearGradient(-14,0,14,0);g.addColorStop(0,'#ff9ad5');g.addColorStop(.5,'#fff');g.addColorStop(1,'#c04fb0');cx.fillStyle=g;cx.beginPath();cx.roundRect(-14,-46,28,60,8);cx.fill();cx.strokeStyle='#8f1f64';cx.lineWidth=2;cx.stroke();cx.restore();cx=svc;
 if(!G.shot&&!G.over)bub(SX,SY,G.cur.c,0,G.cur.k);if(G.shot)bub(G.shot.x,G.shot.y,G.shot.k.c,0,G.shot.k.k);
 cx.fillStyle='#fff';cx.font='bold 11px sans-serif';cx.fillText('NEXT',SX+58,SY-6);bub(SX+72,SY+14,G.next.c,0);mascot(44,SY-8);speech();if(S.pet){const pi=PETS.findIndex(q=>q[3]===S.pet),pm=IMG['pet'+pi];if(rdy(pm)){const py=SY-8+Math.sin(performance.now()/250)*3;cx.save();cx.beginPath();cx.arc(W-34,py,27,0,6.283);cx.fillStyle='#d9a8ff';cx.fill();cx.clip();cx.drawImage(pm,W-61,py-27,54,54);cx.restore();cx.strokeStyle='#ffd93d';cx.lineWidth=3;cx.beginPath();cx.arc(W-34,py,27,0,6.283);cx.stroke()}}
 for(const p of G.parts){if(T3&&S.q!==0){P3.push(p);continue}cx.globalAlpha=Math.max(0,p.l/.6);cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,3,0,6.283);cx.fill()}cx.globalAlpha=1;cx.restore()}
function showErr(e,where){try{let d=document.getElementById('err');if(!d){d=document.createElement('div');d.id='err';d.style.cssText='position:fixed;left:6px;right:6px;bottom:6px;z-index:999;background:#000d;color:#fff;font:11px monospace;padding:6px;border-radius:8px;max-height:30vh;overflow:auto;pointer-events:auto';d.onclick=()=>d.remove();document.body.appendChild(d)}d.textContent='⚠ '+where+': '+(e&&e.message||e)+' (v'+VER+') — ketuk untuk menutup'}catch(x){}}
if(globalThis.addEventListener){globalThis.addEventListener('error',ev=>showErr(ev.error||ev.message,'error'));globalThis.addEventListener('unhandledrejection',ev=>showErr(ev.reason,'janji'))}
if(globalThis.CanvasRenderingContext2D&&!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.min(r,w/2,h/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
let last=0;function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;FDT=dt;try{if(G){update(dt);draw()}else{bg();cx.clearRect(0,0,W,H);B3.length=0;D3.length=0;P3.length=0}render3D();}catch(e){showErr(e,'loop')}requestAnimationFrame(loop)}
requestAnimationFrame(loop);menu();
if('serviceWorker'in navigator)navigator.serviceWorker.register('service-worker.js').catch(()=>{});

const KEYS=[0,2,4,5,7,9,11,0,3,6],PENTA=[0,2,4,7,9],MINP=[0,3,5,7,10],pats={};let mG=null,mStep=0,mNext=0,hatBuf=null;
const patFor=w=>pats[w]||(pats[w]=(()=>{let x=(w+3)*7919>>>0;const r=()=>(x=(x*1664525+1013904223)>>>0)/4294967296;return Array.from({length:16},(_,i)=>i%4===0||r()<.5?Math.floor(r()*10):-1)})());
function mTone(f,t,d,ty,v){const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(mG);o.start(t);o.stop(t+d+.03)}
function mKick(t){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g);g.connect(mG);o.start(t);o.stop(t+.18)}
function mHat(t,v){if(!hatBuf){hatBuf=ac.createBuffer(1,Math.floor(ac.sampleRate*.04),ac.sampleRate);const d=hatBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)}const s2=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=6000;g.gain.value=v;s2.buffer=hatBuf;s2.connect(f);f.connect(g);g.connect(mG);s2.start(t)}
function mStepPlay(st,t,mode,w){const boss=mode==='boss',menuM=mode==='menu',sc=boss?MINP:PENTA,root=130.8*Math.pow(2,KEYS[w]/12),ms=S.ms||0,vol=menuM?.6:1,wave=['triangle','sine','square'][ms],p=patFor(w)[st%16];
 if(p>=0&&(!menuM||st%2===0))mTone(root*Math.pow(2,(sc[p%5]+12*Math.floor(p/5)+12)/12),t,.22,wave,.16*vol*(ms===2?.6:1));
 if(st%4===0){const bs=[0,sc[2],sc[3],sc[1]][(st/4|0)%4];mTone(root*Math.pow(2,bs/12),t,.35,boss?'sawtooth':'sine',.22*vol*(boss?.7:1))}
 if(!menuM){if(st%8===0||(boss&&st%4===0))mKick(t);if(st%2===1)mHat(t,boss?.09:.05)}}
function musicTick(){if(!ac||!S.mus||document.visibilityState!=='visible'||(G&&(G.paused||G.over))){if(mG)mG.gain.value=0;return}
 if(!mG){mG=ac.createGain();mG.connect(ac.destination)}mG.gain.value=(S.mv??.5)*.5;
 const mode=G?(G.lv.boss?'boss':'game'):'menu',w=G?G.lv.w:0,bpm=({menu:92,game:112+w*2,boss:142}[mode])*[1,.82,1.18][S.ms||0];
 if(mNext<ac.currentTime)mNext=ac.currentTime+.05;
 while(mNext<ac.currentTime+.2){mStepPlay(mStep++,mNext,mode,w);mNext+=60/bpm/4}}
setInterval(musicTick,50);
// ---------- suara Kirana ----------
const LINES={combo:[['Kamu hebat!','You are great!'],['Mantap sekali!','Awesome!'],['Keren banget!','So cool!'],['Lanjutkan!','Keep going!']],danger:[['Hati-hati ya!','Be careful!'],['Awas, gelembungnya sudah dekat!','Watch out, they are close!']],low:[['Tembakan hampir habis, hati-hati ya!','Shots running low, be careful!']],start:[['Ayo, semangat!','Come on, let us go!'],['Lanjutkan, kamu pasti bisa!','Keep going, you can do it!']],win:[['Hebat! Kamu menang!','Great! You won!'],['Luar biasa, lanjutkan ke level berikutnya!','Amazing, on to the next level!']],lose:[['Jangan menyerah, coba lagi ya!','Do not give up, try again!']],gift:[['Yeay, hadiah!','Yay, a gift!']]};
let lastSay=0;
function say(k,force){const arr=LINES[k];if(!arr)return;const l=arr[Math.floor(Math.random()*arr.length)],txt=T(l[0],l[1]),now=performance.now();if(!force&&now-lastSay<4500)return;lastSay=now;
 if(G){G.say=txt;G.sayT=2.8}
 if(S.voice&&globalThis.speechSynthesis&&globalThis.SpeechSynthesisUtterance){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang=S.lang==='id'?'id-ID':'en-US';u.pitch=1.6;u.rate=1.05;u.volume=S.sv??1;speechSynthesis.speak(u)}catch(e){}}}
function speech(){if(!(G.say&&G.sayT>0))return;cx.save();cx.font='bold 13px sans-serif';const w2=Math.min(250,cx.measureText(G.say).width+24);cx.globalAlpha=Math.min(1,G.sayT*2);cx.fillStyle='#fff';cx.beginPath();cx.roundRect(8,468,w2,30,12);cx.fill();cx.strokeStyle='#ff4fa3';cx.lineWidth=2;cx.stroke();cx.fillStyle='#d6247f';cx.fillText(G.say,20,488);cx.restore()}
// ---------- bagikan ----------
const NL=String.fromCharCode(10);
const shareMsg=v=>{if(v==='score'&&G)return T(`Aku dapat ${G.score} poin${G.n>0?' di level '+G.n:''} di KIRANA CANTIK – BUBBLE BLAST 3D! 🎉 Bisa kalahkan skorku?`,`I scored ${G.score} points${G.n>0?' on level '+G.n:''} in KIRANA CANTIK – BUBBLE BLAST 3D! 🎉 Can you beat me?`)+NL+'🎮 '+PAGE;
 return T('Ayo main KIRANA CANTIK – BUBBLE BLAST 3D! 🫧','Come play KIRANA CANTIK – BUBBLE BLAST 3D! 🫧')+NL+T('Tembak gelembung, ledakkan warna, taklukkan semua level!','Shoot bubbles, blast colors, conquer every level!')+NL+'🎮 '+PAGE+NL+'📲 APK Android: '+APKURL};

const sp=$('#splash');if(sp)sp.onclick=()=>{try{AC()}catch(e){}sp.classList.add('hide');beep(660,.15,'triangle');setTimeout(()=>beep(880,.2,'triangle'),120);setTimeout(()=>sp.remove(),600)};

if(NATIVE)checkUpd(false).then(()=>{if(!G&&upd&&ui.querySelector('.logo2'))menu()});

if(globalThis.__KTEST)Object.assign(globalThis.__KTEST,{init3,render3D,start,update,draw,B3,D3,P3,getG:()=>G,getT3:()=>T3,shoot,get,pos,nb,cells,C:{R,SX,SY,W,RH,LOSE},say,musicTick,A,shareMsg,setFDT:v=>{FDT=v},getQ:()=>S.q});

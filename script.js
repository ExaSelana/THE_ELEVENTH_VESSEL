const $=id=>document.getElementById(id);let race=RACES[0],cls=CLASSES[0],P=null,keys={},monsters=[],npcs=[],trees=[],last=0,logs=[];
function choices(el,items,get,set){el.innerHTML=items.map((x,i)=>`<button data-i="${i}">${x.emoji} ${x.name}</button>`).join('');[...el.children].forEach((b,i)=>b.onclick=()=>{set(items[i]);[...el.children].forEach(x=>x.classList.remove('sel'));b.classList.add('sel')});el.children[0].classList.add('sel')}
choices($('races'),RACES,()=>race,x=>race=x);choices($('classes'),CLASSES,()=>cls,x=>cls=x);
function newPlayer(){const s={...race.stats};return{name:$('name').value||'Pelancong',race:race.name,raceEmoji:race.emoji,passive:race.passive,class:cls.name,skill:cls.skill,level:1,exp:0,x:480,y:270,hp:120+s.VIT*5,maxhp:120+s.VIT*5,mp:60+s.INT*4,maxmp:60+s.INT*4,st:100,maxst:100,poise:100,maxpoise:100,stats:s,gold:50,quest:0,kills:0,memories:10,inventory:['Tombak Tamu','Air Berkat x3','Minyak Pelita'],gear:{Weapon:'Tombak Tamu',Head:'—',Chest:'Pakaian Pelancong',Hands:'—',Legs:'Celana Kain',Feet:'Sepatu Kecil',Ring:'—',Relic:'—'}}}
function world(){monsters=Array.from({length:14},(_,i)=>({x:150+Math.random()*1700,y:150+Math.random()*1100,hp:70,maxhp:70,name:i%4?'Serigala Retak':'Roh Abu',emoji:i%4?'🐺':'👻',atk:8,exp:35}));
npcs=[{x:520,y:300,name:'Mara',emoji:'👩',text:'Pelancong? Duduklah, supnya masih hangat. Kalau mau membantu, kalahkan 3 monster di luar desa.'},{x:650,y:420,name:'Odran',emoji:'🧙',text:'Pelita itu mengingatmu. Jangan mati terlalu sering, anak jauh.'},{x:350,y:430,name:'Nuri',emoji:'🦋',text:'Levelmu masih kecil. Bagus. Tetaplah begitu selama bisa.'}];
trees=Array.from({length:90},()=>({x:Math.random()*2000,y:Math.random()*1400,e:['🌲','🌳','🪨','🏠','🌾'][Math.floor(Math.random()*5)]}))}
function log(s){logs.unshift(s);logs=logs.slice(0,5);$('log').innerHTML=logs.join('<br>')}
function save(){localStorage.setItem('eleventh-vessel-save',JSON.stringify(P));log('💾 Tersimpan di Pelita.')}
function start(p){P=p;world();$('menu').hidden=true;$('game').hidden=false;log('🌍 Kamu terbangun di Malkora.');requestAnimationFrame(loop)}
$('start').onclick=()=>start(newPlayer());
$('continue').onclick=()=>{const s=localStorage.getItem('eleventh-vessel-save');if(s)start(JSON.parse(s));else alert('Belum ada save.')};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='j')attack();if(e.key.toLowerCase()==='k')skill();if(e.key==='Shift')dodge();if(e.key.toLowerCase()==='e')interact();if(e.key.toLowerCase()==='c')panel('status');if(e.key.toLowerCase()==='i')panel('inventory')});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll('#touch button').forEach(b=>{const k=b.dataset.k;b.ontouchstart=e=>{e.preventDefault();if(k==='attack')attack();else if(k==='skill')skill();else if(k==='interact')interact();else keys[k]=true};b.ontouchend=()=>keys[k]=false});
function nearest(list,d=90){return list.map(x=>({x,d:Math.hypot(x.x-P.x,x.y-P.y)})).filter(o=>o.d<d).sort((a,b)=>a.d-b.d)[0]?.x}
function damage(m,amount,label){m.hp-=amount;log(`${label} mengenai ${m.name}: ${amount}`);if(m.hp<=0){P.kills++;gainExp(m.exp);P.gold+=12;log(`🏆 ${m.name} tumbang. +${m.exp} EXP, +12 gold`);if(P.quest===0&&P.kills>=3){P.quest=1;log('✅ Quest selesai. Kembali ke Mara.')}m.x=100+Math.random()*1800;m.y=100+Math.random()*1200;m.hp=m.maxhp}}
function attack(){if(!P||P.st<10)return;P.st-=10;const m=nearest(monsters,95);if(m)damage(m,12+P.stats.STR,label='⚔️ Serangan');else log('⚔️ Seranganmu mengenai udara.')}
function skill(){if(!P||P.mp<15)return;P.mp-=15;const m=nearest(monsters,150);if(m)damage(m,25+P.stats.INT,'✨ '+P.skill);else log('✨ '+P.skill)}
function dodge(){if(P.st>=20){P.st-=20;P.x+=keys.left||keys.a?-70:70;log('💨 Dodge!')}}
function interact(){const n=nearest(npcs,90);if(n){$('dialog').hidden=false;$('dialog').innerHTML=`<h2>${n.emoji} ${n.name}</h2><p>${n.text}</p>${n.name==='Mara'&&P.quest===1?'<p><b>Terima kasih. Ini 100 gold.</b></p>':''}<button onclick="document.getElementById('dialog').hidden=true">Tutup</button>`;if(n.name==='Mara'&&P.quest===1){P.gold+=100;P.quest=2;save()}}else if(Math.hypot(P.x-480,P.y-270)<90){P.hp=P.maxhp;P.mp=P.maxmp;save();log('🔥 Pelita memulihkanmu.')}else log('Tidak ada yang bisa diajak bicara.')}
function gainExp(n){P.exp+=n;const need=P.level*100;if(P.exp>=need){P.exp-=need;P.level++;P.maxhp+=20;P.hp=P.maxhp;log(`🌟 Level ${P.level}! Kekuatanmu bertambah. Cahaya juga memperhatikanmu.`)}}
function panel(type){const p=$('panel');p.hidden=!p.hidden;if(p.hidden)return;
if(type==='inventory'){p.innerHTML=`<h2>🎒 Inventory</h2><p>Gold: ${P.gold}</p><ul>${P.inventory.map(x=>`<li>${x}</li>`).join('')}</ul><button onclick="document.getElementById('panel').hidden=true">Tutup</button>`;return}
p.innerHTML=`<h2>${P.raceEmoji} ${P.name}</h2><p>Level ${P.level} ${P.class} • ${P.race}</p><div class="grid"><div><h3>Attributes</h3>${Object.entries(P.stats).map(([k,v])=>`<p>${k}: <b>${v}</b></p>`).join('')}<p>Passive: ${P.passive}</p><p>Skill: ${P.skill}</p><p>Ingatan Bumi: ${P.memories}</p></div><div><h3>Gear Set</h3><div class="gear">${Object.entries(P.gear).map(([k,v])=>`<div>${k}<br><b>${v}</b></div>`).join('')}</div></div></div><button onclick="document.getElementById('panel').hidden=true">Tutup</button>`}
function bar(label,v,max,color){return `<div>${label} ${Math.ceil(v)}/${max}</div><div class="bar"><i style="width:${Math.max(0,v/max*100)}%;background:${color}"></i></div>`}
function hud(){$('bars').innerHTML=`<b>${P.raceEmoji} ${P.name}</b> Lv.${P.level} ${P.class}${bar('HP',P.hp,P.maxhp,'#22c55e')}${bar('MP',P.mp,P.maxmp,'#3b82f6')}${bar('Stamina',P.st,P.maxst,'#eab308')}${bar('Poise',P.poise,P.maxpoise,'#a855f7')}<small>EXP ${P.exp}/${P.level*100} • Gold ${P.gold}</small>`;
$('quest').innerHTML=`<b>Quest</b><br>${P.quest===0?`Kalahkan monster ${Math.min(P.kills,3)}/3`:P.quest===1?'Kembali ke Mara':'Jelajahi Malkora. Dunia tidak menunggumu.'}`;
$('hotbar').innerHTML=[['⚔️','J'],['✨',P.skill],['💨','Dodge'],['🧪','Air Berkat'],['🔥','Pelita'],['👤','C'],['🎒','I']].map(x=>`<div class="slot">${x[0]}<br><small>${x[1]}</small></div>`).join('')}
function update(dt){let dx=(keys.d||keys.arrowright||keys.right?1:0)-(keys.a||keys.arrowleft||keys.left?1:0),dy=(keys.s||keys.arrowdown||keys.down?1:0)-(keys.w||keys.arrowup||keys.up?1:0);const len=Math.hypot(dx,dy)||1;P.x=Math.max(30,Math.min(1970,P.x+dx/len*210*dt));P.y=Math.max(30,Math.min(1370,P.y+dy/len*210*dt));
P.mp=Math.min(P.maxmp,P.mp+4*dt);P.st=Math.min(P.maxst,P.st+18*dt);P.poise=Math.min(P.maxpoise,P.poise+10*dt);
monsters.forEach(m=>{const d=Math.hypot(P.x-m.x,P.y-m.y);if(d<260&&d>45){m.x+=(P.x-m.x)/d*75*dt;m.y+=(P.y-m.y)/d*75*dt}if(d<48&&Math.random()<dt*.7){P.hp-=m.atk;P.poise-=18;log(`💥 ${m.name} menyerangmu!`);if(P.hp<=0){P.memories=Math.max(0,P.memories-1);P.hp=P.maxhp;P.x=480;P.y=270;log('🔥 Kamu terbangun di Pelita. Satu ingatan Bumi terbakar.');save()}}})}
function draw(){const c=$('canvas'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;const camx=P.x-c.width/2,camy=P.y-c.height/2;
x.fillStyle='#14532d';x.fillRect(0,0,c.width,c.height);
for(let gx=Math.floor(camx/80)*80;gx<camx+c.width;gx+=80)for(let gy=Math.floor(camy/80)*80;gy<camy+c.height;gy+=80){x.fillStyle=((gx+gy)/80)%2?'#166534':'#14532d';x.fillRect(gx-camx,gy-camy,80,80)}
x.font='42px serif';trees.forEach(t=>x.fillText(t.e,t.x-camx,t.y-camy));
x.font='48px serif';x.fillText('🔥',455-camx,285-camy);x.fillStyle='white';x.font='14px Georgia';x.fillText('Pelita',450-camx,310-camy);
npcs.forEach(n=>{x.font='42px serif';x.fillText(n.emoji,n.x-camx,n.y-camy);x.fillStyle='white';x.font='14px Georgia';x.fillText(n.name,n.x-camx-10,n.y-camy+22)});
monsters.forEach(m=>{x.font='42px serif';x.fillText(m.emoji,m.x-camx,m.y-camy);x.fillStyle='#111';x.fillRect(m.x-camx-5,m.y-camy-48,55,7);x.fillStyle='#ef4444';x.fillRect(m.x-camx-5,m.y-camy-48,55*m.hp/m.maxhp,7)});
x.font='52px serif';x.fillText(P.raceEmoji,P.x-camx-25,P.y-camy);x.fillStyle='#facc15';x.font='bold 15px Georgia';x.fillText(P.name,P.x-camx-25,P.y-camy+24);
const mm=$('minimap').getContext('2d');mm.clearRect(0,0,140,140);mm.fillStyle='#14532d';mm.fillRect(0,0,140,140);mm.fillStyle='#facc15';mm.beginPath();mm.arc(P.x/2000*140,P.y/1400*140,5,0,7);mm.fill();mm.fillStyle='#ef4444';monsters.forEach(m=>mm.fillRect(m.x/2000*140,m.y/1400*140,3,3))}
function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;update(dt);draw();hud();requestAnimationFrame(loop)}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');

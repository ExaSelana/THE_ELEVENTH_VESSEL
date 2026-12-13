const TILE=64, CHUNK=16, WORLD_W=128, WORLD_H=96;
const regions=[
 {name:'Aurellis — Manusia',x:8,y:8,w:34,h:28,color:0x365314},
 {name:'Silvaren — Elf',x:46,y:6,w:34,h:30,color:0x14532d},
 {name:'Gharzul — Orc',x:84,y:8,w:36,h:28,color:0x713f12},
 {name:'Liang Mirra — Goblin',x:8,y:52,w:34,h:34,color:0x134e4a},
 {name:'Dorumhal — Dwarf',x:46,y:50,w:34,h:36,color:0x44403c},
 {name:'Rimbaya — Beastkin',x:84,y:50,w:36,h:36,color:0x854d0e}];
function tileAt(x,y){
 if(x<2||y<2||x>=WORLD_W-2||y>=WORLD_H-2)return 4;
 const river=Math.abs(x-(58+Math.sin(y*.18)*7))<2;
 if(river)return 4;
 if(y===44||x===42||x===82)return 2;
 for(const r of regions)if(x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h){
   if((x+y)%17===0)return 3;
   return regions.indexOf(r);
 }
 return 0;
}
class Malkora extends Phaser.Scene{
 constructor(){super('malkora');this.chunks=new Map();this.loaded=new Set()}
 create(){
  const g=this.make.graphics({x:0,y:0},false);
  g.fillStyle(0x000000,.35).fillEllipse(32,72,42,12);
  g.fillStyle(0x1f2937).fillRect(18,28,28,38);g.lineStyle(3,0xfacc15).strokeRect(18,28,28,38);
  g.fillStyle(0x374151).fillRect(12,32,10,30);g.fillRect(42,32,10,30);
  g.fillStyle(0xd6b48c).fillCircle(32,18,13);g.fillStyle(0x111827).fillRect(16,2,32,12);g.fillRect(14,12,36,5);
  g.lineStyle(5,0xd1d5db).lineBetween(48,58,62,8);g.fillStyle(0xf59e0b).fillCircle(10,48,8);g.lineStyle(2,0x92400e).strokeCircle(10,48,8);
  g.generateTexture('traveler',64,80);g.destroy();
  this.cameras.main.setBounds(0,0,WORLD_W*TILE,WORLD_H*TILE);
  this.player=this.add.sprite(24*TILE,24*TILE,'traveler').setOrigin(.5,.9).setDepth(10);this.player.hp=170;this.player.maxhp=170;this.player.mp=100;this.player.level=1;this.player.exp=0;this.player.gold=50;this.player.kills=0;
  this.monsters=[];for(let i=0;i<24;i++){const m=this.add.container((18+Math.random()*90)*TILE,(14+Math.random()*70)*TILE,[this.add.ellipse(0,20,38,12,0x000000,.35),this.add.circle(0,0,20,i%3?0x334155:0x581c87).setStrokeStyle(3,0xef4444),this.add.circle(-7,-6,3,0xef4444),this.add.circle(7,-6,3,0xef4444)]);m.hp=70;m.name=i%3?'Serigala Retak':'Roh Abu';this.monsters.push(m)}
  this.npcs=[['Mara',26,25,'👩'],['Odran',29,28,'🧙'],['Nuri',21,29,'🦋']].map(([name,x,y,e])=>{const n=this.add.text(x*TILE,y*TILE,e+' '+name,{fontSize:'28px',color:'#fff'}).setShadow(2,2,'#000');n.npcName=name;return n});
  this.label=this.add.text(24*TILE-38,24*TILE+28,'Pelancong',{fontFamily:'Georgia',fontSize:'16px',color:'#fff'}).setShadow(2,2,'#000');
  this.cameras.main.startFollow(this.player,true,.08,.08);
  this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SHIFT');
  this.joy={x:0,y:0};this.running=false;this.facing={x:1,y:0};
  const analog=document.getElementById('analog'),stick=document.getElementById('stick');
  let joyPointer=null;const move=e=>{if(joyPointer!==null&&e.pointerId!==joyPointer)return;const r=analog.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const len=Math.hypot(dx,dy),max=42;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform=`translate(${dx}px,${dy}px)`;const mag=Math.min(1,len/max);this.joy.x=mag<.15?0:dx/max;this.joy.y=mag<.15?0:dy/max};
  analog.addEventListener('pointerdown',e=>{e.preventDefault();joyPointer=e.pointerId;analog.setPointerCapture(e.pointerId);move(e)});
  analog.addEventListener('pointermove',e=>{e.preventDefault();if(e.buttons||e.pointerType==='touch')move(e)});
  const reset=e=>{if(e&&joyPointer!==null&&e.pointerId!==joyPointer)return;joyPointer=null;this.joy.x=0;this.joy.y=0;stick.style.transform='translate(0,0)'};window.addEventListener('blur',()=>reset());
  analog.addEventListener('pointerup',reset);analog.addEventListener('pointercancel',reset);
  document.getElementById('attack').onclick=()=>this.attack();
  document.getElementById('dash').onclick=()=>this.dash();
  document.getElementById('run').onclick=e=>{this.running=!this.running;e.currentTarget.style.background=this.running?'#854d0e':'#111827dd';this.flash(this.running?'🏃 Lari aktif':'🚶 Jalan')};
  document.getElementById('interact').onclick=()=>this.interact();
  document.querySelectorAll('#skills button').forEach((b,i)=>b.onclick=()=>this.skill(i));
  this.info=document.getElementById('info');
 }
 ensureChunks(){
  const cx=Math.floor(this.player.x/(CHUNK*TILE)),cy=Math.floor(this.player.y/(CHUNK*TILE));
  for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++){
   if(x<0||y<0||x>=WORLD_W/CHUNK||y>=WORLD_H/CHUNK)continue;
   const key=x+','+y;if(this.loaded.has(key))continue;this.loaded.add(key);this.drawChunk(x,y);
  }
  this.info.innerHTML=`Lv.${this.player.level} HP ${Math.ceil(this.player.hp)}/${this.player.maxhp} MP ${Math.ceil(this.player.mp)} EXP ${this.player.exp}/100 Gold ${this.player.gold}<br>Quest monster ${Math.min(this.player.kills,3)}/3<br>Chunk ${cx},${cy} termuat ${this.loaded.size}<br>${this.regionName()}`;
 }
 nearest(list,d=130){return list.map(x=>({x,d:Phaser.Math.Distance.Between(this.player.x,this.player.y,x.x,x.y)})).filter(o=>o.d<d).sort((a,b)=>a.d-b.d)[0]?.x}
 attack(){const m=this.nearest(this.monsters,120);this.flash('⚔️ Attack');if(m)this.hit(m,28)}
 skill(i){if(this.player.mp<15)return this.flash('MP kurang');this.player.mp-=15;const m=this.nearest(this.monsters,190);this.flash(['✨ Arcane Bolt','🔥 Flame Execution','🛡️ Barrier','💨 Shadow Step'][i]);if(m)this.hit(m,45)}
 hit(m,dmg){m.hp-=dmg;this.flash('-'+dmg);if(m.hp<=0){this.player.kills++;this.player.exp+=35;this.player.gold+=12;this.flash('🏆 '+m.name+' tumbang +35 EXP');m.x=(10+Math.random()*108)*TILE;m.y=(8+Math.random()*80)*TILE;m.hp=70;if(this.player.exp>=100){this.player.level++;this.player.exp-=100;this.player.hp=this.player.maxhp;this.flash('🌟 Level '+this.player.level)}}}
 interact(){const n=this.nearest(this.npcs,120);this.flash(n?'💬 '+n.npcName+': Dunia tidak menunggumu.':'✋ Tidak ada interaksi')}
 flash(text){const t=this.add.text(this.player.x-40,this.player.y-80,text,{fontFamily:'Georgia',fontSize:'22px',color:'#facc15'}).setShadow(2,2,'#000');this.tweens.add({targets:t,y:t.y-45,alpha:0,duration:700,onComplete:()=>t.destroy()})}
 dash(){let dx=this.joy.x,dy=this.joy.y;if(!dx&&!dy){dx=this.facing.x;dy=this.facing.y}const len=Math.hypot(dx,dy)||1;dx/=len;dy/=len;this.player.x=Phaser.Math.Clamp(this.player.x+dx*130,40,WORLD_W*TILE-40);this.player.y=Phaser.Math.Clamp(this.player.y+dy*130,40,WORLD_H*TILE-40);this.flash('💨 Dash')}
 regionName(){const tx=this.player.x/TILE,ty=this.player.y/TILE;const r=regions.find(r=>tx>=r.x&&tx<r.x+r.w&&ty>=r.y&&ty<r.y+r.h);return r?r.name:'Jalan Retak Malkora'}
 drawChunk(cx,cy){
  const g=this.add.graphics().setDepth(-1);
  for(let y=0;y<CHUNK;y++)for(let x=0;x<CHUNK;x++){
   const wx=cx*CHUNK+x,wy=cy*CHUNK+y,t=tileAt(wx,wy);
   const colors=[0x365314,0x14532d,0x713f12,0x134e4a,0x44403c,0x854d0e];
   let color=t===4?0x1d4ed8:t===2?0x78716c:t===3?0x57534e:colors[t]||0x365314;
   if((wx*31+wy*17)%11===0)color=Phaser.Display.Color.IntegerToColor(color).darken(12).color;
   g.fillStyle(color,1).fillRect(wx*TILE,wy*TILE,TILE,TILE);
   g.lineStyle(1,0x000000,.18).strokeRect(wx*TILE,wy*TILE,TILE,TILE);
   if((wx*13+wy*29)%37===0)this.add.text(wx*TILE+12,wy*TILE+8,['🌲','🪨','🏠','🔥','🌾'][(wx+wy)%5],{fontSize:'34px'});
  }
  this.chunks.set(cx+','+cy,g);
 }
 update(time,delta){
  const speed=(this.running||this.keys.SHIFT.isDown?.52:.32)*delta;let dx=this.joy.x*speed,dy=this.joy.y*speed;if(this.joy.x||this.joy.y){const l=Math.hypot(this.joy.x,this.joy.y)||1;this.facing={x:this.joy.x/l,y:this.joy.y/l}}
  if(this.keys.A.isDown||this.keys.LEFT.isDown)dx-=speed;
  if(this.keys.D.isDown||this.keys.RIGHT.isDown)dx+=speed;
  if(this.keys.W.isDown||this.keys.UP.isDown)dy-=speed;
  if(this.keys.S.isDown||this.keys.DOWN.isDown)dy+=speed;
  this.player.x=Phaser.Math.Clamp(this.player.x+dx,40,WORLD_W*TILE-40);
  this.player.y=Phaser.Math.Clamp(this.player.y+dy,40,WORLD_H*TILE-40);
  this.label.setPosition(this.player.x-38,this.player.y+28);this.player.setDepth(this.player.y);if(dx<0)this.player.setFlipX(true);else if(dx>0)this.player.setFlipX(false);this.player.y+=Math.sin(time*.02)*.15;
  this.player.mp=Math.min(100,this.player.mp+delta*.006);
  this.monsters.forEach(m=>{const d=Phaser.Math.Distance.Between(this.player.x,this.player.y,m.x,m.y);if(d<300&&d>55){m.x+=(this.player.x-m.x)/d*delta*.07;m.y+=(this.player.y-m.y)/d*delta*.07}if(d<52&&Math.random()<delta*.0007){this.player.hp-=8;this.flash('💥 -8 HP');if(this.player.hp<=0){this.player.hp=this.player.maxhp;this.player.x=24*TILE;this.player.y=24*TILE;this.flash('🔥 Pelita: satu ingatan terbakar')}}});
  this.ensureChunks();
 }
}
new Phaser.Game({type:Phaser.AUTO,width:innerWidth,height:innerHeight,backgroundColor:'#070b12',scene:Malkora,scale:{mode:Phaser.Scale.RESIZE}});

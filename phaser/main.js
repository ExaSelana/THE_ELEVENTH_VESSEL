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
  this.cameras.main.setBounds(0,0,WORLD_W*TILE,WORLD_H*TILE);
  this.player=this.add.circle(24*TILE,24*TILE,22,0xfacc15).setStrokeStyle(4,0x111827);
  this.label=this.add.text(24*TILE-38,24*TILE+28,'Pelancong',{fontFamily:'Georgia',fontSize:'16px',color:'#fff'}).setShadow(2,2,'#000');
  this.cameras.main.startFollow(this.player,true,.08,.08);
  this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SHIFT');
  this.joy={x:0,y:0};this.running=false;
  const analog=document.getElementById('analog'),stick=document.getElementById('stick');
  const move=e=>{const r=analog.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const len=Math.hypot(dx,dy),max=42;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform=`translate(${dx}px,${dy}px)`;this.joy.x=dx/max;this.joy.y=dy/max};
  analog.addEventListener('pointerdown',e=>{analog.setPointerCapture(e.pointerId);move(e)});
  analog.addEventListener('pointermove',e=>{if(e.buttons)move(e)});
  const reset=()=>{this.joy.x=0;this.joy.y=0;stick.style.transform='translate(0,0)'};
  analog.addEventListener('pointerup',reset);analog.addEventListener('pointercancel',reset);
  document.getElementById('attack').onclick=()=>this.flash('⚔️ Attack');
  document.getElementById('dash').onclick=()=>this.dash();
  document.getElementById('run').onclick=e=>{this.running=!this.running;e.currentTarget.style.background=this.running?'#854d0e':'#111827dd';this.flash(this.running?'🏃 Lari aktif':'🚶 Jalan')};
  document.getElementById('interact').onclick=()=>this.flash('✋ Interact');
  document.querySelectorAll('#skills button').forEach((b,i)=>b.onclick=()=>this.flash('✨ Skill '+(i+1)));
  this.info=document.getElementById('info');
 }
 ensureChunks(){
  const cx=Math.floor(this.player.x/(CHUNK*TILE)),cy=Math.floor(this.player.y/(CHUNK*TILE));
  for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++){
   if(x<0||y<0||x>=WORLD_W/CHUNK||y>=WORLD_H/CHUNK)continue;
   const key=x+','+y;if(this.loaded.has(key))continue;this.loaded.add(key);this.drawChunk(x,y);
  }
  this.info.innerHTML=`Chunk aktif: ${cx},${cy}<br>Chunk termuat: ${this.loaded.size}<br>Wilayah: ${this.regionName()}`;
 }
 flash(text){const t=this.add.text(this.player.x-40,this.player.y-80,text,{fontFamily:'Georgia',fontSize:'22px',color:'#facc15'}).setShadow(2,2,'#000');this.tweens.add({targets:t,y:t.y-45,alpha:0,duration:700,onComplete:()=>t.destroy()})}
 dash(){const dx=this.joy.x||1,dy=this.joy.y;this.player.x=Phaser.Math.Clamp(this.player.x+dx*130,40,WORLD_W*TILE-40);this.player.y=Phaser.Math.Clamp(this.player.y+dy*130,40,WORLD_H*TILE-40);this.flash('💨 Dash')}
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
  const speed=(this.running||this.keys.SHIFT.isDown?.52:.32)*delta;let dx=this.joy.x*speed,dy=this.joy.y*speed;
  if(this.keys.A.isDown||this.keys.LEFT.isDown)dx-=speed;
  if(this.keys.D.isDown||this.keys.RIGHT.isDown)dx+=speed;
  if(this.keys.W.isDown||this.keys.UP.isDown)dy-=speed;
  if(this.keys.S.isDown||this.keys.DOWN.isDown)dy+=speed;
  this.player.x=Phaser.Math.Clamp(this.player.x+dx,40,WORLD_W*TILE-40);
  this.player.y=Phaser.Math.Clamp(this.player.y+dy,40,WORLD_H*TILE-40);
  this.label.setPosition(this.player.x-38,this.player.y+28);
  this.ensureChunks();
 }
}
new Phaser.Game({type:Phaser.AUTO,width:innerWidth,height:innerHeight,backgroundColor:'#070b12',scene:Malkora,scale:{mode:Phaser.Scale.RESIZE}});

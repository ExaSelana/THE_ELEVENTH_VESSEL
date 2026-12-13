const RACES=[
{id:'human',name:'Manusia Aurellis',emoji:'🧑',stats:{STR:10,AGI:10,VIT:10,INT:10,WIS:10,DEX:10,LUK:10,PER:10},passive:'Limit Breaker'},
{id:'elf',name:'Elf Silvaren',emoji:'🧝',stats:{STR:7,AGI:13,VIT:8,INT:14,WIS:13,DEX:12,LUK:10,PER:15},passive:'Ancient Blood'},
{id:'orc',name:'Orc Gharzul',emoji:'👹',stats:{STR:16,AGI:8,VIT:15,INT:6,WIS:7,DEX:8,LUK:8,PER:9},passive:'Blood of the Warborn'},
{id:'goblin',name:'Goblin Liang Mirra',emoji:'👺',stats:{STR:7,AGI:16,VIT:8,INT:11,WIS:9,DEX:16,LUK:14,PER:13},passive:'Dirty Tricks'},
{id:'dwarf',name:'Dwarf Dorumhal',emoji:'🧔',stats:{STR:14,AGI:7,VIT:16,INT:9,WIS:11,DEX:10,LUK:8,PER:10},passive:'Forgeborn'},
{id:'beastkin',name:'Beastkin Rimbaya',emoji:'🐺',stats:{STR:12,AGI:15,VIT:11,INT:8,WIS:10,DEX:13,LUK:10,PER:16},passive:'Predator Instinct'}];
const CLASSES=['Knight','Berserker','Assassin','Ranger','Lancer','Monk','Mage','Cleric','Necromancer','Summoner','Illusionist','Alchemist'].map((name,i)=>({name,emoji:['🛡️','🪓','🗡️','🏹','🔱','👊','🔮','✨','💀','🐉','🌀','⚗️'][i],skill:['Shield Bash','Blood Frenzy','Shadow Strike','Piercing Shot','Dragon Thrust','Palm Wave','Arcane Bolt','Holy Light','Soul Drain','Spirit Call','Mirror Veil','Acid Flask'][i]}));

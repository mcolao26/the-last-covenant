'use strict';
// Keep roster IDs stable for sprites, boss kits, saves and online play.
const roster = fighterDefinitions;
if (roster.length !== 16 || Array.from(roster).some(r => !r)) throw new Error('Incomplete fighter roster');
// Stable IDs keep stage artwork, saves, boss encounters and online play compatible.
const arenas = arenaDefinitions;
if (arenas.length !== 10 || Array.from(arenas).some(a => !a)) throw new Error('Incomplete arena roster');
if (bossDefinitions.length !== 4 || Array.from(bossDefinitions).some(b => !b)) throw new Error('Incomplete boss roster');
const bosses=bossDefinitions.map(b=>b.name),bossArena=bossDefinitions.map(b=>b.arenaId),bossKit=bossDefinitions.map(b=>b.fighterId);
const modes=['Battle','Arcade','Survival','Boss Battles','Training','Archives','Settings'];
const colors=['#5ad8ff','#ff665e','#83eb91','#e6a0ff'];
// Item IDs 0–10 retain their original order. Timers are in simulation ticks.
const itemRules={
 interval:1800,chance:.5,weights:{Common:60,Rare:25,Epic:12,Legendary:3},
 lifetime:2700,pickup:62,gravity:.55,restitution:.52,friction:.91,restSpeed:2.1,
};
const itemDefs=[
 {name:'Manna',tier:'Rare',color:'#cfff72',heal:30},
 {name:'David’s Sling',tier:'Common',color:'#f5c786',uses:5,damage:9,speed:16,size:25,life:72,force:1,pose:11},
 {name:'Samson’s Jawbone',tier:'Rare',color:'#ffdfaf',uses:5,damage:22,force:1.34,reach:152,start:8,span:8,cool:31},
 {name:'Shield of Faith',tier:'Epic',color:'#60deff',duration:600,damageScale:.5},
 {name:'Jericho Horn',tier:'Common',color:'#ffac51',duration:300,speed:.6,jumpHeight:.55,shake:28,cool:24,pose:25},
 {name:'Mustard Seed',tier:'Epic',color:'#ffe326',duration:600,growth:1.1,cap:3,window:50},
 {name:'Loaves and Fishes',tier:'Common',color:'#7df4dc'},
 {name:'Flaming Sword',tier:'Rare',color:'#ff6436',uses:8,damage:16,force:1.07,reach:132,start:4,span:7,cool:18,burn:120,damagePerSecond:4},
 {name:'Shepherd’s Pouch',tier:'Common',color:'#ed995f',damage:4,speed:18,size:22,life:65,gravity:.14,force:4.6,cool:22,pose:11},
 {name:'Coil of Rope',tier:'Rare',color:'#ffda82',range:330,speed:26,cast:4,timeout:24},
 {name:'Water Jar',tier:'Common',color:'#65dffc',damage:40,speed:12,size:21,life:90,gravity:.38,force:.24,cool:22,pose:11},
 {name:'Blood of Christ',tier:'Legendary',color:'#ff3355'},
 {name:'North Star',tier:'Legendary',color:'#d1f9ff',speed:3.5,evade:190}
];
const awards=[['Against All Odds','Win a one against three battle.'],['Giant Slayer','Defeat Goliath as David.'],['Let My People Go','Win at the Red Sea as Moses.'],['Strongest Man Alive','Score three KOs with one Samson ultimate.'],['Faith Can Move Mountains','Win after reaching 250% damage.'],['In Seven Days','Win seven matches in a row.'],['The Chosen One','Defeat three level ten opponents.'],['Thou Shalt Not Fall','Win without losing a life.']];
const buttons={left:'KeyA',right:'KeyD',up:'KeyW',down:'KeyS',jump:'Space',light:'KeyJ',heavy:'KeyK',special:'KeyL',guard:'ShiftLeft',grab:'KeyO',ult:'KeyI',item:'KeyU',dropItem:'KeyY'};
const labels=['Move left','Move right','Aim up','Down / fast fall','Jump / double jump','Light attack','Hold heavy attack','Special + direction','Shield / dodge','Grab / throw','Revelation','Pick up / use item','Drop item'];
const baseRules={type:0,team:0,lives:3,time:5,start:0,damage:1,launch:1,gravity:1,speed:1,rate:1,hazards:1,items:1,friendly:0,dupes:1,sudden:1};
const defaults={music:48,fx:72,voice:70,sound:true,motion:1,shake:1,contrast:0,bindings:{...buttons},wins:0,plays:0,streak:0,best:0,xp:Array(16).fill(0),badges:[],saved:null,skins:Array(16).fill(0),favorite:0};
const endings=[
'On the far shore, the crowd had been waiting since dawn. He put aside the battle and sat down among them.',
'He lowered his staff. Only when the last child reached the shore did he turn to watch the waters close.',
'As the last star faded, a quiet song rose above the rooftops. One by one, lamps began to glow in the windows below.',
'The tents behind him were silent. Before sleep, he stood beneath the stars and tried once more to count them.',
'He used the last timber from the arena for a door. By sunset, a family had a home.',
'From the balcony he could see all the way to the city gates. The crowd had gone. The questions remained.',
'Four stones still lay in his pouch. He put them back in the stream and turned toward the sheep.',
'The army roared his name. Across the valley, a single shepherd stood his ground.',
'He held the broken column long enough for the last of the crowd to escape. Then he let go.',
'The first green shoot had broken through the mud. Above the ark, the rain gave way to color.',
'The chariot cleared the mountain at daybreak. A mantle drifted down to the man watching from the riverbank.',
'When the nets came up heavy, he called to the boats beside him. There was enough for everyone.',
'In a field of gold he saw the meaning of the dream. The storehouses would be ready when the lean years came.',
'From the palace balcony she heard the news sweep the streets. Her people had a future.',
'Below him, the gates stood open. He lowered the burning sword and watched the first travelers return.',
'The throne was his. In the silence between eruptions, he could still hear the beat of wings.'
];

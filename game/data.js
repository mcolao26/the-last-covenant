'use strict';
// Keep roster IDs stable for sprites, boss kits, saves and online play.
const roster = fighterDefinitions;
if (roster.length !== 16 || Array.from(roster).some(r => !r)) throw new Error('Incomplete fighter roster');
const arenas=[
['Red Sea Crossing','Exodus 14:19–29','A night wind opens a dry path between walls of water. At daybreak the sea returns.','Surges push fighters toward center stage.',0,[[334,428,227],[880,428,227],[608,294,224]]],
['Valley of Elah','1 Samuel 17:1–51','Two armies hold the hills above the valley where David selects five stones from the streambed.','Wide, steady ground. No hazards.',1,[[462,414,516]]],
['Tower of Babel','Genesis 11:1–9','Builders on the plain of Shinar use fired brick and bitumen. Work stops as their speech divides.','The outer scaffolds rise and fall.',2,[[260,451,206],[574,328,290],[974,451,206]]],
['Sea of Galilee','Mark 4:35–41','A night crossing turns perilous as waves break over the fishing boat, then the water falls calm.','The boats bob in the swell.',3,[[395,397,245],[814,446,240]]],
['Walls of Jericho','Joshua 6:1–20','Seven priests carry ram’s horns. On the seventh day the shout comes and the wall falls.','After seven signals the upper walls fall away.',2,[[286,397,225],[598,397,245],[929,397,225]]],
['Mount Sinai','Exodus 19:16–20','Fire and smoke cover the mountain. Thunder rolls as the horn grows louder above the camp.','Lightning strikes marked ground.',5,[[300,420,212],[641,253,188],[868,426,282]]],
['Mount Carmel','1 Kings 18:20–45','Fire consumes the offering on the twelve stones. A small cloud rises and rain follows.','Flames erupt at the altar.',1,[[240,436,265],[924,436,264]]],
['Noah’s Ark','Genesis 6–8','A wooden ark bears Noah’s household and the animals above the flooded earth.','Heavy waves wash over the deck.',3,[[534,421,372],[280,282,211],[940,282,211]]],
['Garden of Eden','Genesis 2–3','A river flows out from the garden where the tree of life and the tree of knowledge grow.','Vines grow into temporary pathways.',4,[[305,408,269],[865,408,269],[595,270,250]]],
['The Lions’ Den','Daniel 6','A stone seals the den. Daniel survives the night unharmed and answers the king at dawn.','Lions pounce across the lower level.',5,[[259,448,273],[697,354,272],[1040,484,190]]]
].map(([name,ref,bio,hazard,tile,ledges],id)=>({id,name,ref,bio,hazard,tile,ledges}));
const bosses=['Leviathan','Behemoth','The Great Dragon','The Four Horsemen'],bossArena=[0,1,5,4],bossKit=[9,7,15,13];
const modes=['Battle','Arcade','Survival','Boss Battles','Training','Archives','Settings'];
const colors=['#5ad8ff','#ff665e','#83eb91','#e6a0ff'];
const items=['Manna','David’s Sling','Samson’s Jawbone','Shield of Faith','Jericho Horn','Mustard Seed','Loaves and Fishes','Flaming Sword'];
const awards=[['Against All Odds','Win a one against three battle.'],['Giant Slayer','Defeat Goliath as David.'],['Let My People Go','Win at the Red Sea as Moses.'],['Strongest Man Alive','Score three KOs with one Samson ultimate.'],['Faith Can Move Mountains','Win after reaching 250% damage.'],['In Seven Days','Win seven matches in a row.'],['The Chosen One','Defeat three level ten opponents.'],['Thou Shalt Not Fall','Win without losing a life.']];
const buttons={left:'KeyA',right:'KeyD',up:'KeyW',down:'KeyS',jump:'Space',light:'KeyJ',heavy:'KeyK',special:'KeyL',guard:'ShiftLeft',grab:'KeyU',ult:'KeyI'};
const labels=['Move left','Move right','Aim up','Down / fast fall','Jump / double jump','Light attack','Hold heavy attack','Special + direction','Shield / dodge','Grab / throw','Revelation'];
const baseRules={type:0,team:0,lives:3,time:5,start:0,damage:1,launch:1,gravity:1,speed:1,rate:1,hazards:1,items:0,friendly:0,dupes:1,sudden:1};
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

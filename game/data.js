'use strict';
const roster=[
['Jesus','Jesus Christ','The Son of God','Balanced',[8,7,6,7,9,4],'#ffcf59','Walking on Water','Once per flight, a water step saves you below the edge.','Divine Palm|Turning Tables|Ascension|Peace, Be Still','The Second Coming','Rise into the clouds and descend in a golden shockwave.','Mark 4 • Matthew 14','His ministry took him across Galilee. His calm in the storm inspires a kit built around recovery and control.'],
['Moses','Moses','The Deliverer','Ranged control',[7,4,6,10,6,6],'#64e8ff','Promised Land','Stand your ground to resist knockback.','Serpent Staff|Plague of Locusts|Pillar of Fire|Stone Tablets','Parting of the Red Sea','Two walls of water crush toward the center.','Exodus 14','He led the Israelites out of Egypt. His staff and the plagues inspire his long-range attacks.'],
['Mary','Mary','The Blessed Mother','Aerial defense',[5,8,3,8,10,7],'#99c7ff','Grace','Fall slowly and steer more freely in the air.','Radiant Stars|Sacred Mantle|Heavenly Ascent|Intercession','Magnificat','Twelve stars spiral out, then burst and heal you.','Luke 1','Mary visits Elizabeth and sings of the humble being lifted up. Her mantle protects her in the air.'],
['Abraham','Abraham','Father of Nations','Summoner',[6,4,7,8,5,8],'#efabff','Covenant','Land three hits to earn a protective star.','Ram’s Charge|Stars of Promise|Desert Wind|Altar of Stone','As Numerous as the Stars','A night sky opens and constellations rain down.','Genesis 15 • 22','The promise of descendants as numerous as the stars inspires his celestial traps.'],
['Joseph','Joseph','The Carpenter','Builder',[9,4,8,5,6,6],'#ffc580','Craftsmanship','Each build strengthens your next structure.','Hammerfall|Timber!|Scaffolding|Reinforcement','The Master Builder','Build a timber cage and bring it crashing down.','Matthew 1 • 13','The carpenter takes his family to safety in Egypt. His tools become shelter and a means of escape.'],
['Pilate','Pontius Pilate','Governor of Judea','Counterattacker',[7,6,7,5,5,5],'#ff8764','Roman Authority','A successful counter empowers your attacks for six seconds.','Legionary Thrust|Shield Bash|Imperial Leap|Wash My Hands','By Order of Rome','Two shield formations advance with spears raised.','Matthew 27','The Roman governor washes his hands before the crowd. His counter turns an attacker’s force against them.'],
['David','David','The Shepherd','Sharpshooter',[5,10,3,9,7,6],'#acf47b','Sure Aim','Every fifth stone lands with extra force.','Sling Stone|Ricochet|Shepherd’s Vault|Low Sling','Giant Slayer','Line up one devastating shot across the battlefield.','1 Samuel 17','A shepherd faces a champion with a sling and stones. Keep moving and exploit a clear line of sight.'],
['Goliath','Goliath','Champion of Gath','Heavyweight',[10,2,10,8,3,3],'#ff984f','Bronze Armor','Resist light blows while charging a heavy strike.','Great Spear|Armored Charge|Titan Leap|Earth Stomp','Champion of Gath','Drive a spear through the ground, splitting the field.','1 Samuel 17','The armored Philistine challenges Israel from the valley. His reach is enormous, but he struggles offstage.'],
['Samson','Samson','The Judge','Grappler',[10,6,9,3,5,4],'#ff7462','Strength Unbound','Your throws hit harder as your damage increases.','Jawbone|Lion’s Grip|Rising Fist|Pillar Break','Final Strength','Pull two pillars inward and collapse the roof.','Judges 15–16','Samson’s strength is remembered in the account of the jawbone and the collapse of the temple.'],
['Noah','Noah','Keeper of the Ark','Summoner',[6,4,7,9,6,7],'#74eff2','Two by Two','Every second animal charge summons a partner.','Stampede|Water Burst|Rising Tide|Floodgate','The Great Flood','Ride a sweeping wave behind the Ark.','Genesis 6–9','Noah builds an ark to shelter his household and the animals through the flood.'],
['Elijah','Elijah','The Tishbite','Elementalist',[8,6,4,9,8,6],'#ff803d','Burning Coals','Specials leave a brief burn.','Fireball|Lightning|Flame Pillar|Embers','Chariot of Fire','Steer three passes of a blazing chariot.','1 Kings 18 • 2 Kings 2','A prophet calls down fire on Carmel. A fiery chariot later separates Elijah from Elisha.'],
['Peter','Peter','The Fisherman','Brawler',[7,7,6,6,7,4],'#58d2fc','Hook Line','Your grabs have extra reach.','Cast Net|Grappling Hook|Breaker|Cutlass','Fisher of Men','Draw fighters into a wide net and cast them skyward.','Mark 1 • John 18','A fisherman leaves his nets to follow Jesus. Hooks and nets let him close the distance.'],
['Dreamer','Joseph','The Dreamer','Illusionist',[5,8,4,8,8,10],'#c990ff','Dream Echo','A dodge leaves a damaging echo behind.','Phantom Grain|Mirage Step|Dream Flight|Double Vision','Seven Years of Famine','Grain traps enemies before an explosive harvest.','Genesis 37 • 41','Jacob’s son interprets Pharaoh’s dreams of plenty and famine. Strike from unexpected angles.'],
['Esther','Esther','Queen of Persia','Duelist',[6,9,4,6,7,7],'#ff94d8','Royal Favor','Recover from dodges faster.','Scepter|Royal Escort|Regal Ascent|Queen’s Gambit','Royal Decree','Mark enemy positions and call the royal guard.','Esther 4–8','Esther risks approaching the king on behalf of her people. Her timing and quick footwork reward precision.'],
['Michael','Michael','The Archangel','Aerial swordsman',[8,8,5,6,10,6],'#ffe599','Wings of Heaven','Jump a third time before landing.','Flaming Sword|Wing Dash|Heavenward|Diving Blade','War in Heaven','A host of radiant blades descends in formation.','Revelation 12','Michael and his angels confront the dragon. He dominates the air with swift, sweeping attacks.'],
['Satan','Satan','The Adversary','Trickster',[8,9,5,7,8,8],'#ff506a','Dark Pursuit','Hit a stunned opponent to gain extra charge.','Serpent Fang|Shadow Step|Dark Flight|Hellfire','The Great Dragon','Take dragon form and breathe a torrent of fire.','Revelation 12','The dragon battles Michael in heaven. Teleports and bursts of flame keep opponents guessing.']
].map(([name,full,title,role,stats,col,passive,perk,moves,ult,desc,ref,bio],id)=>({id,name,full,title,role,stats,col,passive,perk,moves:moves.split('|'),ult,desc,ref,bio}));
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

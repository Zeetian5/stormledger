// species.js — the 18 fish of the Stormledger, each drawn as itself:
// body shape, palette, pattern, rarity, home waters and waking hours.

export const SPOTS = [
  { id: 'pier',   name: 'Lantern Pier',   depth: 'shallow', tint: '#2e7f86' },
  { id: 'kelp',   name: 'Kelp Shallows',  depth: 'shallow', tint: '#3f9e63' },
  { id: 'reef',   name: 'Ember Reef',     depth: 'mid',     tint: '#c96a3b' },
  { id: 'wreck',  name: 'The Drowned Wreck', depth: 'mid',  tint: '#5b6fa6' },
  { id: 'trench', name: 'Glass Trench',   depth: 'deep',    tint: '#274b73' },
  { id: 'storm',  name: 'Storm Mouth',    depth: 'deep',    tint: '#6a4a8c' },
];

export const TIMES = [
  { id: 'dawn',  name: 'Dawn',  icon: '☀' },
  { id: 'noon',  name: 'Noon',  icon: '◐' },
  { id: 'dusk',  name: 'Dusk',  icon: '☾' },
  { id: 'night', name: 'Night', icon: '★' },
  { id: 'storm', name: 'Storm', icon: '⚡' },
];

// shape: round | long | eel | flat | shark ; pattern: stripes|spots|scales|plain|bands
export const SPECIES = [
  { id:'sunperch', name:'Sunperch', stars:1, shape:'round', body:'#e8a13c', belly:'#f7dc9a', fin:'#c46a1e', pattern:'stripes', kg:[0.2,0.8], price:6, spots:['pier','kelp'], times:['dawn','noon','dusk'], fight:0.25 },
  { id:'reedpike', name:'Reed Pike', stars:1, shape:'long', body:'#7fae4c', belly:'#dce8b0', fin:'#4d7a2e', pattern:'spots', kg:[0.5,1.6], price:9, spots:['kelp','pier'], times:['dawn','dusk'], fight:0.35 },
  { id:'harborcod', name:'Harbor Cod', stars:1, shape:'round', body:'#8a97a3', belly:'#e6edf2', fin:'#5d6b76', pattern:'spots', kg:[0.8,2.4], price:11, spots:['pier','wreck'], times:['noon','dusk','night'], fight:0.4 },
  { id:'ribbonkoi', name:'Ribbon Koi', stars:2, shape:'round', body:'#f2f0e6', belly:'#ffffff', fin:'#e4572e', pattern:'bands', kg:[0.6,1.8], price:22, spots:['kelp'], times:['dawn','noon'], fight:0.45 },
  { id:'embertrout', name:'Ember Trout', stars:2, shape:'long', body:'#d95f2e', belly:'#f6c177', fin:'#8c3312', pattern:'spots', kg:[0.7,2.2], price:26, spots:['reef','pier'], times:['dusk','dawn'], fight:0.55 },
  { id:'coralsnapper', name:'Coral Snapper', stars:2, shape:'round', body:'#e26d8d', belly:'#f9d3dd', fin:'#b23a5c', pattern:'scales', kg:[1.0,3.0], price:30, spots:['reef'], times:['noon','dusk'], fight:0.6 },
  { id:'glasseel', name:'Glass Eel', stars:2, shape:'eel', body:'#9fd8d2', belly:'#e4fbf7', fin:'#4fa8a0', pattern:'plain', kg:[0.4,1.2], price:34, spots:['trench','wreck'], times:['night'], fight:0.5 },
  { id:'velvetcat', name:'Velvet Catfish', stars:3, shape:'long', body:'#4a3b63', belly:'#9a86c4', fin:'#2c2140', pattern:'plain', kg:[2.0,5.5], price:48, spots:['wreck','kelp'], times:['night','dusk'], fight:0.7 },
  { id:'moonkoi', name:'Moonkoi', stars:3, shape:'round', body:'#dfe6f5', belly:'#ffffff', fin:'#8fa8d8', pattern:'bands', kg:[1.2,3.2], price:55, spots:['kelp','pier'], times:['night'], fight:0.65 },
  { id:'stormmackerel', name:'Storm Mackerel', stars:3, shape:'long', body:'#3e7cb1', belly:'#cfe6f5', fin:'#1d4e79', pattern:'stripes', kg:[1.5,4.0], price:52, spots:['storm','reef'], times:['storm','dusk'], fight:0.8 },
  { id:'pearlsturgeon', name:'Pearl Sturgeon', stars:3, shape:'shark', body:'#b8c4cc', belly:'#f4f7f8', fin:'#7d8f99', pattern:'scales', kg:[3.0,8.0], price:74, spots:['trench','wreck'], times:['dawn','night'], fight:0.85 },
  { id:'lanternfish', name:'Abyss Lanternfish', stars:4, shape:'round', body:'#1d2b4f', belly:'#3d5a8c', fin:'#0e1830', pattern:'spots', kg:[0.8,2.0], price:96, spots:['trench'], times:['night'], fight:0.75, glow:true },
  { id:'gildedarowana', name:'Gilded Arowana', stars:4, shape:'long', body:'#e3b341', belly:'#fbe8a6', fin:'#a97b16', pattern:'scales', kg:[1.8,4.5], price:120, spots:['reef','kelp'], times:['dawn','dusk'], fight:0.9 },
  { id:'wreckgrouper', name:'Wreck Grouper', stars:4, shape:'round', body:'#6b4a2f', belly:'#c9a06b', fin:'#402a17', pattern:'spots', kg:[4.0,11.0], price:110, spots:['wreck'], times:['noon','night'], fight:1.0 },
  { id:'thunderray', name:'Thunder Ray', stars:4, shape:'flat', body:'#5a4a8c', belly:'#cbbcf0', fin:'#382a63', pattern:'spots', kg:[3.5,9.0], price:132, spots:['storm','trench'], times:['storm','night'], fight:1.05, glow:true },
  { id:'kingmarlin', name:'King Tide Marlin', stars:5, shape:'shark', body:'#274b8f', belly:'#d7e6fb', fin:'#132c59', pattern:'stripes', kg:[8.0,22.0], price:210, spots:['storm','reef'], times:['dusk','storm'], fight:1.25 },
  { id:'stormleviathan', name:'Storm Leviathan', stars:5, shape:'shark', body:'#3b2d5c', belly:'#8c7bb8', fin:'#1e1438', pattern:'bands', kg:[14.0,34.0], price:340, spots:['storm'], times:['storm'], fight:1.45, glow:true, legend:true },
  { id:'glasswhale', name:'Glasswhale Calf', stars:5, shape:'round', body:'#a8d4e6', belly:'#f2fbff', fin:'#5f9dbd', pattern:'plain', kg:[10.0,26.0], price:300, spots:['trench'], times:['night','dawn'], fight:1.3, legend:true },
];

export const RODS = [
  { name:'Driftwood Rod', power:1.0, price:0, note:'casts true, tires slow' },
  { name:'Bamboo Stormrod', power:1.18, price:140, note:'+18% reel, wider sweet spot' },
  { name:'Carbon Harpooner', power:1.38, price:380, note:'+38% reel, calm needle' },
  { name:'Leviathan Winch', power:1.65, price:900, note:'+65% reel, legend-ready' },
];
export const LURES = [
  { name:'Cork Bobber', bite:1.0, price:0, note:'honest nibbles' },
  { name:'Ember Spoon', bite:1.25, price:90, note:'bites come faster' },
  { name:'Moon Minnow', bite:1.5, price:260, note:'rare fish notice it' },
  { name:'Storm Siren', bite:1.9, price:640, note:'legends hear it sing' },
];
export const BAITS = [
  { name:'Dock Worms', rare:0, price:0, note:'common fare' },
  { name:'Shrimp Paste', rare:0.08, price:70, note:'+rare chance' },
  { name:'Pearl Roe', rare:0.16, price:220, note:'++rare chance' },
  { name:'Leviathan Chum', rare:0.28, price:560, note:'the deep comes up' },
];

export const QUESTS = [
  { id:'q1', text:'Land 6 fish today', goal:6, kind:'count', reward:60 },
  { id:'q2', text:'Catch a ★★★+ fish', goal:1, kind:'stars', reward:90 },
  { id:'q3', text:'Sell 400c of fish', goal:400, kind:'sold', reward:120 },
  { id:'q4', text:'Land a legend', goal:1, kind:'legend', reward:300 },
];

export const speciesById = (id) => SPECIES.find((s) => s.id === id);

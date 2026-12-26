import {name,project,reach,water} from './basin.mjs'
import {friends} from './letters.mjs'
const suppers={
  '01':['Smoke the cider','Sell the first barrel for 8 coin.','A white curl of smoke gets in at the bunghole. For months afterwards people stop you in the street to ask whether you can do it again.',c=>c.give('coin',8)],
  '02':['Braid the eel line','Gain a knotless net and an Orr silver eel.','The line has enough give for a big eel to turn round and take hold of its own tail. They bring it to you in a hat.',c=>{c.give('coreNet');c.give('coreEel')}],
  '03':['Raise a phantom','A second project crew for this turn.','The stage carpenter draws a long face on a sheet and fills it with smoke from the ovens. The children insist on taking over the housework so the grown-ups can see it too.',c=>c.f.work+=2],
  '04':['Haul up a sunken wood','Gain 6 timber.','The hooks bite and six trees lift their naked arms above the surface. At the top of one a magpie’s nest has turned to stone.',c=>c.f.wood+=6],
  '05':['Teach the eel run','Gain a chart and learn to dive one step deeper.','An eel knows the way to the sea, says the boy with the pointer. Even in a sealed jar it turns a little when you move the jar.',c=>{c.give('coreMap');c.f.eel=true}],
  '12':['Weave a cradle','Gain a fine bedsheet. Both children gain 2 trust.','Stretch the warp between two trees. Put a baby in it. The weight gives just the right tension. The baby is now nineteen and wants another turn.',c=>{c.give('coreSheet');c.f.trust=c.f.trust.map(x=>x+2)}],
  '13':['Stage the apple trial','Stand in as an advocate on any shared title.','An apple is suing the man who grew it. On the first night he loses. On the second night he is ordered to plant its pips. Your neighbours call you to the bar.',c=>c.f.bar=true],
  '14':['Build a screw jack','Gain an extra berth, up to five.','Turn a cider screw upside down and it will lift a house off its feet. Under it, wet and grubby, lies enough spare decking for a whole room.',c=>c.f.space=Math.min(5,c.f.space+1)],
  '15':['Teach the graft','Gain 2 herbs and a grafting knife.','They bring a branch into the schoolroom and set a watch by it. In the middle of a cold night a girl looks up from her sums and smells the spring.',c=>{c.give('herb',2);c.give('legacyGraft')}],
  '23':['Hang the theatre in silk','Gain close canvas and a costume for passing unseen.','The old quick change needs three people, one of them a twin. The new trick is done entirely by drawing threads.',c=>{c.give('coreCanvas');c.give('legacyCurtain')}],
  '24':['Rig the crane','Future rafts cost no timber.','On the third attempt the box hangs quite steady. A cat walks over from the roof, curls up in it and allows itself to be lowered to the deck.',c=>c.f.derrick=true],
  '25':['Print a primer','Gain 3 rush paper and 3 Lore experience.','Ink the pattern, lay on the paper, pass a roller across it. Forty children learn to read from a text that begins with instructions for washing wool.',c=>{c.give('corePaper',3);c.xp('lore',3)}],
  '34':['Make the mountain move','Sell an illusion for 12 coin.','Half a mile of scenery drops smoothly into the water. Several of the audience write to the king about the splendid view.',c=>c.give('coin',12)],
  '35':['Invite the understudies','Keep both trades at the next succession regardless of trust.','The smaller children take on the larger parts. A man you used to be afraid of stands in the wings, looking down at a child who has his walk exactly.',c=>c.f.twins=true],
  '45':['Try the diving bell','Dive two steps deeper and recover a gem.','The teacher insists on coming down with the canary. At the bottom of the works’ test lake she points to the stars of mica in the stone and names the constellations.',c=>{c.f.bell=true;c.give('gem')}]
}
const key=(i,j)=>[i,j].sort().join('')
export function deckText(c){
  const f=c.f
  return 'Shift one room to the bow or exchange one with a raft each turn. Neighbours can share a supper once per pair, one supper per turn. '+f.pairs.length+' of 15 shared.\n\nDive reach '+reach(c)+'. The new crew brings two timber at each succession. Import wood from outside or break up driftwood here.'+(f.t===20?' The last summer has no turn limits.':'')
}
export function deck(c,add){
  const f=c.f
  friends(c,add)
  if(f.space<5&&(f.extensions||0)<2)project(c,add,'extend','Add a berth','Extend the deck to hold '+(f.space+1)+' rooms. The yard adds up to two berths.',()=>{
    f.extensions=(f.extensions||0)+1;f.space++;c.log('They test the new timbers by dancing on them. Your house now takes '+f.space+' rooms.')
  },3)
  if(!f.bell)project(c,add,'bell','Cast a diving bell','Dive two steps deeper.',()=>{f.bell=true;c.log('It makes a perfect note when you hit it with a hammer. The note lasts longer under water.')},3)
  project(c,add,'saw','Break up driftwood','Gain 3 timber.',()=>{
    f.wood+=3;c.log(water[f.t]?'A soft bump in the night. A log long enough to make three good joists.':'In the dry bed of the river you find three old trees gone hard as iron.')
  })
  if(!f.supply||f.t===20)for(const [id,n] of [['wood',2],['coreBoard',5],['coreCrook',7]]){
    if(id!=='wood'&&!c.has(id))continue
    add('bring'+id,'Stow '+c.item(id).name.toLowerCase(),{cost:{[id]:1},group:'From outside',hint:'+'+n+' timber without a project. One import per turn.'},()=>{
      f.wood+=n;f.supply=true;c.log('You step through the trees with an armful of wood. Back home it makes '+n+' long planks.')
    })
  }
  for(let p=1;p<f.line.length;p++){
    const i=f.line[p-1],j=f.line[p],k=key(i,j),[title,hint,text,effect]=suppers[k]
    if(!f.pairs.includes(k))add('pair'+k,title,{group:'Shared supper',hint:name(i)+' and '+name(j)+'. '+hint,disabled:f.feast&&f.t<20?'Already held a supper':''},()=>{
      f.pairs.push(k);f.feast=true;effect(c);c.log(text)
      if(f.pairs.length===6)c.mark('table','Sat six pairs down to supper')
    })
    if(!f.shift||f.t===20)add('bow'+j,'Shift '+name(j)+' to bow',{hours:0,group:'Deck order'},()=>{
      f.line.splice(p,1);f.line.unshift(j);f.shift=true;c.log('The '+name(j)+' families go forward. A new view from every window.')
    })
  }
}
const exports=[
  ['Trade for barrel herring','coreCure',3],['Buy an orchard lunch','coreHare',3],['Order close canvas','coreCanvas',4],
  ['Print a playbill','corePaper',2],['Buy knee timber','coreCrook',4],['Buy a chart','coreMap',5]
]
export function abroad(c,add){
  c.f.map.forEach((s,i)=>{
    if(s!=='away'||c.f.delivery[i]===c.day)return
    const [label,id,n]=exports[i]
    add('cart'+i,label,{group:'Travelling wards',cost:{coin:n},hint:name(i)+' · '+c.item(id).name+'. One per day.'},()=>{
      c.give(id);c.f.delivery[i]=c.day;c.log('The cart of '+name(i)+' rocks on its springs. You collect your order.')
    })
  })
}

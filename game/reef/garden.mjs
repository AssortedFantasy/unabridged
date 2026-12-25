import {panel,phase,has,pay,needs} from './common.mjs'
// Seed ID = root stock and flower. Grafting preserves the first digit
// of the mother and the last digit of the pollen parent.
const plants={
  '00':['Pond rice','Three rice for the landing.'],
  '01':['Boat cotton','A length of cloth, lint and one wood.'],
  '02':['Compass grass','A leaf that keeps a course. Take to the cutters or sell in Jade.'],
  '10':['Knuckle yam','Two rice. Its sap restores six health.'],
  '11':['Reed honey','Make two dew for forced growth.'],
  '12':['Widow’s lantern','A lantern fruit. Take to the Widow fleet or use on a night approach.'],
  '20':['Salt bread','One loaf and one twist of salt.'],
  '21':['Shell tar','Two pitch. A shipwright can seal a hull with a thumbful.'],
  '22':['Sea nut','One flask of oil.']
}
const waters=['sweet','mixed','sea']
const roots=['pond','reed','coral']
const colors=['white','gold','red']
const salt=(f,i)=>Math.max(0,Math.floor(((i+f.offset)%6)/2)-Number(phase(f)===2))
const compatible=(f,i)=>{
  const b=f.beds[i]
  if(!b||b.size===2)return false
  const need=Number(b.id[0])
  return f.keeper||b.cap||need===salt(f,i)||(has(f,'grower')&&Math.abs(need-salt(f,i))===1)
}
const adjacent=i=>[(i+5)%6,(i+1)%6]
function effect(c,id) {
  const f=c.f
  switch(id) {
    case '00':f.rice+=3;break
    case '01':c.give('cloth');c.give('reefCotton');f.wood++;break
    case '02':c.give('reefLeaf');break
    case '10':f.rice+=2;c.heal(6);break
    case '11':f.dew=(f.dew||0)+2;break
    case '12':c.give('reefLamp');break
    case '20':c.give('salt');c.give('bread');break
    case '21':f.pitch+=2;break
    case '22':c.give('oil');break
  }
  f.fruit[id]=(f.fruit[id]||0)+1
  if(Object.keys(f.fruit).length===9) {
    if(c.mark('orchard','Harvested every flower of the salt wheel')) {
      f.honor+=5
      c.give('reefScion')
      c.log('All nine. Finch strips a thin piece of green bark from the handle of his knife. He has been keeping it alive for twenty years. “Take this back to Jade. We can try putting the wood back now.”')
    }
  }
}
export function sprout(f) {
  const ripe=[]
  f.beds.forEach((b,i)=>{
    if(!b)return
    if(compatible(f,i)&&++b.size===2)ripe.push(i+1)
    b.cap=false
  })
  if(!f.anchor)f.offset=(f.offset+1)%6
  return ripe.length?'Baskets '+ripe.join(', ')+' are in flower.':''
}
function description(f,b,i) {
  const content=b?plants[b.id][0]+' · '+['sprout','bud','ripe'][b.size]+(b.size===2?'':compatible(f,i)?' ↑':' —'):'empty'
  return (i+1)+' '+waters[salt(f,i)]+' · '+content
}
export function wheelScene(f) {
  const rows=[0,2,4].map(i=>description(f,f.beds[i],i)+' / '+description(f,f.beds[i+1],i+1))
  const b=f.beds[f.bed]
  return rows.join('\n\n')+'\n\n'+(f.anchor?'Anchored.':'Turns one place after growth.')+' ↑ grows at the tide bell. Dew '+(f.dew||0)+' · seeds '+f.book.length+'/9 · tasted '+Object.keys(f.fruit).length+'/9.'+
    (b?'\n\nBasket '+(f.bed+1)+' has '+roots[b.id[0]]+' roots ('+waters[b.id[0]]+') and '+colors[b.id[1]]+' flowers. '+plants[b.id][1]:'')
}
function graft(c,first,second) {
  const f=c.f,b=f.beds[first],p=f.beds[second]
  const seed=b.id[0]+p.id[1]
  b.size=p.size=1
  const fresh=!f.book.includes(seed)
  if(fresh)f.book.push(seed)
  c.xp('wild',2)
  c.log('Pollen sticks to the bristles of a sleeping bee. You carry the bee in your cupped palms and set it gently in the second flower. '+
    (fresh?'A new seed for the library. ':'You recognise the seed at once. ')+plants[seed][0]+' keeps '+roots[b.id[0]]+' roots and bears '+colors[p.id[1]]+' flowers. Both parents go back to bud. The seed can be sown as often as you like.')
}
function finch(c,add) {
  const f=c.f
  const tasks=panel(add,'Finch’s nursery')
  if(!f.botany)tasks('botany','Inspect Finch’s wooden leg','Learn to graft and collect the nine seeds.',()=>{
    f.botany=true
    f.dew=(f.dew||0)+2
    c.log('The foot has put down roots between the boards. Finch divides the roots with the back of a spoon. “Lop off a leg and a tree sends up a man. Lop off a tree and you get me.”\n\nHis family cut a sacred grove to build the first wheel. He wants to put it back. “Keep two ripe baskets side by side. Choose the one that gives the roots. Brush it with the other flower. The library keeps every cross. I need fruit from every kind.” He gives you two dew to force growth.')
  },'',0)
  if(!f.chill&&c.has('fenWax'))tasks('jars','Line the dew jars with green wax','Every tide now brings one free dew.',()=>{
    f.chill=true
    c.log('The wax draws little beads of water out of the air, even at noon. Finch sets the jars in the shadow of a leaf.')
  },'',1,{fenWax:1})
  if(c.done('fen:compact')&&!f.keeper)tasks('inlet','Copy the charter intake','Fit locks. Plants always receive the right water.',()=>{
    f.keeper=true
    c.log('The intake sinks towards the denser sea water. A floating spoon skims sweet water off the top. Finch lowers a hundred little pipes, each as thin as a stalk of grass.')
  },'',3)
  if(f.book.length>=5&&!f.school)tasks('nursery','Open a free seed school','Send five kinds of seed. Unlock free hand pollination across the wheel.',()=>{
    f.school=true;f.honor+=2
    c.log('A row of scraped knees dangles from the rail. The children have trained the bees to follow a finger. Distance between baskets no longer matters.')
  },'',2)
  if(f.book.length>=6&&!f.louse)tasks('louse','Catch the white louse','Investigate the red dust on the beds.',()=>{
    f.louse=true
    c.log('There is a tiny copper band round its leg. Through a drop of dew you read a number and the words “For recovery, Hall of Shells, Jade.” A second louse lands on the back of your hand. It has a band with your own name on it.')
  })
}
export function garden(c,add) {
  const f=c.f
  if(c.at==='jade') {
    if(f.louse&&!f.lab)panel(add,'Hall of Shells')('lab','Bring in the numbered louse','Learn why it knows your name.',()=>{
      f.lab=true
      c.log('Drawers run up the wall to the ridgepole. Each contains a dry specimen and a picture of the body on which it was found. Human, bird, tree. Your own picture is older than you are. “Those are studies of the grove before they felled it,” says a clerk. “All the people it meant to grow.” He points out a clearing on the old map.')
    })
    if(c.has('reefScion')&&!f.grove) {
      const done=panel(add,'The old grove')
      for(const [k,title,hint] of [['wild','Plant out the whole grove','Let the wood grow strange people. Receive a second life at sea.'],['tame','Graft the wood to your own root','Found a line of kin. Inherit an extra trade at succession.']])done(k,title,hint,()=>{
        f.grove=k
        c.mark(k,k==='wild'?'Replanted the lost orchard of people':'Gave the grove a family name')
        c.xp('wild',3)
        c.log(k==='wild'?'Finch cuts a slit in the earth with his heel. You drop in the green scion. The first shoot opens like a fist. There is a thumbprint on the leaf. Finch holds his own thumb against it. A perfect match. From now on, once per voyage, a stranger will come to your aid when your hull breaks.':
          'The knife goes down just far enough to draw a drop of white sap. You hold your wrist against the wound. Under the soil something returns the pressure. When you draw away there are dozens of little hands waving in the wind.')
      },!f.lab?'Find the numbered louse on the garden wheel and take it to the Hall of Shells.':'',3,{reefScion:1})
    }
    if(c.has('reefLeaf'))panel(add,'Hall of Shells')('sellleaf','Sell a compass leaf','Receive five coins.',()=>{
      c.give('coin',5)
      c.log('A surveyor takes a straight line through the leaf and the window and buys it at once. Five coins.')
    },'',1,{reefLeaf:1})
    return
  }
  if(c.at!=='reefWheel'||!f.founded)return
  const i=f.bed,b=f.beds[i],beds=panel(add,'Garden wheel')
  if(i<0) {
    f.beds.forEach((plant,j)=>beds('bed'+j,'Basket '+(j+1)+' · '+(plant?plants[plant.id][0]:'Empty'),plant?'Tend or replace.':'Sow from the library.',()=>{
      f.bed=j
      c.log('You steady basket '+(j+1)+' with your knee. '+(plant?plants[plant.id][1]:'Dark leaf mould, damp as cake.'))
    },'',0))
    beds('spin','Turn one place','Rotate water positions without advancing the tide.',()=>{
      f.offset=(f.offset+1)%6
      c.log('The paddles slip into the next pond. A freshwater snail lets go in the nick of time.')
    })
    beds('chain',f.anchor?'Release the wheel':'Anchor the wheel','Growth still follows the bell.',()=>{
      f.anchor=!f.anchor
      c.log(f.anchor?'The chain rattles down into the well.':'The wheel tugs at the bearing like a kite at a string.')
    },'',0)
    const rules=panel(add,'Library')
    rules('seeds','Read the root and pollen register','How to grow each fruit.',()=>{
      const chart=Object.keys(plants).sort().map(k=>roots[k[0]]+' × '+colors[k[1]]+' — '+plants[k][0]+(f.fruit[k]?' (tasted)':f.book.includes(k)?' (seed)':'')).join('\n\n')
      c.log('Match the roots to water. Pond wants sweet, reed mixed, coral sea. Two good tides from sprout to fruit. Harvest sends fruit back to bud. Graft from the root basket with the flower of a ripe neighbour.\n\n'+chart)
    },'',0)
    rules('mist','Collect dew in a shell','One dew to force one stage of growth.',()=>{
      f.dew=(f.dew||0)+1
      c.log('You walk the length of the grove tipping each open leaf into the shell. One bead keeps its shape all the way back.')
    },'',2)
    finch(c,add)
    return
  }
  beds('wheel','Return to the wheel','',()=>{f.bed=-1;f.seeds=false;c.log('Finch lets the basket drift back into place.')},'',0)
  if(b&&!f.seeds) {
    if(b.size<2) {
      beds('force','Open the bud with dew','One dew. Gain one stage now, in any water.',()=>{
        f.dew--;b.size++
        c.log(b.size===2?'The flower opens so fast it lifts a visiting bee into the air.':'The shell of the seed splits. A bud leans towards you.')
      },!f.dew?'Collect dew at the wheel.':'')
      if(!compatible(f,i))beds('cap','Fit a water cup','Keep the right water for one tide.',()=>{
        b.cap=true
        c.log('A little shell cup slips over the dangling roots.')
      })
    } else {
      beds('pluck','Pick '+plants[b.id][0].toLowerCase(),plants[b.id][1]+' Return to bud.',()=>{
        effect(c,b.id)
        b.size=1;f.bed=-1
        c.xp('wild')
        c.log('One clean snip. '+plants[b.id][1])
      })
      const candidates=f.school?f.beds.map((_,j)=>j):adjacent(i)
      for(const j of candidates) {
        const other=f.beds[j]
        if(i===j||!other)continue
        const seed=b.id[0]+other.id[1]
        panel(add,'Pollination')('graft'+j,'Take pollen from '+(j+1),plants[seed][0]+(f.book.includes(seed)?' · already in library.':' · new seed.')+' Both return to bud.',()=>graft(c,i,j),other.size!==2?'Both baskets must be ripe.':'')
      }
    }
    beds('replace','Choose a replacement','The library keeps this seed.',()=>{f.seeds=true;c.log('You untie the little book of leaves.')},'',0)
  } else for(const key of f.book) {
    panel(add,waters[key[0]]+' water')('plant'+key,'Sow '+plants[key][0].toLowerCase(),colors[key[1]]+' flower. '+plants[key][1],()=>{
      f.beds[i]={id:key,size:0};f.seeds=false
      c.log('The seed has a hook on one end. You press it into the damp peat, hook up.')
    })
  }
}

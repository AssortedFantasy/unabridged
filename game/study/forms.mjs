// One form for each unordered pair. The matrix is a learned object.
// Incarnation is temporary. The history of a body's actions is permanent.
import {courses,ids,attrs,title,menu} from './common.mjs'
export const forms={
  march:{
    pair:['survey','law'],name:'Boundary warden',stats:{sight:3,speech:3,heart:1,stealth:-2},
    change:'A red scar goes round the wrist exactly where the old court used to tie a measuring cord. Everyone who has ever lost land can see it.',
    act:'Convene a boundary court',effect:'Earn 3 silver per distinct field site in the two disciplines. Also receive a paper of safe conduct.',
    perform(c){
      const n=this.pair.flatMap(k=>courses[k].evidence.filter(([place])=>c.f.records[k+place])).length
      c.give('coin',3*n);c.give('stSheet')
      return 'The bailiff enters '+n+' days of attendance in his book. Payment comes to '+(3*n)+' silver. A woman whose entire orchard was lost in fees asks where the hearing takes place tomorrow.'
    }
  },
  house:{
    pair:['survey','ward'],name:'House of clay',stats:{vigor:16,haul:3,warmth:3,speed:-2},
    change:'The breath that comes out of you smells of a house after rain. You can feel the exact slope of the floor through both soles.',
    act:'Build a refuge here',effect:'Choose this public site as a permanent place of shelter. On returning, recover full health and a ration in one hour each day. Replaces the old refuge.',
    perform(c){c.f.refuge=c.at;return 'You leave three walls, a good fire bed and a book in an oilskin cover for the next traveller.'},public:true
  },
  tow:{
    pair:['survey','tide'],name:'Towpath walker',stats:{wild:2,sail:3,haul:4,focus:-1},
    change:'You walk with the lean of a man on a tow rope. Roads where there was once a river feel as level as water.',
    act:'Mark one end of a towpath',effect:'Mark two distinct public places on successive transformations to establish a free two-way path of one hour. A third mark begins a replacement.',
    perform(c){
      const f=c.f
      if(!f.tow||f.tow.length===2)f.tow=[c.at]
      else f.tow.push(c.at)
      return f.tow.length===1?'The first iron staple goes low into the stone.':'The men below wave their coats when the line goes taut.'
    },public:true,blocked:c=>c.f.tow?.length===1&&c.f.tow[0]===c.at?'Choose a different end.':''
  },
  basalt:{
    pair:['survey','assay'],name:'Basalt body',stats:{dig:5,might:4,guard:3,sail:-1,stealth:-3},
    change:'For a time, faults in the bedrock show up as pale cracks under the nail. There is a sound of broken gravel when you try to speak.',
    act:'Open a pocket of hard stone',effect:'At a working quarry or mountain obtain 4 ore, one iron and one gem.',
    perform(c){c.give('ore',4);c.give('iron');c.give('gem');return 'You get a hand round a broken seam. Some of the smaller stones keep the print of your fingers.'},
    blocked:c=>['mine','high','pass','bone','brass','red','under'].includes(c.at)?'':'Find the Delve, the heights, the Rib Roads, the Ninth Borough, Kettle Country or the Lantern Sea.'
  },
  meridian:{
    pair:['survey','star'],name:'Axial distance',stats:{sight:4,speed:3,lore:1,guard:-1},
    change:'The ground unrolls like a ribbon in the back of the head. Behind your eyelids you see the places where its creases meet.',
    act:'Fold a long road',effect:'Choose a public destination you have visited. Make one crossing in no time before this form ends.',public:true,
    perform(c){c.f.page='destination';return 'A distant strip of ground has come level with your eyes. Choose the place to step down.'}
  },
  pardon:{
    pair:['law','ward'],name:'Witness under mercy',stats:{heart:2,speech:4,guard:1,blade:-1},
    change:'The lines in your palms have become a short act of indemnity. They shine when turned to the light.',
    act:'Petition for release',effect:'End all outstanding inscription penalties and their waiting times. Receive two papers of safe conduct.',
    perform(c){
      c.f.vows=[]
      for(const g of c.f.glyphs)g.next=0
      c.give('stSheet',2);return 'Every unsatisfied entry in the register is stroked out in the same ink. The court officer asks that you remember who allowed it.'
    }
  },
  customs:{
    pair:['law','tide'],name:'Customs lieutenant',stats:{guile:2,sail:3,speech:2,luck:-1},
    change:'The names of all the people you have ever met at a river crossing take the place of a morning’s ordinary thoughts.',
    act:'Claim a share of customs',effect:'At a harbour, take 2 fish, 2 oil, 2 salt and 8 coin in lieu of a fee.',
    blocked:c=>['quay','rim','jade','under','coast','ink','still'].includes(c.at)?'':'Go to a public harbour or river landing.',
    perform(c){for(const k of ['fish','salt','oil'])c.give(k,2);c.give('coin',8);return 'The cargo inspector takes a cut for your dinner. You come away with enough to set up a small shop.'}
  },
  coiner:{
    pair:['law','assay'],name:'Keeper of weight',stats:{craft:2,focus:3,speech:2,speed:-1},
    change:'You can feel the lightness of worn money before it touches your skin. A dishonest weight gives a brief pain just behind the eyes.',
    act:'Strike a trial run of coin',effect:'Convert one iron bar to 14 coin and two sheets of charter silver.',
    cost:{iron:1},perform(c){c.give('coin',14);c.give('stSilver',2);return 'The assayer has the first piece cut in half. One half goes in the sample press. The other goes to a man who has lost his place at the machines.'}
  },
  double:{
    pair:['law','star'],name:'Legal double',stats:{guile:2,lore:2,stealth:3,heart:-2},
    change:'The clerk behind the grille goes pale. Your name appears twice on his list, in two different hands. He thinks he has made a mistake.',
    act:'Exercise the second signature',effect:'Take 2 experience in every skill whose learned rank is below your Lore rank. Minimum two in guile.',
    perform(c){
      const skills=['guile',...['heart','blade','craft','wild'].filter(k=>c.baseRank(k)<c.rank('lore'))]
      for(const k of skills)c.xp(k,2)
      return 'The other name has worked while you were absent. Two experience each · '+skills.join(', ')+'.'
    }
  },
  mercy:{
    pair:['ward','tide'],name:'Ferryman’s breath',stats:{sail:4,rain:4,heart:1,vigor:10,fire:-2},
    change:'You take a deep breath. Several minutes pass before you think of taking another. A taste of iron stays on the tongue.',
    act:'Open the relief boat',effect:'Recover full health now. During the form, recover two health per passing hour.',
    perform(c){c.heal(c.maxHp);return 'The boat sits low in the water with the weight of all its blankets. You find a little room in the stern.'}
  },
  frame:{
    pair:['ward','assay'],name:'Armoured convalescent',stats:{guard:5,vigor:16,might:2,speed:-2},
    change:'Beneath the skin of your chest the ends of the ribs meet and lock. Your hand sinks to the bottom of a wash bowl like a dropped key.',
    act:'Set a full brace',effect:'Recover 16 health and gain 2 blade experience. Keep the protection until the form ends.',
    perform(c){c.heal(16);c.xp('blade',2);return 'A turn of the wrist is all it takes to set the brace against a blow. You do it until the movement is automatic.'}
  },
  vigil:{
    pair:['ward','star'],name:'Keeper of the night ward',stats:{focus:4,heart:2,spirit:3,warmth:2,guile:-1},
    change:'You can hear the breath of sleepers behind closed doors. You become aware of how many people in the city have gone to bed hungry.',
    act:'Hold the last watch',effect:'Set every current temporary inscription benefit to at least 18 more hours. Recover one amber if you have any benefits active.',
    blocked:c=>Object.keys(c.f.grace).length?'':'First call a timed inscription benefit.',
    perform(c){
      for(const k in c.f.grace)c.f.grace[k]=Math.max(c.f.grace[k],c.hour+18)
      c.give('stAmber');return 'Eighteen marks on the watch board remain to be called. You have never seen such a long night.'
    }
  },
  diver:{
    pair:['tide','assay'],name:'Man of air',stats:{dig:3,rain:4,sail:3,fire:3,speed:-1},
    change:'Air gathers under your clothing in a stiff warm cushion. The water glides off you in long sheets.',
    act:'Recover a drowned cargo',effect:'On the coast, in the Fen or under the mountains, recover two gems and one rope.',
    blocked:c=>['coast','quay','fen','mine','under','jade','rim','bone'].includes(c.at)?'':'Go to a harbour, the Fen, the Rib Roads or the Delve.',
    perform(c){c.give('gem',2);c.give('rope');return 'The wooden box breaks apart in your hands. Two stones have worked into the lay of the cord.'}
  },
  neap:{
    pair:['tide','star'],name:'Neap shadow',stats:{stealth:5,sail:2,guile:1,spirit:3,might:-1},
    change:'Your shadow ceases to follow you uphill. You see it moving instead with the level of the water in the ditches.',
    act:'Gather the night’s deposits',effect:'Once a day, each recorded tide or star site yields one school reagent. Three deposits or more yield an amber too.',
    blocked:c=>c.f.neapDay===c.day?'You gathered this tide already. Fresh deposits wash in at midnight.':'',
    perform(c){
      c.f.neapDay=c.day
      let n=0
      for(const k of this.pair)for(const [at] of courses[k].evidence)if(c.f.records[k+at]){c.give(courses[k].material);n++}
      if(n>=3)c.give('stAmber')
      return 'The falling tide brings '+n+' deposits within reach.'+(n>=3?' A bead of amber rolls out of the last one.':'')
    }
  },
  glass:{
    pair:['assay','star'],name:'Body of furnace glass',stats:{craft:2,spirit:4,focus:3,fire:4,guard:-2},
    change:'You stop for a moment at the sight of your hand. The vessels show pale red inside it. Even bone is translucent.',
    act:'Put light into the settings',effect:'Refill every amber setting at once, including those on unworn goods.',
    perform(c){for(const g of c.f.glyphs)if(g.term==='amber')g.reserve=3+(g.fit?1:0)+(g.deep?3:0)
      return 'Pinpoints of light run along the shallow cuts. Even the loose pieces in your pocket grow warm.'}
  }
}
export const publicSites=['inn','green','market','quay','coast','woods','fen','pass','mine','ruin','free','vine','high','sun','fell','under','court','sky','still','clock','rim','jade','steppe','frost','red','glass','spire','ink','bone','orchard','veil','brass']
const matrix=f=>Object.entries(forms).filter(([id,h])=>h.pair.every(k=>f.degrees[k]))
export const shapeName=f=>forms[f.shape.id].name
export function shapesView(c){
  const f=c.f
  if(f.page==='destination')return f.shape?.id==='meridian'?
    'Choose a known public destination within '+(f.shape.until-c.hour)+'h. Going back keeps your crossing.':
    'The road has unfolded. Assume Axial distance again to make a crossing.'
  if(f.page==='shape'){
    const h=forms[f.shapeStudy]
    return [h.name+' · '+h.pair.map(title).join(' and '),attrs(h.stats),h.change,h.act+' · '+h.effect,
      'Each change lasts '+duration(c)+' hours. One special action per change. Ending a form can lower your health to its usual maximum.'].join('\n\n')
  }
  return [
    f.shape?shapeName(f)+' · '+(f.shape.until-c.hour)+'h left\n'+attrs(forms[f.shape.id].stats):'No change in force.',
    'Two licences support one learned form. Make its mould once at the Engravers’ Court or with a travelling rule. Each later use consumes a reagent from both disciplines.',
    'A change lasts 12 hours, or 18 with the sidereal licence in an active chair. A learned form can be assumed anywhere. Only one at a time.'
  ].join('\n\n')
}
const duration=c=>[c.f.major,c.f.minor].includes('star')?18:12
export function shapeActions(c,add){
  const f=c.f
  const show=menu(add,'Forms')
  if(f.page==='destination'){
    if(f.shape?.id!=='meridian')return
    const options=publicSites.filter(at=>c.at!==at&&c.state.seen[at])
    options.forEach((dest,i)=>show('distance'+dest,'Step to '+c.place(dest).name,'One crossing.',()=>{
      f.shape.spent=true;f.page='';c.move(dest);c.log('You take a single step across the fold.')
    },'','Distances '+(1+Math.floor(i/6))))
    return
  }
  if(f.page==='shape'){
    const id=f.shapeStudy,h=forms[id]
    const cost=Object.fromEntries(h.pair.map(k=>[courses[k].material,1]))
    if(!f.moulds[id])add('mould','Make the permanent mould',{group:'Forms',hours:2,cost:{stSilver:1},
      disabled:!c.wears('stRule')&&c.at!=='stForge'?'Work at the Engravers’ Court or equip a travelling rule.':'',hint:'The mould remains after the form ends.'},()=>{
      f.moulds[id]=true;c.xp('lore',2);c.log('The foil comes free with a double impression in it.')
    })
    else if(!f.shape)add('assume','Assume '+h.name,{group:'Forms',hours:0,cost,hint:attrs(h.stats)+' for '+duration(c)+'h.'+(id==='neap'&&h.blocked(c)?' Fresh deposits arrive at midnight.':'')},()=>{
      f.shape={id,until:c.hour+duration(c),spent:false}
      f.page='forms';c.mark('changed','Assumed a body under two disciplines');c.log(h.change)
    })
    else if(f.shape.id!==id)show('showCurrent','Inspect your present form','End your current form before changing again.',()=>{
      f.shapeStudy=f.shape.id;c.log(shapeName(f)+'.')
    })
    show('allShapes','All forms','',()=>{f.page='forms';c.log('You put the mould down.')})
  }else{
    matrix(f).forEach(([id,h],i)=>show('form'+id,h.name+(f.moulds[id]?' · made':''),h.pair.map(title).join(' and ')+'. '+attrs(h.stats)+'.',()=>{
      f.shapeStudy=id;f.page='shape';c.log(h.name+'.')
    },'','Moulds '+(1+Math.floor(i/6))))
  }
  if(f.shape){
    const h=forms[f.shape.id]
    if(!f.shape.spent)add('gift',h.act,{group:'Present form',hours:0,cost:h.cost||{},hint:h.effect,
      disabled:h.public&&!publicSites.includes(c.at)?'Return to a public waypoint first.':h.blocked?.(c)||''},()=>{
      // Looking at the available destinations does not use a crossing.
      if(f.shape.id!=='meridian')f.shape.spent=true
      c.log(h.perform(c))
    })
    show('undoShape','Return to your own body','Ends the change now. No reagent refund.',()=>{
      f.shape=null;c.log('Your own outline takes a moment to return.')
    },'','Present form')
  }
}
export function physicalBenefits(c,apply){
  const shape=c.f.shape
  if(shape&&shape.until>c.hour)apply(forms[shape.id].stats)
}
export function living(c,from,to){
  const f=c.f
  if(!f.shape)return
  if(f.shape.id==='mercy'&&c.hp>0)c.heal(2*(Math.min(f.shape.until,to)-from))
  if(f.shape.until<=to){
    c.log('The term of '+shapeName(f)+' expires. You return to your own body.')
    if(f.page==='destination')f.page='forms'
    f.shape=null
  }
}
export function routes(c,add){
  const f=c.f
  if(f.refuge===c.at&&f.sheltered!==c.day)add('refuge','Sleep in the house of clay',{group:'Legacy',hours:1,hint:'Restore full health and take a loaf. Once a day.'},()=>{
    f.sheltered=c.day;c.heal(c.maxHp);c.give('bread');c.log('There is a list of repairs pinned to the sill of the refuge. The last hand has crossed them all out.')
  })
  if(f.tow?.length===2&&f.tow.includes(c.at)){
    const dest=f.tow.find(id=>id!==c.at)
    add('tow','Take the towpath to '+c.place(dest).name,{group:'Legacy'},()=>{
      c.move(dest);c.log('The line runs straight even in a high wind.')
    })
  }
}

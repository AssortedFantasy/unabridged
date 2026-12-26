import {order,cases,species,ring} from './cases.mjs'
import {play,summary,start} from './ring.mjs'
import {weather} from '../weather/climate.mjs'

// A fourth bite need never disrupt travel. A torn line can be repaired for
// free at the desk, or deliberately followed into the field with the book on.
export const spoor={
  dog:['woods','curseFang','Whelp’s fang','charm',{sight:2},'Below 10 health · +3 Blade, +2 Guard.',
    'There is a dog asleep among the bluebells with an old man’s hand sticking out of its mouth. The man is asleep too. You can see from the marks on his wrist that the Dog has been carrying him like a puppy for quite some time.',
    'The man rolls over in his blue shirt. The little dog that comes out of his sleeve is nothing like as big as a tooth of the animal you saw. He wakes enough to fish a crust out of his pocket for it.'],
  hare:['orchard','cursePad','Hare slippers','feet',{speed:2},'In the dark, from 18 to 6 · +3 Guile, +3 Stealth.',
    'The trees have gone bare overnight. A white hare sits up among the branches chewing the last leaf and shedding her whole coat in great white drifts. Far below her Flor is holding the net out as wide as she can.',
    'She falls out of her skin like a nut out of a shell. Flor catches her in her apron. The two of them go down the road changing places with every leap.'],
  eel:['coast','curseFin','Fin of a drowned man','back',{sail:3},'In wet weather · +3 Wild, +3 Spirit.',
    'A sea of smooth grey water and a single black eel. Under the eel there is a man swimming with his arms round the small of its back. A thin wake of tobacco smoke climbs out of the sea behind him.',
    'The swimmer wipes his face with the blanket you give him. You find the remains of a fine pipe in the stones with the end of an eel sticking out of it.'],
  goat:['mine','curseCoin','Goat penny','charm',{might:2},'Get up to 3 coin back on a payment. Once per day.',
    'There is a goat halfway up the shaft eating its way through a vein of silver. The miners have left their children’s shoes out. One has put out a little house with only the roof taken off.',
    'The goat drops out of the mine with a ringing sound. The owner of the house picks her up and puts her in it. She looks very content.'],
  bell:['sky','curseClapper','Silent clapper','tool',{focus:2},'Once per day, rest to keep +2 Lore and +2 Craft for 12 hours while worn.',
    'You hear the sound of a bell going down the stair the hard way. All along the steps people are coming out to watch with little wads of wool stuck in their ears.',
    'At the very bottom of the stair a little girl is spinning a hoop with a stick. She gives the bell one good whack and up it goes again, perfectly silent.'],
  rook:['ruin','curseQuill','The bird’s black thumb','hand',{stealth:2},'Echo a point in the first skill you practise. Once every four hours.',
    'The bird has taken over the thirteenth knight’s hand. In the narrow place between palm and cheek he is trying to teach the stone man to pick a lock.',
    'You hear a sharp click. At your feet, in a tiny drift of white stone dust, a single black feather. The knight has both his hands behind his back.']
}
export const quarry='curseRun'
export const trophies=Object.fromEntries(Object.values(spoor).map(([,id,name,slot,traits,effect])=>[id,{name,slot,traits,desc:effect,tags:'magic relic'}]))
export const trail=c=>{
  const f=c.f,k=f.broken
  if(!k)return ''
  const [at,id]=spoor[k]
  return 'Repair the line at the Red Lectern'+(c.has(id)?'.':', or wear the book and hunt the '+species[k].name+' at '+c.place(at).name+' for '+c.item(id).name+'.')
}
// The spill leads back through a turning copy of the original scene.
// The fugitive has one extra tooth, and the party walks the other way.
export function inverted(k){
  const s=cases[k],a=order.indexOf(k)+1
  const turn=p=>({...p,at:ring(p.at+a)})
  return {...s,rook:ring(s.rook+a),turns:s.turns+2,walk:s.walk?-s.walk:1,
    people:s.people.map(turn),wash:(s.wash||[]).map(i=>ring(i+a)),
    foes:s.foes.map((x,i)=>({...turn(x),hp:x.hp+(i===0?1:0)}))}
}
export function runScene(c){
  const f=c.f,k=f.broken
  if(!k)return 'There is nobody here. You hear the wind across the roof of the rookery.'
  if(!f.field)return spoor[k][6]+'\n\nThe rogue has grown one more tooth. Catch every curse to bind the fourth tooth into '+spoor[k][2]+'. The old fates hold.'
  const b=f.field
  return summary(b)+'\n\nEveryone walks '+(b.walk>0?'forward':'backward')+' after strikes. '+(b.wash.length?'No wards in '+b.wash.map(x=>'ABCDEF'[x]).join(' or ')+'.':'')
}
export function field(c,add){
  const f=c.f,k=f.broken
  if(c.at===quarry){
    if(k){
      const [,id,name,,,desc]=spoor[k]
      if(f.field)play(c,add,(c,b)=>{
        f.broken='';f.field=null;f.power=0;f.caught=true
        if(!c.has(id))c.give(id)
        c.mark('catch'+k,'Brought the '+species[k].name+' back alive')
        c.log(spoor[k][7]+'\n\n'+name+'. '+desc+' The book is whole again.')
        c.xp('wild',2)
        c.move(spoor[k][0])
      },'field')
      else add('track','Lay out the houses in pursuit',{hint:desc},()=>{
        f.field=start(c,k,inverted(k));f.wax=false
        c.log('The pieces move by themselves. A drop of hot wax falls off the edge of the board onto the back of your hand.')
      })
    }
    add('slip','Return to the road',{hours:0,hint:'Leave the fugitive here. Restart the pursuit next time.'},()=>{
      f.field=null;c.move(k?spoor[k][0]:'curseRookery');c.log('A little puff of smoke as the last candle goes out.')
    })
    return
  }
  if(!k||!c.wears('curseBook'))return
  const [at,id,name,,,desc]=spoor[k]
  if(c.at===at&&!c.has(id))add('follow','Follow the runaway '+species[k].name,{hint:name+'. '+desc},()=>{
    c.move(quarry);c.log(spoor[k][6])
  })
}
export function coat(c){
  const t={}
  if(c.wears('curseFang')&&c.hp<10){t.blade=3;t.guard=2}
  if(c.wears('cursePad')&&(c.time>=18||c.time<6)){t.guile=3;t.stealth=3}
  if(c.wears('curseFin')&&weather(c).wet){t.wild=3;t.spirit=3}
  if(c.wears('curseClapper')&&c.f.sleep>c.hour){t.lore=2;t.craft=2}
  return t
}
export function echo(c,a,p){
  const f=c.f
  if(c.wears('curseCoin')&&f.change!==c.day&&c.count('coin')<(p.bag.coin||0)){
    const n=Math.min(3,p.bag.coin-c.count('coin'))
    f.change=c.day;c.give('coin',n);c.log('A little clink in the bottom of your purse. The Goat returned '+n+' coin.')
  }
  if(a.id==='rest'&&c.wears('curseClapper')&&f.night!==c.day){
    f.night=c.day;f.sleep=c.hour+12;c.log('The Bell rings in your sleep. Wear its clapper for +2 Lore and Craft for the next 12 hours.')
  }
  if(c.wears('curseQuill')&&f.lesson<=c.hour){
    const skill=Object.keys(p.xp).find(id=>c.state.xp[id]>p.xp[id])
    if(skill){
      f.lesson=c.hour+4;c.xp(skill);c.log('The Rook imitates you beautifully. +1 '+skill+'.')
    }
  }
}


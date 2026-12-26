// Lessons come from the actual play history after hatching. Never copy a
// module's effects into the chick. Store the remembered verb and a behaviour.
import {name,home,here} from './country.mjs'
export const notes={
 heart:['bell','The tongue','When you speak, a tiny second voice comes in a beat late.','Give a second watch signal on odd flights. In the air, call an ally across one road.'],
 lore:['glass','The eye','Water beads on the nictitating membrane. With every blink you see a smaller version of yourself.','See the next changing wind in the air and find a warm current at every new town.'],
 blade:['spur','The spur','You hear a nail being filed. All the knives on your belt are shrinking.','Cut nets at no cost and face the kestrel. Half the usual risk from a white nest.'],
 wild:['wing','The wing','The chick practises losing height. For days it has no interest in going up.','More endurance and no trouble from snow on a flight.'],
 guile:['thief','The beak','The first thing it steals is a whole shadow. It hides it under your pillow.','Empty ice nests twice and slip under the kestrel.'],
 craft:['quill','The quill','Each evening the nest has another storey. On the sixth there is room for a paying guest.','Build a permanent perch twice as cheaply. Carry an extra load.'],
 rest:['coal','The heart','A rosy light comes through the shell of your ear. You sleep like a man in a warm bath.','Start each flight with three extra heat. A warm nest makes one more heat.'],
 road:['storm','The tail','Each road you travel leaves a fine line on a tail feather. Soon there is no room except between the lines.','Every road with a tailwind costs no endurance.'],
 hurt:['ash','The scar','The little red head tucks under your chin. It will never forget the sound you made.','Recover once if knocked out of the air.']
}
const skills=['heart','lore','wild','craft','blade','guile']
const noun=k=>notes[k][1].toLowerCase()
export function observe(c,a,old){
 const f=c.f,b=f.bird
 if(!f.on||!b||b.adult||f.run||b.pending||!a.hours||a.module==='summer')return
 const at=c.at
 if(b.memories.some(m=>m.at===at))return
 const s=c.state
 const delta=k=>s.xp[k]-old.xp[k]
 const skill=skills.filter(k=>delta(k)>0).sort((a,b)=>delta(b)-delta(a))[0]
 const signs=[...new Set([
   c.injury(old)&&'hurt',skill,old.at!==at&&'road',a.id==='rest'&&'rest',
   Object.keys(a.cost).some(k=>k!=='coin')&&'craft',(s.bag.coin||0)>(old.bag.coin||0)&&'guile',
   (old.hp<s.hp||Object.keys(s.marks).length>Object.keys(old.marks).length)&&'heart'
 ].filter(Boolean))].slice(0,3)
 if(!signs.length)return
 b.pending={at,label:a.label.slice(0,72),signs}
 c.log(b.name+' looks from you to the place where it happened. You have time to decide what the bird should remember.')
}
export function owns(b,talent){return b?.talents?.includes(talent)}
export function memory(c,b){
 const rows=b.memories.map(m=>name(c,m.at)+' · '+m.label+' · '+noun(m.k))
 return rows.join('\n')
}
export function chickScene(c){
 const b=c.f.bird
 if(!b||b.adult)return ''
 if(b.pending)return b.name+' · '+b.pending.label+' at '+name(c,b.pending.at)+'. Choose a memory or let the bird forget.'
 if(c.at===home||c.f.menu==='teach')return b.name+' · '+b.memories.length+'/3 lessons. Let it see you earn skill or coin, spend material, sleep, take a hurt or follow a road in a place it has yet to learn.\n'+memory(c,b)
}
export function nest(c,add){
 const f=c.f,b=f.bird,group='The warming drawer'
 if(!f.on||f.run)return
 if(f.egg&&!b&&c.at===home){
   add('hatch','Put your ear to the egg',{group,hours:1,input:{label:'What do you call the chick?',initial:'Sunday',limit:24},hint:'Hatch a bird that learns from what you do in the world.'},s=>{
     f.bird={...f.egg,name:s||'Sunday',memories:[],pending:null,talents:[],adult:false,perches:{fell:1},sagas:{},stars:0}
     delete f.egg
     c.log('The first sound '+f.bird.name+' ever hears is the one made by blood passing through your ear. When it comes out you mistake it for a handful of hot grass. There is a thumbprint on its head. It is yours.')
     c.mark('chick','An earful of blood')
   })
   return
 }
 if(!b)return
 const title=b.name+' · '+b.memories.length+'/3'
 if(!b.adult){
   const p=b.pending
   if(p){
     for(const k of p.signs){
       const [apt,word,story,hint]=notes[k]
       const second=b.talents.includes(apt)
       add('see'+k,'Remember '+word.toLowerCase(),{group:title,hours:0,hint:second?'Deepen the bond. One extra endurance in flight.':hint},()=>{
         b.memories.push({k,at:p.at,label:p.label});b.pending=null
         if(!second)b.talents.push(apt)
         c.log(story)
         if(b.memories.length===3){
           b.adult=true;f.menu=''
           c.log('You wake in the night under a weight of feathers. '+b.name+' has outgrown you. There are saddle scars on its back.\n\nBring the bird home to the summer watch house. Bee knows that saddle.')
           c.mark('adult','The second rider')
         }
       })
     }
     add('forget','Let the moment pass',{group:title,hours:0},()=>{b.pending=null;c.log('The head goes back under the wing.')})
   }else if(c.at===home||f.menu==='teach'){
     add('roost','Put the bird to bed',{group:title,hours:1,hint:'Teach the heart here if this is a new place.'},()=>{
       if(!b.memories.some(x=>x.at===c.at))b.pending={at:c.at,label:'Sleep on a shoulder',signs:['rest']}
       c.log('Small feet make clear tracks up the shoulders of your coat.')
     })
     if(c.at!==home)add('closeTeach','Fold the notebook',{group:title,hours:0},()=>{f.menu=''})
   }
 }else if(c.at===home&&!f.flight){
   add('remember','Read the feathers of '+b.name,{group,hours:0},()=>{
     c.log(memory(c,b)+'\n\n'+b.talents.map(t=>Object.values(notes).find(n=>n[0]===t)[3]).join(' '))
   })
 }
}

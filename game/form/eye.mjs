// Only ordinary renewable goods can be copied. Never echo an artefact,
// currency, manual gift, harvested alchemical product or other module flag.
import {towns,waters,action,changed,travel,price,route,cash,bounded,diet,moment} from './body.mjs'
import {lore,tact} from '../brew/matter.mjs'
import {has} from './vat.mjs'

const faces=[
  ['green','heart','Willet, baker’s widow','Take the turn at the oven',
    'She is having trouble untying the back of her apron. “It takes two hands now. It used to take one.” The other hand is in a sling. She will lend you her face if you take her turn at the oven.','bake',
    'You have had the same dream every night since she lent you the face. It is a field all white with daisies and in the field a man is looking for a ring. You give her the dream back with the bread. She picks a little white petal out of the crust.','bread'],
  ['mine','craft','Grim, pit boy','Sort the spoil',
    'The blue water reflects the face of a thin boy eating a carrot. He is pleased with the idea. He would like his mother to think he was working, just this once, while he goes down the road after the acrobats.','ore',
    'He comes back on his hands. It takes a little getting used to, seeing your face upside down. The ringmaster said come back when you’ve grown another inch. Will you write that down for his mother?','ore'],
  ['quay','wild','Mother Sunday, netter','Fish off the ferry steps',
    'The old woman, washing her feet at the water stair, sits in a blue cloud of little fish. “I haven’t got the heart today,” she says. “If you’re doing nothing.” Her face goes peacefully to you with its eyes closed.','fish',
    'The catch slides off the stringer. There is one with a little light in its throat. Mother Sunday takes it up with two hands and pushes it out into the deepest channel. She turns round and says, to nobody in particular, “That’s all the boys out now.”','fish'],
  ['market','guile','Gannet, runner','Sell to Nan',
    '“What I need is a little income I can say how I got it,” says a man bending over a tray of brass plates. “A little honest history in the book. No harm in that.” In the dish his face jumps from him to you.','sell:',
    '“Here, I’ve done you a good turn myself.” His long red finger points to your name in the parish book. Under occupation, in a crabbed hand, it says Friend. You have never seen that in the book before.','cloth'],
  ['ruin','blade','The last footman','Gain Blade experience anywhere',
    'His face appears on the inside of a helmet. “You may have it,” he says. “I never cared for what they did to the nose.” Take him out for one last skirmish.','blade',
    'You hang up the helmet and turn to go. “Your form was bad,” says the voice, “and I liked the way you held on after you’d had enough.” You cannot quite think how to thank him.','iron'],
  ['still','lore','Mistress Brill, teacher','Gain Lore experience anywhere',
    'She had promised herself something difficult to do when she died, for fear of being bored. She has taken to standing in a row of windows on the river bank, marking the great river’s spelling as it goes past.','lore',
    '“We think it’s knowing things that makes us happy. Really it’s having a little bit left to learn in the morning.” She corrects the curl of your ear with a red pencil and gives it back.','ink']
]
const copies=['bread','herb','fish','cloth','oil','ore','wood','salt','rope','ink','iron']
const polish='silver metal dye pigment cloth silk oil gem glass crystal magic ink'
const witness=k=>towns.includes(k)||waters.includes(k)
const present=(c,b)=>b.silver>0&&b.face!==null
const persona=b=>faces[b.face]
const reward=b=>2+Number(b.kept.includes(b.face))
const copied=(c,p)=>copies.map(k=>[k,c.count(k)-(p.bag[k]||0)]).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1])[0]

export default {
  title:'The borrowed reflection',short:'Reflection',
  offer:'Wear a borrowed face for +2 or +3 in its skill. Inhabited places and water keep your silver bright. Solitude wears it off. At zero silver suffer −2 Heart and Blade. Learn to repeat other people’s work. Fade to pass through the world unseen.',
  birth:'First you see her hands coming at you from the wrong side. Then you are looking out through the bottom of a bowl at a wet, green ceiling. Marta takes the bowl in her arms. “If you get frightened, go straight for the eyes. Someone will see you. That’s the important thing.”',
  init:()=>({silver:6,face:null,known:[],kept:[],work:{},impression:null,last:0}),
  stats(c,b){
    const t={guile:1,sight:2,stealth:b.silver?0:4,blade:b.silver?0:-2,heart:b.silver?0:-2}
    if(b.face!==null&&b.silver){
      const s=persona(b)[1]
      t[s]=(t[s]||0)+reward(b)
    }
    return t
  },
  view(c,b){
    const f=b.face===null?'No borrowed face.':persona(b)[2]+' · '+(b.silver?'+'+reward(b)+' '+persona(b)[1]:'faded')+'. '+(b.kept.includes(b.face)?'Promise kept.':b.work[b.face]?'Return to '+c.place(persona(b)[0]).name+'.':persona(b)[3]+'.')
    return 'Silver '+b.silver+'/8 · '+f+' '+(b.impression?'Last impression · '+b.impression[1]+' '+c.item(b.impression[0]).name+'.':'Timed work leaves an impression of its largest common yield.')+
      '\n\nSpend silver whenever you learn the face’s skill or do a timed job alone. Water and towns restore it on arrival. Rest alone loses 3. At zero cross linked roads instantly. Find faces · '+(faces.filter((x,i)=>!b.known.includes(i)).map(([k])=>c.place(k).name).join(', ')||'complete')+'.'
  },
  change(c,b){
    if(!b.silver)return a=>{if(travel(a))price(a,'In the glass',-1)}
  },
  after(c,b,a,p){
    const was=b.silver,s=changed(c,p),there=witness(c.at)
    if(travel(a))b.silver=bounded(b.silver+(there?3:-1),8)
    if(a.id==='rest')b.silver=bounded(b.silver+(there?4:-3),8)
    if(action(a)&&!there)b.silver=bounded(b.silver-1,8)
    if(was&&b.face!==null&&!a.id.startsWith('form:')){
      const [,skill,,,,test]=persona(b)
      if(s.includes(skill))b.silver=Math.max(0,b.silver-1)
      if((test==='blade'||test==='lore'?s.includes(test):test==='sell:'?a.id.startsWith('sell:'):a.id===test)&&!b.work[b.face]){
        b.work[b.face]=true
        c.log('A small change in the set of your jaw. '+persona(b)[2]+' has felt you keep your word. Return to '+c.place(persona(b)[0]).name+'.')
      }
    }
    if(action(a)&&was){
      const x=copied(c,p)
      if(x)b.impression=[x[0],Math.min(x[1],1+Math.floor(lore(c)/3)),p.at]
    }
    if(!b.silver&&was)c.log('In the polished metal a small patch of hillside appears where your face should be. Faded · roads cost no time, Heart and Blade −2. Find water or a crowd.')
  },
  act(c,b,add){
    if(diet(c,add,'buff','Polish yourself',polish,'Bring out the silver with a cloth, oil, metal, dye, magic or glass.',
      k=>has(c,k,'silver glass crystal magic')?'Full silver.':'Recover 4 silver.',k=>{
        b.silver=has(c,k,'silver glass crystal magic')?8:bounded(b.silver+4,8)
        c.log('First the pink comes back to the places where the light usually falls. After that the eyes. Silver '+b.silver+'.')
      }))return
    if(witness(c.at))add('watch','Sit where you can be seen',{group:'Body',hint:'Refill silver near people or water.'},()=>{
      b.silver=8;c.log('Two children stand on tiptoe to see what colour your eyes are. It comes back to you just in time to answer them.')
    })
    if(b.silver)add('fade','Rub out the silver',{group:'Body',hours:0,hint:'Fade. Lose your borrowed rank for now. Fast roads, Stealth +4, Heart and Blade −2.'},()=>{
      b.silver=0;c.log('The other side of the room looks through you. Your last thought before you lose the heat of their eyes is that somebody ought to shut the window.')
    })
    const x=b.impression
    if(x)add('print','Lift the last impression',{group:'Body',hours:0,hint:'Spend 3 silver to make '+x[1]+' '+c.item(x[0]).name+' from work in '+c.place(x[2]).name+'. Lore, Sight and Assay raise the limit.',disabled:b.silver>=3?'':'Needs 3 silver.'},()=>{
      b.impression=null;b.silver-=3
      c.log('You lift one edge of the skin on your wrist and draw it back along the arm. A second copy, reversed. '+cash(c,{[x[0]]:x[1]})+'.')
    })
    for(const [i,[at,skill,name,task,line,,finish,id]]of faces.entries()){
      if(c.at===at&&!b.known.includes(i))add('borrow'+i,'Borrow from '+name,{group:'Faces',hint:task+'. Gain 2 '+skill+' while bright. You can change freely among borrowed faces.'},()=>{
        b.known.push(i);b.face=i;b.silver=8
        c.log(line+' '+task+'. Come back here wearing this face after you have done it.')
      })
      if(b.known.includes(i)&&b.face!==i)add('face'+i,'Wear '+name,{group:'Faces',hours:0,hint:'+'+(b.kept.includes(i)?3:2)+' '+skill+'. '+(b.kept.includes(i)?'Promise kept.':b.work[i]?'Go back to '+c.place(at).name+'.':task+'.')},()=>{
        b.face=i;c.log('The bones are right but the weight is wrong. You smile a few times until it settles. '+name+'.')
      })
      if(b.face===i&&at===c.at&&b.work[i]&&!b.kept.includes(i))add('settle','Keep faith with '+name,{group:'Faces',hint:'Permanently improve this face to +3. Receive gifts with Heart and Speech.'},()=>{
        b.kept.push(i);b.silver=8
        c.log(finish+' '+cash(c,{[id]:2+Math.floor(tact(c)/2),coin:6})+'.')
        c.xp('heart',2)
        if(b.kept.length===6)moment(c,'likeness','Kept six borrowed promises',
          'In the bottom of a metal cup you see the six of them sitting on a wall with their backs to you. You call, once. Each of them raises the right hand in the same small gesture, the one that people say at once is you.')
      })
    }
  }
}

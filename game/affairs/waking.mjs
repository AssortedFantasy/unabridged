import {holder,person,sweet} from './people.mjs'
import {ambitions} from './trial.mjs'
export const gifts={
 affairsGlass:{name:'Old captain’s glass',slot:'tool',traits:{sight:2,sail:2},tags:'glass tool',desc:'Salt has worked into the seams of a telescope you have yet to buy.'},
 affairsReed:{name:'Reed from the last act',slot:'charm',traits:{voice:1,heart:1},tags:'reed',desc:'At sunrise it sounds just outside the range of hearing.'},
 affairsShears:{name:'Bandage shears',slot:'tool',traits:{focus:2,craft:1},tags:'metal tool',desc:'Thumb marks, exactly the size of yours.'},
 affairsSpoon:{name:'Caz’s long spoon',slot:'offhand',traits:{wild:1,fire:2},tags:'wood tool',desc:'A kitchen implement with a history of disobedience.'},
 affairsThumb:{name:'A marble thumb',slot:'charm',traits:{craft:1,focus:1},tags:'marble stone',desc:'The print is fine enough for a blind person to read.'},
 affairsRing:{name:'Ring from Milk’s leg',slot:'charm',traits:{guile:1,speed:2},tags:'metal',desc:'A dent at the join identifies the true champion.'}
}
export function wake(c){
 const p=person(c),r=holder(c),t=r.trial
 const [goal,won,lost,id]=ambitions[t.goal]
 r.awake=true;r.back=c.hour
 if(t.mine>=7){c.give(id);c.mark(t.goal,'Remembered '+goal+' at Cuplight')}
 if(t.theirs>=7){c.give(p.gift);c.mark('dream'+c.f.focus,'Helped '+p.name+' build '+p.dream)}
 c.log((t.mine>=7?won:lost)+'\n\n'+(t.theirs>=7?p.success:p.loss)+'\n\nYou push the door. '+p.name+' is absurdly young. So are your hands. Dot, on the landing, is an old woman. “Can I get past?” she asks. She’s trying to carry a very heavy bucket.')
 c.mark('years'+c.f.focus,'Lived thirty-one years with '+p.name+' in the Last Room')
 c.xp('heart',3)
}
const close=r=>r.trial.warm>=3&&!r.trial.away
export function wakingScene(c){
 const p=person(c),r=holder(c),t=r.trial
 if(!r.end)return (t.away?p.separate:t.warm<3?'“I want to be on my own a little while.”':p.motto)+'\n\nYou remember '+t.pairings+' shared evenings on the six Saturdays. Choose what to do with the life you have here. '+(sweet(r)&&!close(r)?'After that trial '+p.name+' wants friendship.':'')
 return r.end+' · '+(r.built?'You’ve opened '+p.dream+'.':t.theirs>=7?'You remember '+p.dream+'.':'There is work left to do on '+p.dream+'.')+' '+(r.line?'You once said “'+r.line+'”':'')
}
export function wakingActions(c,add){
 const p=person(c),r=holder(c),k=c.f.focus,t=r.trial
 if(!r.end){
   function settle(id,title,rel,text,hint){
     add(id,title,{hint,input:{label:'Something to remember you by',initial:p.motto.slice(1,-1),limit:65}},line=>{
       r.end=rel;r.line=line||'';r.settled=c.hour
       if(id==='stay'||id==='leave')r.kind='friend'
       c.log(text+(r.line?' You write on the back of the photograph. “'+r.line+'”':''))
       c.mark(id+k,title+' at Cuplight')
     })
   }
   if(sweet(r)&&close(r)){
     settle('marry','Marry '+p.name,'married',({c:'You have it done in the register room of the baths. The witnesses come out of the steam at the last possible moment.',l:'Both of you carve the date. Liv points out that you’ve put the year thirty-one years too late. She’s done it too.',p:'There is a notice of the wedding in the Pink under the heading FIXTURES. A book is opened on which of you will arrive first.'})[k],'Share a permanent address. Your agreements about other lovers stand.')
     settle('different','Keep two addresses with '+p.name,'lovers apart','A small bottle of scent, a clean shirt, a book with half its pages turned down. One by one the things you need begin to cross the road by themselves.','Stay lovers with two homes.')
   }
   settle('stay','Share the house as friends with '+p.name,'housemates',p.friend+' You choose rooms on the same landing.','Choose a life together as friends. Ends any romance here with '+p.name+'.')
   settle('leave','Say goodbye to '+p.name,'old friends','You leave each other the freedom to pass in the street without having to say hello. For some reason after that you always do.','Live separately as old friends. Ends any romance here with '+p.name+'.')
   return
 }
 if(!r.photo)add('photo','Develop the photograph',{cost:{salt:1},hint:'See what survived the years.'},()=>{
    r.photo=true
    c.log('Two faces climb up out of the bath. '+p.old+' Behind the two of you a woman in an apron is waving both arms. There’s nobody else in the picture to wave to.')
    c.xp('lore',2)
 })
 if(r.end!=='old friends'&&c.hour>= (r.next||0))add('morning','Spend a morning with '+p.name,{hours:3,hint:'Rest together for 8 health. '+(t.theirs>=7||r.built?'Bring away '+({c:'two loaves',l:'two ore',p:'two ink'})[k]+'. ':'')+'Once every 24 hours.'},()=>{
   r.next=c.hour+24
   c.heal(8)
   if(t.theirs>=7||r.built)c.give(({c:'bread',l:'ore',p:'ink'})[k],2)
   c.log(({c:'You both get up early to cut and butter the first loaves. Once Caz is certain the place can manage without him he puts his head down on your shoulder and falls asleep.',l:'She is awake before you. You find her arranging the figures in the yard so they look like people waiting in line for a hot drink.',p:'Pip wants to know if you feel like going to the races. You end up at the baths. “Well, one of us could swim against the clock.”'})[k])
 })
}

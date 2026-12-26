// Six Saturdays. Milestone suffix c = Caz, l = Liv, p = Pip.
// first*, love*, years*, dream* and marry*/different*/stay*/leave* survive a parting.
// Shared props and waking results in affairs/waking. The Last Room uses no global time skip.
import {fresh,keys,holder,met,stars,label,nameOf} from './affairs/people.mjs'
import {opening,openingActions} from './affairs/first.mjs'
import {courtScene,courtActions,destination,outing} from './affairs/court.mjs'
import {start,trialScene,trialActions} from './affairs/trial.mjs'
import {gifts,wake,wakingScene,wakingActions} from './affairs/waking.mjs'
import {tests} from './affairs/tests.mjs'

const place='affairsStair'
export default {
 id:'affairs',title:'Six Saturdays',
 guide:{at:'free',text:'Call at Cuplight to fall in love, make a close friend or find out what thirty-one years together might do to you.'},
 places:{affairsStair:{name:'Cuplight',links:['free'],desc:'A cheap boarding house on the seventh stair of Lorn. A chipped blue cup over the door serves as a lampshade. Every room has a window. The Last Room has six.'}},
 items:gifts,tests,
 init:()=>({focus:'',people:Object.fromEntries(keys.map(k=>[k,fresh()])),trip:''}),
 scene(c){
   if(c.at!==place)return
   if(!c.f.focus)return 'On this landing people put their names up if they’re looking for company. People who take the Last Room together come out with the memory of a whole life. Sometimes they still talk to each other.'
   const r=holder(c)
   return !met(r)?opening(c):r.awake?wakingScene(c):r.trial?trialScene(c):courtScene(c)
 },
 actions(c,add){
   if(c.at!==place){outing(c,add);return}
   const f=c.f
   if(!f.focus){
     for(const k of keys){
       const r=f.people[k]
       add('visit'+k,label(k),{hours:0,hint:stars(r)||(k==='c'?'A dinner service in a bathroom.':k==='l'?'An offer to sit for a sculpture.':'Two birds with the same name.')},()=>{
         f.focus=k;c.log('You knock at '+nameOf(k)+'’s door.')
       })
     }
     return
   }
   const r=holder(c)
   if(!met(r))openingActions(c,add)
   else if(r.awake)wakingActions(c,add)
   else if(r.trial)trialActions(c,add,wake)
   else courtActions(c,add,start)
   add('stairs','Back to the landing',{group:'Cuplight',hours:0,hint:'Keep your place in this story.'},()=>{
     f.focus='';c.log('The stairs creak under your feet.')
   })
 },
 journal(c){
   const f=c.f,parts=keys.filter(k=>f.people[k].step).map(k=>{
     const r=f.people[k]
     return nameOf(k)+' · '+(r.trial&&!r.awake?'Saturday '+Math.min(6,r.trial.sat+1)+'/6':stars(r))
   })
   if(parts.length)return 'Cuplight, Lorn. '+parts.join('. ')+'.'+(f.trip?' Meet '+nameOf(f.trip)+' at '+destination(f.trip)+'.':'')
 }
}

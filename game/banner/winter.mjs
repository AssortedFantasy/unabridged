// An optional campaign with other field commanders. Their flags stay on
// enemy towns only. A banner has exactly one owner, surrender vacates it.
export const leaders=[
 {name:'Uhna',title:'the Quarry Mother',rule:'Rockfall hits each of your bunched ranks for 2 after movement.',
  condition:'win with every rank still standing',
  need:'brought at least two supporting armies or learnt Craft 3',
  plea:'“The mountain was my mother before they made me a soldier.” Uhna rubs the sharp edge of a broken whetstone. “It looks a little different from this close.”',
  story:'Uhna takes each little dragon out of the stove in turn. By dusk her calloused hands have picked all the grit from between their scales. The heat of their breath doubles.',
  power:'Stoking during the fall fills the stove.'},
 {name:'Iss',title:'the Last Drummer',rule:'The drum reaches your last rank first. The trumpet still reaches all three.',
  condition:'win without sounding a trumpet',
  need:'spared a town or learnt Heart 3',
  plea:'Iss holds out one trembling hand. “I was never much good with a stick. Put a drum between my knees, though, and my muscles can remember a thing no living man has heard.”',
  story:'Edra puts an answering note into an old cracked drum. Iss drops both sticks. The note is the name of his home as it was spoken before the war.',
  power:'One extra trumpet in future battles.'},
 {name:'Mother Flight',title:'of the iron nest',rule:'Her gold net stops Vault. March and flight work normally.',
  condition:'take the gate or win by beat 5',
  need:'held a sky town or learnt Wild 3',
  plea:'The woman at the end of the golden wire has wound it tightly round her hands. There is a splinter of eggshell under one nail. “Find me some dry ground to nest on.”',
  story:'The gold net covers an acre. You take it down with the help of three thousand knives. Mother Flight ties a single strand round your wrist to summon her.',
  power:'Catch a falling city in the net once. Stop it in the air for one turn.'}
]
export const start=()=>[1,3,4]
export const won=(f,k)=>f.commanders[k]===-1
export const disarmed=f=>f.commanders.filter(k=>k<0).length
export const officer=(f,i)=>f.commanders.indexOf(i)
export function brief(f,towns){
 const live=f.commanders.map((at,k)=>at<0?'':leaders[k].name+' at '+towns[at]).filter(Boolean)
 return live.length?'Winter command · '+live.join(', ')+'. '+(disarmed(f)>=2?'Two officers serve you.':disarmed(f)===1?'Win one more officer.':'Win two officers.'):'All three officers serve you.'
}
export function recruit(c,k){
 const f=c.f,o=leaders[k]
 f.commanders[k]=-1
 c.mark('captain'+k,'Brought '+o.name+' to Edra’s fire')
 c.xp(['craft','heart','wild'][k],2)
 c.log(o.story+' '+o.power)
 if(disarmed(f)===3){
   c.mark('staff','Made terms with all three winter officers')
   c.give('bannerCaps')
   c.log('Edra turns the three pins of office into a single brooch. The two heads of the clasp hide a third.')
 }
}
export function captured(c,b,paths,towns){
 const f=c.f,k=officer(f,b.to)
 if(k<0)return
 const retreat=paths(f,b.to).find(j=>!f.own[j]&&j!==6&&officer(f,j)===-1)
 if(retreat===undefined||[b.troops.slice(0,3).every(u=>u.hp),!b.blasts,b.result==='gate'||b.t<=5][k])recruit(c,k)
 else{
   f.commanders[k]=retreat
   c.log(leaders[k].name+' retires to '+towns[retreat]+'. Defeat the officer there with no unoccupied enemy neighbour besides Crown, or '+leaders[k].condition+'.')
 }
}
export function winterActions(c,add,paths,towns){
 const f=c.f
 if(!f.commanders.length)return
 add('winter','Read the winter orders',{hours:0,group:'Command',hint:'Officer terms and field effects.'},()=>{
   c.log(leaders.map((a,k)=>won(f,k)?a.name+' · '+a.power:a.name+', '+a.title+' · '+towns[f.commanders[k]]+'. '+a.rule+' To win allegiance, '+a.condition+' or close all retreats. A retreat needs an enemy neighbour other than Crown with no other officer.').join('\n\n')+'\n\nAn army next door can offer peace instead. Hold the line for a watch and the officer will also hand over the town. One council order to start talks. Stay until dusk.')
 })
 if(f.order||f.hosts[f.sel].used)return
 for(const [k,i] of f.commanders.entries()){
   if(i<0||!paths(f,i).includes(f.hosts[f.sel].pos))continue
   const o=leaders[k]
   const ok=[f.hosts.filter(h=>paths(f,i).includes(h.pos)).length===3||c.rank('craft')>=3,
     f.spared.length||c.rank('heart')>=3,f.own.slice(4).some(Boolean)||c.rank('wild')>=3][k]
   add('terms'+k,'Offer peace to '+o.name,{group:'Winter · one council order',hours:0,
     disabled:!ok?'You must have '+o.need+'.':f.heat<2?'Need two heat.':'',
     hint:'Pay 2 heat. Spend '+f.hosts[f.sel].name+' here and receive '+towns[i]+' at dusk. '+o.power},()=>{
       f.order=true;f.heat-=2
       f.hosts[f.sel].used=true
       f.promise=k
       c.log(o.plea+' Your army keeps the night fire lit. At dusk or the signing of peace the town will change sides. The officer’s raid is cancelled.')
     })
 }
}

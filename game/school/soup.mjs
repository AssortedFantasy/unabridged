import {year,report,slip} from './common.mjs'

// Raw ingredients matter less than sequence. A hot pot drives off sleep,
// melts the marrow-bone and, sometimes, ruins your day.
const papers=[
  {name:'The bandit’s luncheon',max:5,s:5,d:3,t:2,stock:'bone apple poppy fire cream fire',
    start:'A boy in a fox mask has taken your aunt hostage. A little broth for the boy, please. Your aunt would like to be home before the rain.',
    end:'The fox conks out halfway through the word “consequences”. Auntie gets her hat and comes through the window, beaming.'},
  {name:'The bell tower',max:6,s:7,d:4,t:1,stock:'bone bone chive poppy poppy fire ice',
    start:'Eight bailiffs have barred the tower door and refuse to come down until someone pays them. Someone is passing bowls up on a string.',
    end:'High above you a gloved hand slowly lets go of a spoon. Dame Rosin catches it between two fingers. It still has the school crest on it.'},
  {name:'A king’s ransom',max:7,s:8,d:5,t:3,stock:'bone bone chive apple poppy poppy fire cream',
    start:'The king of Hearts is captive in his own strongroom. Both sides have agreed to a soup. Secretly, both would like a good long sleep.',
    end:'Hostage and captor fall asleep with their brows touching. From a distance the whole affair could easily be mistaken for a wedding.'}
]
const pantry={
  fire:['Stoke', 'Heat +2. Each time you stoke, lose 1 sleep.',p=>{p.t+=2;p.d--}],
  bone:['Marrow-bone','Add 3 savour at heat 3 or higher, otherwise 1. Lose 1 heat.',p=>{p.s+=p.t>=3?3:1;p.t--}],
  poppy:['Sandman’s pear','Add 3 sleep at heat 2 or lower, otherwise 1. Heat +1.',p=>{p.d+=p.t<=2?3:1;p.t++}],
  cream:['Goat cream','Add 1 savour and 1 sleep. Lose 2 heat.',p=>{p.s++;p.d++;p.t-=2}],
  apple:['Crab apple','Add 2 savour. Trade 1 sleep for 1 extra savour if possible.',p=>{p.s+=2;if(p.d){p.d--;p.s++}}],
  ice:['Cellar ice','Halve heat, rounding down. Add 2 sleep if starting at heat 4 or higher.',p=>{if(p.t>=4)p.d+=2;p.t=Math.floor(p.t/2)}],
  chive:['Skull chive','Double savour up to a maximum gain of 4. Heat +1.',p=>{p.s+=Math.min(p.s,4);p.t++}]
}
const state=actions=>actions.reduce((p,k)=>{
  pantry[k][2](p);p.d=Math.max(0,p.d);p.t=Math.max(0,p.t)
  return p
},{s:0,d:0,t:2})
const display=p=>'savour '+p.s+' / sleep '+p.d+' / heat '+p.t
const grade=(p,b)=>Math.abs(p.s-b.s)>1||Math.abs(p.d-b.d)>1?0:1+Number(p.t===b.t)+Number(p.s===b.s&&p.d===b.d)
export const soup={
  notes:'Plan a soup from a fixed pantry. The order changes the flavour. Preview the next step or rewind before you serve.',
  start(c){
    const b=papers[year(c.f)-1]
    c.log('Dame Rosin thrusts a spoon into your mouth. “You can taste? Good. I have been worried sick about this batch of students.”\n\n'+b.start)
    return {kind:'soup',recipe:[]}
  },
  scene(f,g){
    const b=papers[year(f)-1]
    return b.name+' • '+g.recipe.length+'/'+b.max+' steps\nAim for '+display(b)+'\nYour pot • '+display(state(g.recipe))+'\n\nGet savour and sleep each within one to pass. Match both exactly for a bonus. Serve at the right heat for another. No value drops below zero.\n\n'+(g.recipe.map(k=>pantry[k][0]).join(' → ')||'Cold spring water in a hot pan.')
  },
  actions(c,add,g) {
    const b=papers[year(c.f)-1],left=b.stock.split(' ')
    for(const k of g.recipe)left.splice(left.indexOf(k),1)
    if(g.recipe.length<b.max)for(const k of new Set(left)){
      const [name,rule]=pantry[k]
      add('pot'+k,name+' ×'+left.filter(s=>k===s).length,{hours:0,group:'Pantry',hint:rule+' Next • '+display(state([...g.recipe,k]))},()=>{
        g.recipe.push(k); c.log(name+'. '+display(state(g.recipe))+'.')
      })
    }
    if(!g.recipe.length)return
    add('undo','Rewind the last step',{hours:0,group:'Service'},()=>{
      const k=g.recipe.pop();c.log('“We are still on paper,” Rosin reminds you. You strike out '+pantry[k][0].toLowerCase()+'.')
    })
    const p=state(g.recipe),points=grade(p,b)
    add('serve','Serve the broth',{hours:0,group:'Service',hint:points?points+' stars.':'Outside tolerance. Rewind to improve.'},()=>{
      report(c,points,!points?(p.d>b.d?'The spoon itself takes a nap.':'“I can still taste the water.” Rosin says it as if the water had died recently.'):b.end)
      if(points===3)slip(c,'pear','Dame Rosin lets you copy the margin notes in her old recipe book. One measure of sandman’s pear for sleep. Twelve for a perfect imitation of death. A year’s supply purchased by the dean.')
    })
  }
}

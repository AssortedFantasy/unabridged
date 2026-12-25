import { active,around,route,workers,pos,beds,mood,plus,hurt,buy,records } from './rules.mjs'
import { fields,skills,assignment,appoint,level } from './work.mjs'

// Each pair shares a household. One remembered object survives a walkout.
// A maker can give their piece to the traveller or keep it in the gallery.
const blood=[
  ['Bela','Coal','soil','Our father grew black parasols, my brother and me, in ascending order of difficulty. I came in second.',
    'Bela’s fingers are furred with white. She wants a basket that can grow a supper on the road.',
    'Spore pannier',{silk:2,caps:4},'Green powder puffs out of the wicker. A plate of mushrooms has formed on the ceiling already.',
    'Three meals grow in the gallery each watch.','Pick a loaf of road fungus at Hartwood once per day.'],
  ['Under','Coal','wheel','It took me until I was thirty to discover that I was named for where I was found. It was the grate of a forge. There’s still a casting of my ear in the slag.',
    'Under has scratched holes in the bottom of all his cups. The spilled beer falls uphill into the next one.',
    'Crooked siphon',{gears:2,glass:2},'He takes a wheel off with a frown. The apparatus keeps running. A second wheel. Still running.',
    'Removes one water from every flooded room after the pumps.','Open any spring room and bail its whole column at once.'],
  ['Rind','Pale','pot','I married for money. Twelve pennies and a tin dog. We spent it all before the wedding and now he’s teaching me to carve.',
    'Rind has made soup for forty in an empty tin, and nobody but her can taste it. What she needs is a fire that can follow the cook.',
    'Coal in a cage',{iron:2,pitch:2},'The black coal walks on six bronze legs, turns twice and goes to sleep in its box. Rind says it likes to be called Bitch.',
    'Each meal feeds two.','Warm a loaf into a feast at the Copper Delve.'],
  ['Sutt','Pale','pick','Some nights she gets the little dog down and puts the key in and we stand around the table, willing it to move.',
    'In his sleep Sutt walks the walls with his hands out in front of him. He is measuring a gallery for very small people.',
    'Tin kennel',{gears:1,iron:2},'A tin dog pads out into the lamplight. Rind lies down on the floor to look in. Behind it come the puppies.',
    'Four extra defence at C1.','Send tin dogs to fetch ore at Copper Delve once per day.'],
  ['Mammy','Crick','fire','My sister and I were named for the first words the foreigners taught us. She’s got a grand name for an officer.',
    'Every night Mammy listens at the forge and copies the little sounds a dying fire makes.',
    'Red psalter',{glass:2,jewels:1},'A leaf of glass as thin as a fingernail goes into the fire. The flames rearrange themselves into neat little lines of verse.',
    'Earn two drawings each watch.','Read a smelting charm at Copper Delve.'],
  ['Present','Crick','blade','One of the pleasures of being a captain is to settle a dispute over a mule. The trick is to pretend you want the mule yourself.',
    'Present has started giving orders to the empty places in her old squad.',
    'Captain’s hollow',{arms:3,silk:1},'A company takes shape in the chased silver. All facing the wrong way, looking for a country which will take them in.',
    'Each guard adds two extra defence.','Call a second company once each siege.'],
  ['Nim','Bay','book','My son writes me from a house on the coast. Same bit of paper every time, only the handwriting gets smaller.',
    'Nim tries looking down a rolled-up book and sees his own letter coming the other way.',
    'Reverse lens',{glass:3,gears:1},'Down the tube you see all the rude letters you never sent, marching backwards under the door like so many injured crabs.',
    'Visitors linger two extra watches.','Open the lens at Shingle Bay for messages from the house.'],
  ['Sedge','Bay','thread','I wove nets on the coast. Sometimes they came up full of birds. The sea changed places with the sky here, for a time.',
    'Sedge has taken the covers off the furniture to look for the underneath of each design.',
    'Other side',{silk:4,jewels:1},'On one side of the hanging an adult dwarf is just leaving home. On the other he’s still at the table, chewing.',
    'Everyone sleeps well regardless of beds or noise.','Spin spare silk into cloth at Smallbeer.']
]
const artistGear=[
  ['back',{wild:1,haul:2}],['tool',{craft:1,dig:1}],['charm',{warmth:2,fire:1}],
  ['tool',{sight:2,guile:1}],['charm',{craft:1,fire:2}],['offhand',{blade:1,guard:1}],
  ['tool',{lore:1,sight:2}],['body',{heart:1,warmth:2}]
]
export const items=Object.fromEntries(blood.map(([name,,,,,title,,,,use],i)=>['vaultArt'+i,{name:title,slot:artistGear[i][0],traits:artistGear[i][1],tags:'art luxury',value:36,desc:name+'’s masterpiece. '+use}]))
export const person=id=>{
  const [name,house,best]=blood[id]
  return {id,name,house,best,job:'free',age:0,skills:{[best]:6},morale:7,hurt:0,away:false,
    work:-1,thought:'Better than the road.',dream:false,art:'',bed:-1,breaks:0}
}
export const display=(f,id)=>f.people[id]?.art==='hall'&&active(f,'court').length>0
const jobOptions={
  free:['Relief','Take a vacant workplace. Best fit first, with priority set in Workshops.'],
  guard:['Guard','Drill every watch and meet attackers with the muster.'],
  carter:['Carter','Haul nine more loads every watch.'],
  scout:['Scout','Warn of attacks. Each scout cuts two strength from an arriving band.'],
  idle:['Leave','Sleep in and recover two spirits.']
}
export const family = f=>f.people.filter(p=>p.id%2===0)
export const sense=(p)=>p.away?'on strike':p.hurt?'hurt '+p.hurt:p.morale<3?'desperate':p.morale>=8?'elated':'steady'
const sibling=(f,p)=>f.people[p.id^1]
const event=(f,p,text)=>{records(f,p.name+' '+text);return p.name+' '+text}
const benefit=(f,house)=>f.pacts[house]
const bondKey=(p,q)=>[p.id,q.id].sort().join('')
const bond=(f,p,q)=>f.ties[bondKey(p,q)]||0
function together(f,p,q,n) {
  const k=bondKey(p,q)
  f.ties[k]=Math.max(-4,Math.min(4,(f.ties[k]||0)+n))
}
export function relations(f) {
  const p=f.people[f.member]
  const others=f.people.filter(q=>q!==p&&bond(f,p,q)).map(q=>q.name+' '+bond(f,p,q))
  return [
    p.name+' '+p.house+' · '+sense(p)+' · spirits '+p.morale+'/10 · '+assignment(f,p)+'. '+skills(p)+'. '+p.thought,
    '“'+blood[p.id][3]+'”',
    (p.bed>=0?'Bed '+pos(p.bed)+'. ':'')+'Kin · '+sibling(f,p).name+'. '+(others.length?'Ties · '+others.join(', ')+'. ':'')+
      (p.art?blood[p.id][5]+' · '+(p.art==='hall'?'on display. '+blood[p.id][8]:'yours.'):
        p.dream?blood[p.id][4]:'Work '+Math.max(0,5-p.age)+' more watches and reach 7 spirits to seek a masterpiece.')
  ].join('\n\n')
}
export function restKin(c) {
  const f=c.f, d=route(f.rooms),all=workers(f),notes=[]
  let couches=[...active(f,'beds',d).flatMap(i=>[i,i,i,i]),...active(f,'keep',d).flatMap(i=>[i,i]),2,2]
  const table=active(f,'pub',d).length,ward=active(f,'hospice',d)
  const feast=f.feast
  let medicine=ward.length*2
  const grow=display(f,0)
  if(grow)plus(f.stock,'meals',3)
  if(display(f,4))plus(f.stock,'drawings',2)
  let portions=f.stock.meals*(display(f,2)?2:1)
  f.stock.meals=Math.max(0,f.stock.meals-Math.ceil(all.length/(display(f,2)?2:1)))
  const ale=table&&f.stock.ale>0
  if(ale)f.stock.ale--
  const hungry=[]
  // Let the worse-off households take seats first. A named berth is honoured.
  for(const p of [...all].sort((a,b)=>Number(b.bed>=0)-Number(a.bed>=0)||a.morale-b.morale)) {
    p.age++
    const q=sibling(f,p)
    const bed=couches.splice(Math.max(0,couches.indexOf(p.bed)),1)[0]
    const side=bed===undefined?[]:around(bed).filter(i=>i in d).map(i=>f.rooms[i])
    const quiet=display(f,7)||side.some(r=>r.site==='grove'||r.site==='court'||r.trim==='swallows')
    const bad=!quiet&&side.some(r=>['pit','kiln','shop'].includes(r.site)&&!r.off)
    const happy=[]
    let change=0
    if(portions--<=0){change-=3;hungry.push(p.name);happy.push('No supper.')}
    else if(p.morale<7)change++
    if(!quiet&&bed===undefined){change-=2;happy.push('I had to sleep standing up.')}
    else if(bad){change--;happy.push('Hammering through the wall.')}
    else if(quiet||p.bed===bed){change++;happy.push('Slept like a stone.')}
    if(p.job==='idle'){change+=2;happy.push('A day of my own.')}
    if(q.away||q.hurt){change--;happy.push('Worried for '+q.name+'.')}
    if(p.hurt) {
      const care=medicine>0
      if(care)medicine--
      p.hurt=Math.max(0,p.hurt-(care?ward.some(i=>f.rooms[i].wet)?4:3:1))
      if(care){change++;happy.push('The baths do help.')}
    }
    if(ale||feast||benefit(f,p.house)==='pension'){change++;happy.push(feast?'A fine table.':ale?'An hour by the cask.':'Pension day.')}
    if(p.work>=0&&p.best in p.skills&&level(p,p.best)===4&&p.morale<8)change++
    if(f.grief){change--;happy.push('The old hill is going.')}
    p.thought=happy.slice(0,3).join(' ')||'Nothing to report.'
    mood(p,change)
    if(!p.dream&&p.age>=5&&p.morale>=7) {
      p.dream=true
      notes.push(event(f,p,'has a design in mind. '+blood[p.id][4]))
    }
    if(!p.morale) {
      p.away=true;p.breaks++;p.job='free';p.bed=-1
      notes.push(event(f,p,'takes the long walk up to the strike tent. Meet in Households.'))
    }
  }
  if(hungry.length)notes.push('No meal for '+hungry.join(', ')+'. Relief is available at Stores.')
  if(f.grief)f.grief--
  f.feast=false
  // Shared work, invitations, brawls. Separate enemies by one empty chamber.
  const now=workers(f)
  for(const [a,p] of now.entries())for(const q of now.slice(a+1)) {
    const close=p.work>=0&&around(p.work).includes(q.work)
    const roommates=p.bed>=0&&q.bed===p.bed
    if(!close&&!roommates&&!feast)continue
    const last=bond(f,p,q)
    if(feast||ale||Math.min(p.morale,q.morale)>=6)together(f,p,q,1)
    else if(Math.min(p.morale,q.morale)<=3)together(f,p,q,-1)
    const score=bond(f,p,q)
    if(score===4&&last<4)notes.push(event(f,p,'and '+q.name+' exchange belt buckles. Fast friends.'))
    if(score>=3){mood(p,1);mood(q,1)}
    if(score===-4) {
      hurt(p,1);hurt(q,1);together(f,p,q,3)
      notes.push(event(f,p,'and '+q.name+' have a fight with the legs of a chair. A watch lost.'))
    }
  }
  return notes
}
export function households(c,add) {
  const f=c.f,d=route(f.rooms)
  if(f.page==='kin') {
    for(const p of f.people)add('person'+p.id,p.name+' '+p.house+' · '+p.morale+'/10',
      {hours:0,group:'Households',hint:sense(p)+' · '+assignment(f,p)+' · '+(p.dream&&!p.art?'Design ready. ':'' )+p.thought},()=>{
        f.member=p.id;f.page='person'
      })
    if(!f.feast)buy(c,add,'feast','Call a public supper','Council',{ale:1,meals:2},'All pairs grow closer next watch. Improves spirits in addition to normal meals.',()=>{
      f.feast=true;c.log('The trestles are up. As usual a small number of children have been bricked in underneath.')
    })
    if(active(f,'court',d).length)for(const p of family(f))if(!f.pacts[p.house]&&p.art&&sibling(f,p).art) {
      buy(c,add,'pension'+p.id,'Fund House '+p.house,'Council',{wares:2},'Both gain one spirit each watch, permanently.',()=>{
        f.pacts[p.house]='pension'
        c.log('You let them a share of the gate receipts. '+p.name+' brings a wheel of cheese as big as a tabletop.')
      })
    }
    if(f.people.length<blood.length) {
      const id=f.people.length,a=person(id),b=person(id+1)
      buy(c,add,'kin'+id,'Sponsor House '+a.house,'Council',{meals:4,wood:2},
        a.name+' · '+fields[a.best]+' and '+b.name+' · '+fields[b.best]+'. Two new workers and two extra mouths.',()=>{
          f.people.push(a,b);c.xp('heart',2)
          c.log(id===4?'Two sisters get off the mountain cart with their heads shaved, as if they’d been sick. The smaller has a sword with a grip made of human teeth.':'The two men arrive a day apart. On the second day Nim quietly takes down a little shrine he has kept lit for four years.')
          if(id===6)c.mark('hearth','Brought four dwarf households to Smallbeer')
        },{disabled:beds(f,d)<workers(f).length+2?'Need two spare beds':''})
    }
    return
  }
  const p=f.people[f.member]
  if(p.away) {
    add('recall','Hear the grievance',{group:'Strike tent',hours:3,hint:'Return on leave with 5 spirits. No cost.'},()=>{
      p.away=false;p.job='idle';p.morale=5
      c.log('You sit through an itemised account of every injustice since the founding, down to the size of the spoons. '+p.name+' walks back downstairs with you.')
    })
    return
  }
  for(const [job,[name,hint]] of Object.entries(jobOptions))if(p.job!==job)
    add('job'+job,name,{group:'Assignment',hours:0,hint},()=>{
      appoint(f,p,job);c.log(p.name+' takes the new badge of office. '+name+'.')
    })
  if(p.hurt)buy(c,add,'bandage','Dress the wounds','Household',{salve:1},'Return to work immediately.',()=>{
    p.hurt=0;mood(p,1);c.log('A smell of pine and warm fat. '+p.name+' flexes each finger.')
  })
  if(p.morale<10)buy(c,add,'toast','Share an ale','Household',{ale:1},'Three spirits.',()=>{
    mood(p,3);c.log('You sit shoulder to shoulder on the steps and watch the colour fade in the patch of sky.')
  })
  if(p.bed>=0)add('unpin','Release berth',{group:'Household',hours:0},()=>{p.bed=-1;c.log('The nameplate slips out of its clasp.')})
  for(const i of active(f,'beds',d)) if(p.bed!==i) {
    const withWho=workers(f).filter(q=>q.bed===i)
    add('bed'+pos(i),'Reserve bed '+pos(i),{group:'Berths',hours:0,hint:'Extra comfort if quiet. '+(withWho.map(q=>q.name).join(', ')||'No other claims.'),disabled:withWho.length>=4?'Full':''},()=>{
      p.bed=i;c.log('An envelope tucked inside the bolster marks the spot.')
    })
  }
  if(p.dream&&!p.art) {
    const [,,,,,title,bill,story,stay,leave]=blood[p.id]
    for(const [id,label,hint] of [['hall','Exhibit',stay],['gift','Carry',leave]])
      buy(c,add,id,label+' · '+title,'Masterpiece',bill,hint+' Permanent choice.',()=>{
        p.art=id;mood(p,4);c.xp('craft',2)
        if(id==='gift')c.give('vaultArt'+p.id)
        c.mark('piece'+p.id,'Helped '+p.name+' make '+title)
        c.log(story+' '+hint)
        if(f.people.length===8&&f.people.every(q=>q.art)) {
          c.mark('golden','Eight masterpieces of Smallbeer')
          c.give('gem',3)
          c.log('They print a catalogue in seven languages. You get a box of uncut stones and a misprint of your own name.')
        }
      },{hours:3,disabled:id==='hall'&&!active(f,'court',d).length?'Build an Echo gallery':''})
  }
}
export function artifacts(c,add) {
  const f=c.f
  if(c.at==='woods'&&c.has('vaultArt0')&&f.loaf!==c.day)add('road','Harvest the spore pannier',{group:'Smallbeer'},()=>{
    f.loaf=c.day;c.give('bread');c.log('The basket has grown a loaf with a deep brown crust and a fine white beard.')
  })
  if(c.at==='mine') {
    if(c.has('vaultArt2'))add('hot','Roast bread on the walking coal',{cost:{bread:1},hint:'Recover 12 health.',group:'Smallbeer'},()=>{
      c.heal(12);c.log('The coal runs up and down the slice like an iron on a collar.')
    })
    if(c.has('vaultArt3')&&f.dogs!==c.day)add('dog','Loose the tin pack',{group:'Smallbeer'},()=>{
      f.dogs=c.day;c.give('ore',2);c.log('They bring back two nodules of red ore and the heel off somebody’s boot.')
    })
    if(c.has('vaultArt4'))add('psalter','Read a smelting charm',{group:'Smallbeer',cost:{ore:1}},()=>{
      c.give('iron');c.log('A stanza in red on the black page. The ore runs into a shining rod in the crack of the wall.')
    })
  }
  if(c.at==='coast'&&c.has('vaultArt6')&&f.letters<3)add('letters','Read backwards through Nim’s lens',{group:'Smallbeer'},()=>{
    c.log([
      '“Dad, they’re keeping the sun under water now. I found a little of it in the mesh and thought I’d write while the light was good.”',
      '“Still only me in the house. I went to make your bed and found you’d taken the feet off it for floats. I put books under it.”',
      'The writing is too small to read. On the envelope you see Nim has set down a recipe for pancakes. His first attempt at an answer.'
    ][f.letters++])
    if(f.letters===3){c.mark('post','Read a drowned correspondence');c.give('ink',2);mood(f.people[6],4)}
  })
  if(c.at==='smallbeer'&&f.page==='stores'&&c.has('vaultArt7'))
    buy(c,add,'spin','Spin cloth','Masterpiece',{silk:1},'Two bolts.',()=>{c.give('cloth',2);c.log('The thread runs out of the back of the hanging like fishing line.')})
  if(c.at==='smallbeer'&&f.page==='room'&&c.has('vaultArt1')&&f.rooms[f.focus].type==='a'&&f.focus in route(f.rooms))
    add('drain','Siphon the column',{group:'Masterpiece'},()=>{
      for(let i=f.focus%5;i<35;i+=5)f.rooms[i].wet=0
      c.log('A spout of icy water shoots out of the side of the mountain.')
    })
}

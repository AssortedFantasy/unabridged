import {stock,titles,vows,teamName,base} from './herd.mjs'
import {journeys} from './skies.mjs'
import {count,road,profile,advance,moves,begin,support} from './drive.mjs'
import {first,herdScene,roster,arrange} from './rearing.mjs'

export const sky='wrathUpper'
export const loft={name:'The Upper Fire',desc:'All that way above our heads the grass is white and thick and long and has never been cut. Down in it like drops of clear dew hang the fires of the world.'}
const zero={hours:0,group:'The first migration'}
const story={
  rise:[
    'Up here where the first roads cross I take my coat off and spread it out to catch the stars. I have to take the sky by the four corners and give it a good hard shake before anything comes down.',
    'In the bottom of the coat the little flying bones of an ox no bigger than my hand. I can arrange them any way I like. I can make an animal the sky has never seen. In the morning it will stand up and walk.'
  ],
  silver:[
    'At the top of the river, on a rock that is still a little warm from the birth of the world, I find the mouth of a fish sticking out of the air.',
    '“Don’t come up all at once,” says the fish. “There won’t be enough to go round.” It is talking about the space between the stars. I had thought there would be enough of that.'
  ],
  rain:[
    'I hang the bucket up among the stars. Down all the steps we have climbed a long bright thread of water goes, back into the mouths of a thousand wells.',
    'And up each thread a kind of music, low at first, higher and higher as the wells fill up. I want to hear what will happen when all of them are full.'
  ],
  field:[
    'I think I know the man with the post. In the very first morning of my life I stood in the doorway of a house and looked across a little patch of sunlight at another child. I drew a line between us with a stick.',
    'I take up the post. I knock all the nails out against a rock. I might use it some day to build a table.'
  ],
  red:[
    'A bell has come up with the calf. I know who will want this one. Down on the banks of Stillwater there is a woman with a row of wax children on the shelf over her bed.',
    'On the lip of the bell small white letters say WHAT IF THEY HAD WISHED YOU WELL.'
  ],
  dark:[
    'I never knew it could be so dark. When I take the first step into it the sound of that one footfall goes on through the whole of the next day. There is room here for the rest of us. There is room here even for the wolves.',
    'All the way back I think about how a person could go on living on a plain without an end. I get down from the horns. I take a piece of the dark in both hands. It has a grain to it. I could work it like a piece of wood.'
  ]
}
const known=(c,key)=>journeys[key].need.every(k=>c.f.herd.book[k])&&(key!=='red'||c.done('curse:dog'))
const gained=(h,k)=>h.book[k]||[]
const display=(h,k)=>{
  const m=gained(h,k)
  if(!m.length)return 'untravelled'
  return (m.includes('pace')?'passed':'')+(m.length===2?' and ':'')+(m.includes('horn')?'broken':'')+(h.hard[k]?' · black sky':'')
}
export function enterSky(c,add){
  const f=c.f
  if(!f.end)return
  add('upper',f.herd?'Climb to the Upper Fire':'Look for the road above his head',{hint:'Take the cattle of the morning across the sky. Return freely.'},()=>{
    c.move(sky)
    if(!f.herd){
      f.herd=first()
      c.mark('high','Stood on the other side of the morning')
      c.log((f.ash?'I stand at the edge of the pit and give my cry. The only voice that comes back is my own.':'I hear the little copper pan again and look down. She is pointing with the end of her hammer. “You missed a bit.”')+'\n\nI look up at the place where his head used to be. How long have they been standing there? A hundred thousand cattle with the fire of the sun pouring through the long hair of their backs. Stars caught in the hair, little icy stars with six points. The mother who has been holding all the mornings of the world in her mouth comes up to me and opens it.\n\nI look down her throat. I see my own hand reaching out to me with the end of a halter. “'+f.cry+'!” I take it and pull myself up.')
    }else c.log('Up through the hair of the red cow I climb.')
  })
}
export function openScene(c){
  const h=c.f.herd,s=h.drive
  if(s)return profile(s)
  if(['help','team','rear','seat'].includes(h.page))return herdScene(c)
  if(h.page==='roads')return 'Black sky drives cost no prize and pay no cattle. Distances and strength +25% rounded up. Attacks +2. Cross the longest night under a black sky to take home a sun on each shoulder.'
  return h.book.rise?'The herd sleeps on the slope. I can see all the way down to the beginning.\n\n'+h.team.map(k=>teamName(k,h)).join(' · ')+'. '+titles[h.guide][0]+'. '+(h.book.dark?'The far plain is open.':'Follow the river and the wells to find the last fence.'):'I have five beasts. Any of the first three can act. Its stroke sends it to the back. At each obstacle run past it with Pace or break it with Horn. An attack costs life after Hide. Milk heals. The herd comes home whole if I lose.'
}
const teaching='Pace runs past, Horn breaks through. Meet either target before the herd loses all 32 life. A finish prevents the attack. Milk heals first. Hide blocks the blow for one stroke. Each group of three different calls in succession sets off a stampede. Repeat a call for 2 life. After six strokes at one obstacle its attacks grow by 2 every six strokes.\n\nPassing a leg heals 7, clearing the calls. Breaking through heals 2, keeps the calls and gives 6 Hide on the next stroke. Do both to heal 7 and keep the benefits of a breach. Only the last leg determines which beast joins. Come back for the other.'
function report(c,s,outcome){
  const h=c.f.herd,k=s.route,j=journeys[k],first=!h.book[k]
  h.drive=null
  if(first){
    h.book[k]=[]
    c.mark('drive'+k,j.name)
    c.log(story[k].join('\n\n'))
    if(k==='field')c.give('wrathReed')
    if(k==='red')c.give('wrathEmber')
    if(k==='dark'){
      c.give('wrathCowl')
      c.log(c.f.ash?'Back at the pit I lift the wolfskin over my shoulders. A red line runs along the edge of the world. There have been a thousand mornings since I did it.': 'Red Tam has drawn a cow on the roof of his house in white paint. It takes up nearly all the roof. He has put my name inside it in case the sky forgets.')
    }
    c.xp('wild',3)
  }
  if(s.hard){
    if(!h.hard[k]){
      h.hard[k]=true;c.mark('black'+k,'Black sky · '+j.name)
      c.log('I take one long breath in through my teeth. After the terrible dark I can see the back of every little star.')
      if(k==='dark'){c.give('wrathGold');c.log('On my left shoulder the sun that goes down, on my right the one coming up. I feel their warmth across my back.')}
    }
    return
  }
  for(const [i,mode] of ['pace','horn'].entries())if((outcome===mode||outcome==='both')&&!h.book[k].includes(mode)){
    h.book[k].push(mode)
    const breed=j.gifts[i]
    if(!h.owned.includes(breed))h.owned.push(breed)
    c.log(stock[breed].text+'\n\n'+teamName(breed)+' joins the herd. I can bring this one forward when I arrange the line.')
  }
  if(outcome==='both'&&c.mark('open','Ran through a breach of my own making')){
    c.give('wrathStar')
    c.log('For an instant I see the animal in two places at once. On the other side of the gap I have made in the world the light is curiously soft. A piece of the dark comes away in my hand.')
  }
}
function march(c,add,s){
  const h=c.f.herd
  for(const choice of moves(s)){
    const {id,label,hint,s:next,clear}=choice
    add(id,label,{group:'Ride the front three',hours:0,hint},()=>{
      const d=road(s)
      c.log(hint+'.')
      if(next.hp<=0){
        h.drive=null
        c.log('I hear the last pair of hooves go out of the world. A long terrible silence. Then a warm wet nose against my elbow. They have come all the way back to the Upper Fire. I am the one that got lost.')
      }else if(clear){
        if(s.pane&&c.mark('pane','Brought a beast through the empty window'))c.log('I hear the two halves of a hoof strike the glass. The animal is back at the head of the line. A mouthful of green grass. Where did it get green grass? I must go down to the pit of Amar and look for the sill.')
        c.log(clear==='pace'?d.pace:clear==='horn'?d.breaks:d.breaks+'\n\nYet there is another way through. '+d.pace)
        if(next.leg+1===count(s))report(c,next,clear)
        else {
          h.drive=advance(next,clear)
          c.log('On the next rise. '+road(h.drive).text)
        }
      }else h.drive=next
    })
  }
  const one=(key,flag,action)=>{
    const [label,hint,text]=action
    add('aid'+flag,label,{group:'Once this journey',hours:0,hint},()=>{
      h.drive=support(s,key)
      h.drive[flag]=true
      c.log(text)
    })
  }
  if(!s.used){
    const aid=titles[s.guide]
    one(s.guide,'used',s.guide==='pane'?[aid[0]+' · '+teamName(s.queue.at(-1),s),aid[1],aid[2]]:aid)
  }
  if(!s.vow)one(c.f.end,'vow',vows[c.f.end])
  if(!s.spark&&c.state.bag.curseSpark)one('spark','spark',['Release the white spark','Reverse the line. Suppress all life loss on the next stroke.','Out of my hand a great breath of white birds. The shadows of their wings run backwards across the grass.'])
  if(s.rest)add('graze','Let the herd graze',{group:'Once this journey',hint:'Restore 10 life. Clear your last calls. No attack.'},()=>{
    h.drive=support(s,'camp');c.log('I put my back against the belly of the red cow. I feel the grass going down.')
  })
  add('readline','Read the strokes',zero,()=>{
    c.log(s.queue.map(k=>{
      const info=k==='dawn'?s.youth.parents.map(([id,n])=>stock[id].moves[n]):stock[k].moves
      return teamName(k,s)+' · '+info.map(m=>m.name+' — '+base(m)).join(' / ')
    }).join('\n\n'))
  })
  add('halt','Turn the herd back',{...zero,hint:'Abandon this drive. Keep the herd.'},()=>{
    h.drive=null;c.log('I turn them one at a time by the horns. The way home is very short.')
  })
}
export function skyActions(c,add){
  const f=c.f,h=f.herd
  if(h.drive)march(c,add,h.drive)
  else if(['team','seat','help','rear'].includes(h.page))roster(c,add)
  else {
    const hard=h.page==='roads'
    for(const [k,j] of Object.entries(journeys)){
      if(!known(c,k)||hard&&!h.book[k])continue
      const [a,b]=j.gifts
      add('start'+k,j.name,{group:hard?'Black sky':'Drive the herd',hint:j.legs.length+' legs · '+display(h,k)+(hard?'':'. Final Pace · '+teamName(a)+'. Horn · '+teamName(b)+'.')},()=>{
        h.drive=begin(f,k,hard)
        c.log(j.desc+'\n\n'+road(h.drive).text)
      })
    }
    if(!hard)arrange(c,add)
    if(h.book.rise)add('hard',hard?'Return to the white plain':'Drive under a black sky',{...zero,hint:hard?'Ordinary journeys.':'Harder versions of completed journeys.'},()=>{
      h.page=hard?'':'roads';c.log(hard?'The stars are coming out in the grass.':'I turn the stars over with my hand. On this side they are black.')
    })
  }
  add('how','Read the law of the herd',zero,()=>c.log(teaching))
  add('low','Go down to Amar',{hours:0,group:'Return',hint:'Keep the drive waiting.'},()=>{
    c.move('wrCity');c.log(f.ash?'I go down to the silence at the edge of the fire.':'I come down the stairs with grass in my shoes.')
  })
}

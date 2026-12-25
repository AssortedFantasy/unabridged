import {allied,clamp,need,pay,give,price,tale,mouths,winds,horns,stores} from './marrow.mjs'
import {clans} from './houses.mjs'

// Courtship is an invitation to fly one station above or below on every
// beat. You can spend lung at the turns or regain it on level stretches.
const cost=[1,2,1]
const genes=f=>[f.breath,f.wing,f.horn]
const form=a=>[mouths[a[0]],winds[a[1]],horns[a[2]]].join(' / ')
const gifts={shell:'Shell · +2 blood',lung:'Air sac · +2 air',sight:'Night eyes · 2 extra crowns each winter'}
const titles=['First Light','Dusk','Thaw']
const side=(h,t)=>h.steps.split(' ')[t]
const altitude=(h,t)=>h.wind[t]+(side(h,t)==='above'?1:-1)
const gusts=[1,-1,1,-1]
const pose=d=>d.t<4?'Beat '+(d.t+1)+'/4 · height '+d.y+' · air '+d.air+'/5 · upwash '+(gusts[d.t]>0?'+1':'−1')+'.':''
const note=h=>h.wind.map((n,t)=>n+' '+side(h,t)).join(' / ')
// A crest can stay in the dynasty. A named partner becomes kin when a
// child inherits. That seat then introduces an unrelated visiting adult.
const visitors={
  mask:['Reed Glass','A lens grinder turns a little wheel with one hind foot. Every few turns the blue speck at its centre resolves into a lake.','You have to hang a cloth over the lake at night. Otherwise the moon rises in the nest and nobody gets any sleep.'],
  stag:['Crabapple','A pollinator from the far orchards has come in backwards against the gale, wings full of pink snow.','The petals have fallen. You lie with your heads together listening to the little hard fruit tick down the chimney.'],
  wake:['Sounding','A pilot traces the way across a dry ocean. It takes both of you to hold the chart open.','The empty sea has been folded up for the night. Occasionally a grain of salt gets out and you both sneeze.'],
  twin:['Ballast','The stranger carries a city. When you ask about it a thousand lights come on at once.','At dusk the people who live on your partner’s back sing the two of you to sleep in parts.'],
  pit:['Marble','A mason from the hot coast draws you a plan for a house. At first you take it for a map of the stars.','Your partner keeps leaving spaces in the walls. From every one you can see the place where you first met.']
}
function partner(f,id){
  const h=clans[id],n=f.kin[id]
  if(!n)return h
  const [who,meet,nest]=visitors[id]
  return {...h,betrothed:who+' of Winter '+n,
    meet:'The clan introduces a visitor from beyond the ice. '+meet,nest,
    wind:h.wind.map(y=>4-y),steps:h.steps.split(' ').map(s=>s==='above'?'below':'above').join(' '),
    letter:'“I used to make the crossing alone,” says your partner. “Next time I want you to see where I came from.”'}
}
export function familyScene(f){
  if(f.dance){
    const h=partner(f,f.suit)
    return h.betrothed+' flies at these heights. Take the position shown relative to each, exactly one level apart.\n\n'+note(h)+'\n'+pose(f.dance)+' '+h.betrothed+' now at '+h.wind[f.dance.t]+'. Wind adds to your move. Match four beats.'
  }
  if(f.suit){
    const h=partner(f,f.suit)
    return h.meet+'\n\n'+form(h.body)+'. '+h.heir
  }
  if(!f.mate)return (f.parent?f.parent+' meets you on the ledge. “I still think of you as '+f.childhood+'. You can have a name of your own now.”\n\n':'')+'Here the high winds come in two great counter-rotating coils. Only adults fly the coils in pairs. Friends on the Bench can introduce you. Your first partner keeps the nest with you for the length of your reign.'
  const h=partner(f,f.mate),a=[h.nest,stores(f)]
  if(f.eggs.length)a.push('In the nest · '+form(f.eggs[0].body)+'. Hatches next winter.')
  for(const [i,k] of f.cubs.entries())a.push(titles[i]+' · '+form(k.body)+' · '+gifts[k.gift]+(k.placed?' · settled':' · in the den'))
  if(f.cubs.length)a.push('One child’s gift can be active at a time. At ancient age you may pass the dream to a child.')
  return a.join('\n\n')
}
export function broodWinter(c){
  const f=c.f
  if(f.crest==='mask')f.gold[0]++
  if(f.hatch==='sight')f.gold[0]+=2
  for(const cub of f.cubs)if(cub.placed){
    if(['mask','stag','wake'].includes(cub.other))f.gold[['mask','stag','wake'].indexOf(cub.other)]+=2
    if(cub.other==='twin')f.gold[1]++
    if(cub.other==='pit')f.gold[2]++
  }
  if(f.mate&&f.letterFrom!==f.generation){
    f.letterFrom=f.generation
    c.log(partner(f,f.mate).letter)
  }
  if(f.eggs.length){
    const chick=f.eggs.shift()
    f.cubs.push(chick);f.hatch=chick.gift
    c.log('You wake to the sound of running feet. The egg is still intact except for two little holes at the bottom. '+titles[f.cubs.length-1]+' has arrived. Active gift · '+gifts[chick.gift]+'.')
    if(tale(c,'parent','Heard a heartbeat outside your body')){
      c.mark('family','Raised a dragon from the dance of the coils');c.give('wyrmSilk')
    }
    if(f.cubs.length===3)tale(c,'three','Too many tails in the nest')
  }
}
export function family(c,add){
  const f=c.f,h=partner(f,f.suit)
  if(f.dance){
    const d=f.dance,t=d.t
    for(const delta of [-3,-2,-1,0,1,2,3]){
      const y=d.y+delta+gusts[t],air=clamp(d.air+(delta===0?2:1-Math.abs(delta)))
      if(y<0||y>4)continue
      add('beat'+(delta+3),['Drop three','Drop two','Sink one','Glide','Rise one','Rise two','Rise three'][delta+3]+' · height '+y,{hours:0,hint:'Air left '+air+'.',group:'Courtship',disabled:Math.abs(delta)>d.air+1?'Too little air.':''},()=>{
        if(y!==altitude(h,t)){
          f.dance=null
          c.log(y===h.wind[t]?'Your wingtips collide. The two of you go tumbling into the same bank of cloud, quite unable to keep your dignity. Try the invitation again.':'Too far apart. A whole flight of small pink birds passes between you. Your partner offers another turn.')
        }else if(t===3){
          f.mate=f.suit;f.dance=null;f.suit=''
          c.log('Your two voices turn in the air and fall together at the mouth of the den. '+h.betrothed+' is waiting there with a stone the shape of your heart. '+h.nest)
          c.xp('heart',3);tale(c,'mate','Flew the coils with '+h.betrothed)
          c.mark('coils','Danced in the high winds of the Reach')
        }else{
          d.t++;d.y=y;d.air=air
          c.log(['Your shadows touch on the snow.','For one beat you share the same breath.','The air comes alive with the sound of all the watchers taking wing.'][t])
        }
      })
    }
    add('stop','Leave the coils',{hours:0,group:'Courtship'},()=>{f.dance=null;c.log('Your partner bows gravely and lets you take the first turn back.')})
  }else if(h){
    add('dance','Accept the invitation',{group:'Courtship',hint:'A lasting bond. You will share a nest for one reign.'},()=>{
      f.dance={t:0,y:2,air:5};c.log('The wind catches you both. '+note(h)+'.')
    })
    add('apart','Fly on alone',{group:'Courtship',hours:0},()=>{f.suit='';c.log('You tuck the invitation away under a silver scale.')})
  }else if(!f.mate){
    for(const id of allied(f)){
      const q=partner(f,id)
      add('meet'+id,'Meet '+q.betrothed,{group:'Courtship',hint:q.name+'. '+form(q.body)},()=>{
        f.suit=id;c.log(q.meet)
      })
    }
  }else{
    const parent=partner(f,f.mate)
    if(f.cubs.length<3&&!f.eggs.length){
      const choices=[
        ['shell','An ivory egg',[genes(f)[0],parent.body[1],parent.body[2]]],
        ['lung','A blue egg',[parent.body[0],genes(f)[1],parent.body[2]]],
        ['sight','A golden egg',[parent.body[0],parent.body[1],genes(f)[2]]]
      ]
      for(const [gift,label,body] of choices)add('egg'+gift,label,{group:'Prepare the nest',hint:price(cost)+'. '+form(body)+'. '+gifts[gift]+'.',disabled:!f.build.nest?'Build a warm nest in the hoard.':need(f,cost)},()=>{
        pay(f,cost);f.eggs.push({gift,body,other:f.mate})
        c.log('Your mate turns the shell with the tip of one horn. In the light from the chimney a pool of gold forms under the skin. At the next sleep you will have company.')
      })
    }
    for(const [i,q] of f.cubs.entries()){
      if(f.hatch!==q.gift)add('share'+i,'Share '+titles[i]+'’s senses',{group:'Family',hours:0,hint:gifts[q.gift]},()=>{
        f.hatch=q.gift;c.log('For a moment you can see yourself from the other side of the fire. You like the way the child sees you.')
      })
      if(!q.placed)add('send'+i,'Give '+titles[i]+' a country',{group:'Family',hint:'Settle near '+parent.name+'. Gain '+({mask:'2 crowns',stag:'2 ivory',wake:'2 lenses',twin:'1 ivory',pit:'1 lens'})[q.other]+' each winter. Child can still inherit.'},()=>{
        q.placed=true;c.log('At the end of the day you find a small white stone on the ledge. It is a private signal. Your child has arrived safely.')
        tale(c,'settle','Set a child on a mountain of their own')
      })
      if(f.age===4&&!f.eggs.length)add('heir'+i,'Pass the dream to '+titles[i],{group:'Succession',hint:'Become a yearling again with this child’s body. Keep hoard, laws, friends and carvings. Start a new family.'},()=>{
        ;[f.breath,f.wing,f.horn]=q.body
        f.parent=parent.betrothed;f.childhood=titles[i]
        f.kin[f.mate]=f.year
        f.generation++;f.age=1;f.mate='';f.cubs=[];f.hatch='';f.suit=''
        c.give('wyrmPearl');c.mark('line','Lived on in a dragon dynasty')
        c.move('wyrmDen')
        c.log('The longest part is saying goodbye to yourself. Your old body presses its forehead to yours once. You feel your long history pour through the little hole in your skull. When you look up a very old dragon is going west among the dying stars.')
      })
    }
  }
}

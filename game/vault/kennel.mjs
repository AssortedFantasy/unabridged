// vault:tinKey (whistle), tinFrost (Pepper), tinBolt (alarm), tinWell,
// tinHall, tinHeart (nurse), tinPost. The optional firing lanes in Kettle
// Country use the whistle and teach collars. All whistles freeze watch time.
import {gate,buy,records,addAll,list,pos} from './rules.mjs'
import {prepare,order,runs,command,step,rewind,describe,summary} from './underside.mjs'
import {plan,report,planText} from './dogwork.mjs'
import {little,littleText,littleItems} from './littleroads.mjs'

export const dogItems={
  ...littleItems,
  vaultWhistle:{name:'Two-hole whistle',tags:'tool tin',slot:'tool',traits:{wild:1,sight:1},desc:'The treble calls Brass. The bass calls Pepper. Carry to the Spare Arms in Kettle Country for help in the firing lanes.'},
  vaultValve:{name:'Hinge of living clay',tags:'clay ceramic medicine',slot:'charm',traits:{heart:1,vigor:4},desc:'The red door in a dog’s heart. Bring to the Spare Arms to give the ambulance train a shortcut.'},
}
const title=id=>id==='mail'?'The night post':runs[id].label
const won=id=>'tin'+id[0].toUpperCase()+id.slice(1)
const active=k=>k.run&&!k.run.now.passed
const body=k=>k.run?.now
function newLetter(c){
  const a=c.pick('AB'.split(''))+String(c.rand(3)+5)
  const b=c.pick(['D','E'])+String(c.rand(3)+5)
  const x='C'+(c.rand(3)+3)
  const rain=c.pick(['A2 C4 E2 C6','B5 C3 D5 C6','B2 D2 C4 C5'])
  return {label:'The night post',people:[a,b,x].join(' '),pair:true,wind:19,rows:7,
    walls:c.pick(['C2 B4 D4','A3 E3 C4','B3 D3 C5']),spring:'A4 E4',vents:rain,rat:c.pick(['B7','C7','D7']),
    text:'Three little envelopes drop through the model’s chimney. Each contains a passenger travelling under a stamp. The addresses are '+a+', '+b+' and '+x+'.'}
}
const stories=[
  'The first passenger is a woman on the trail of a piano that went into storage before her father was born. Her voice carries to the back wall.',
  'This party is going to a funeral. Everyone has a little red feather in their lapel. Even the dog goes quiet when they sing.',
  'A boy stands alone in the rain with a cake. The icing has begun to run. He gives one cherry to each of the porters and saves the last one for himself.',
  'The stamp collector gets off backwards. He has a separate book for each of the hundreds of thousands of nations into which Smallbeer used to divide itself on feast days.',
]
function finish(c,id){
  const f=c.f,k=f.kennel,s=k.run.now,record=k.best[id]
  k.last=s.paths.map(path=>path.slice())
  if(!record||record>s.turn)k.best[id]=s.turn
  if(!k.done.includes(id)){
    k.done.push(id)
    if(id!=='mail'){
      c.mark(won(id),runs[id].mark);records(f,runs[id].mark+'.');c.log(runs[id].end)
      if(id==='key')c.give('vaultWhistle')
      if(id==='heart')c.give('vaultValve')
      c.xp('wild',2)
    }
  }else if(record&&record>s.turn)c.log('A shorter path by '+(record-s.turn)+' whistles.')
  if(id==='mail'){
    const cargo=s.turn<=15?{drawings:2,silk:2,gears:1}:{silk:1,wares:1}
    addAll(f.stock,cargo)
    c.log(stories[k.sent%stories.length]+' Postage · '+list(cargo)+'.')
    k.sent++;k.mail=null
    if(k.sent===3)c.mark('tinPost','Ran a travelling post under the table')
  }
  c.log('Home in '+s.turn+' whistles. Copy the tracks into a real patrol under Dog service.')
  k.run=null
}
function whistle(c,add){
  const k=c.f.kennel,r=k.run,s=r.now
  const pick=(key,label,hint,fn,group='Change the tune')=>add('tin'+key,label,{group,hint,hours:0},fn)
  function preview(id,label,cmd){
    const next=step(s,cmd)
    const win=next.passed&&next.wind>=0
    pick(id,label,[win?'Home!':'',summary(next),...next.notes].filter(Boolean).join(' '),()=>{
      r.code.push(cmd);r.now=next
      c.log([label+'.',...next.notes].join(' '))
      if(win)finish(c,s.id)
      else if(next.passed)next.passed=false
    },'Whistle')
  }
  if(s.wind>0&&s.turn<48){
    for(const [d,l] of Object.entries({N:'Up',W:'West',E:'East',S:'Down',Z:'Wait one beat'})){
      const cmd=command(r,d)
      preview(d,l+(s.pair&&r.flip&&['W','E'].includes(d)&&r.mode!=='brass'?' · Pepper '+(d==='W'?'east':'west'):''),cmd)
    }
    if(s.pair){
      for(const [mode,label] of Object.entries({both:'Call both',brass:'Call only Brass',pepper:'Call only Pepper'}))if(mode!==r.mode){
        pick(mode,label,'Free. The other dog waits where it is.',()=>{r.mode=mode;c.log(label+'.')})
      }
      pick('flip',r.flip?'Match directions':'Mirror east and west','Free. Pepper '+(r.flip?'follows Brass.':'turns the other way.'),()=>{r.flip=!r.flip;c.log('You roll the whistle between finger and thumb.')})
    }
    if(s.power){
      if(s.rat>=0)preview('cry','Bark the rat away · 1 charge','cry')
      if(s.pair&&s.dog[0]!==s.dog[1])preview('turn','Trade places · 1 charge','turn')
      if(s.dog.some(i=>i!==gate))preview('pull','Pull both leads home · 1 charge','pull')
    }
  }
  if(r.code.length)pick('undo','Undo one whistle','Free. Includes hazards, passengers and collar charges.',()=>{
    rewind(r);c.log('You wind back to '+summary(r.now)+'.')
  })
  pick('rules','How to read the streets','No whistle.',()=>c.log(rules))
  pick('quit','Call off this search','Free. No losses. Keep earlier tracks.',()=>{k.run=null;c.log('A sharp note and everyone stays put until next time.')})
}
const rules='One wind per whistle. Anyone found follows that dog until it returns to C1. Dogs can share squares. Brass moves first. A stone slides if there’s space behind it. Hold all plates at once with dogs or stones to open the bars. A rat follows the shortest path every even whistle and bites once for 3 wind. Steam costs 2 wind per dog on even whistles. One-use springs restore 4. A dry open room above blocks steam. Rails there add a one-use wind. Steam and rails are copied when the search starts. Up to 48 whistles. Undo is free.'

export function underText(f){
  const k=f.kennel
  if(f.page==='dogservice')return planText(f)
  if(f.page==='littleroads')return littleText(f)
  if(k.run)return title(body(k).id)+'\n\n'+describe(k.run)
  return [!k.done.length?'Rind puts her tin dog on its back. There’s a model of Smallbeer under each of its feet. In the first one a woman with a broom is tapping on the glass.':'Rind keeps both hills on the table now, one above and one below. Whistle walks leave the town watch where it is.',
    report(f),k.power?'Living collars · '+k.power+' charges per search.':'',
    k.sent?'Night post · '+k.sent+' parties delivered.':''].filter(Boolean).join('\n\n')
}
export function openKennel(c,add){
  const f=c.f
  add('kennel','Under the common table',{hours:0,group:'Households',hint:f.kennel?.run?'Resume the tin dogs’ search.':'Wind the tin dog. Find the village that went missing.'},()=>{
    f.kennel??={run:null,team:[null,null],slot:0,path:[gate],done:[],last:[],best:{},sent:0,mail:null,power:0}
    f.page='kennel'
    c.log('“Listen.” Rind raps twice on the table. There’s a long wait. Then two little knocks from below.')
  })
}
export function underActions(c,add){
  const f=c.f,k=f.kennel
  if(f.page==='dogservice'||f.page==='littleroads'){
    add('kennel','Back to the tin dogs',{hours:0},()=>{f.page='kennel';c.log('The dogs stand at attention.')})
    return f.page==='littleroads'?little(c,add):plan(c,add)
  }
  if(active(k))return whistle(c,add)
  const launch=id=>{
    const s=id==='mail'?k.mail:runs[id]
    const replay=k.done.includes(id)&&id!=='mail'
    add(won(id),title(id),{hours:replay?0:1,group:replay?'Try a shorter trail':'Under the table',
      hint:replay?'Best · '+k.best[id]+' whistles. Save new tracks.':id==='mail'?'Rescue postal passengers. Earn extra gate supplies for 15 whistles or less.':s.people+' · '+s.wind+' wind. '+s.text},()=>{
      if(id==='mail'&&!k.mail)k.mail=newLetter(c)
      k.run=prepare(c,id,k.mail)
      c.log((id==='mail'?k.mail:s).text)
      if(id==='key')c.log('Take Brass to both people and back to C1. Commands show the result before you move.')
    })
  }
  const next=order.find(id=>!k.done.includes(id))
  if(next)launch(next)
  else launch('mail')
  if(k.done.includes('key')){
    add('littleroads','The little High Street',{group:'Under the table',hours:0,hint:'Join rooms through the old village. Each family brings a new kind of connection.'},()=>{
      f.page='littleroads';k.ways??={};k.used??=[];k.laying=''
      c.log('Quince chalks a little door on the wall. Something pink comes through it. A finger, bigger than the house.')
    })
    add('dogservice','Dog service',{group:'Under the table',hours:0,hint:'Trace a real patrol. Dogs work on each watch.'},()=>{f.page='dogservice';c.log('A new board, the size of a window, with thirty-five little pins.')})
    if(k.done.includes('bolt')||k.power||c.done('vault:piece3'))launch('heart')
    if(!k.power){
      if(c.state.bag.reliquaryCollar){
        add('tinPair','Tune Nell’s living collars',{hours:0,group:'Under the table',hint:'Two charges each search. Keep the collars.'},()=>{
          k.power=2;c.log('Nell has tied the two ends of the cord together with a slip knot. On the underside it turns into a hand.')
        })
      }
      buy(c,add,'tinLocal','Fit a speaking collar','Under the table',c.done('vault:piece3')?{}:{salve:1,gears:1},'One charge per search. Bark, swap or recall. The Spare Arms can teach a second charge.',()=>{
        k.power=1;c.log('Rind winds a red ribbon round the speaking part. “So we’ll know which end is talking.”')
      })
    }else if(k.power===1&&c.state.bag.reliquaryCollar){
      add('tinPair','Join Nell’s second lead',{group:'Under the table',hours:0,hint:'Two charges each search.'},()=>{
        k.power=2;c.log('The two leads hum in harmony.')
      })
    }
  }
  for(const id of order)if(k.done.includes(id))launch(id)
  add('tinRules','Read Rind’s directions',{hours:0,group:'Under the table'},()=>c.log(rules))
}

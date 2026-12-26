// Enter the inn's back yard. All damage and positions are private to
// the race. Re-enter to resume or abandon the current running for free.
// blast:first, :bare, :silent, :disgrace, :answer, :all, :plank, :triple,
// :snap, :sign, :tie, :photo (win by exactly one length). Stake ids 0 nose, 1 wreck, 2 scandal, 3 quiet double.
// blastSeat, blastHorse, blastFlute, blastDuck and blastChain are prizes.
import {items,card,clothes,calling} from './blast/cast.mjs'
import {bets,resultScene,stretchScene,stretchActions} from './blast/tape.mjs'
import {roadScene,roadActions} from './blast/hill.mjs'
import {lunchScene,lunchActions} from './blast/lunch.mjs'
import {skyScene,skyActions} from './blast/sky.mjs'
import {remember,bag,apply} from './blast/physics.mjs'
import tests from './blast/replays.mjs'
const meals=[
 ['Last night’s egg',1,5,'A slim, pale egg. It goes straight through the middle of the bread, bounces off your knee and ends up in your mouth by a route you would rather not be asked to describe.'],
 ['Battered onions',4,4,'“Did you want a fork?” asks the cook. You would have liked time to get the paper off.'],
 ['Beans in a boot',7,3,'The cook beats the heel against the edge of the table until the beans come out. “There’s no charge for the boot,” he says. There bloody well isn’t.'],
 ['A light breakfast',5,2,'A clear soup followed by a fish boiled whole in cider, a venison pasty with a smaller pasty inside it, nine eggs, a boiled onion and an inch of mint leaf. A light breakfast. You have had heavier.']
]
const events={road:[roadScene,roadActions],lunch:[lunchScene,lunchActions],sky:[skyScene,skyActions],finish:[stretchScene,stretchActions]}
function start(c){
  const f=c.f,q=clothes(c),[,gas,v]=meals[f.meal]
  const r=f.race={
    stage:'road',runner:f.runner,bet:f.bet,row:0,lane:1,lead:-2,speed:v,air:0,gas,shame:0,broken:0,
    tip:0,guard:0,flat:0,boils:0,hits:0,caught:0,sky:[],bag:[],trade:'',dented:false,framed:0
  }
  f.confirm=false
  c.log('You get the door shut, the bolt across and a surprising amount of yourself through a hole meant for a smaller person. On the wall directly in front of your face are the words PULL HARD IN CASE OF EMERGENCY.\n\nThere is no question whatever that it is an emergency.')
  c.log('You pull.\n\nA man in a red coat taps twice on the roof and says, “Walk on.”\n\nThe privy goes clop.')
  if(q.mount){
    apply(c,{lead:3,speed:1})
    c.log('Outside there is an objection from your own mount ('+q.mount+'). Tied to the door handle, it has just been saddled by mistake. It gets away smartly, with your doorknob.')
  }
  if(f.meal===3){bag(r,'ham');bag(r,'melon');c.log('Two items on the breakfast tray have survived your assault. You put them away for later.')}
  c.log('Rollo Fit leans down from his mare Business. “You may be getting a little above yourself.” He snatches the chock from under your back wheel.\n\n“Oh,” he says as you draw level. “Fuck.”')
}
const place='blastYard'
function setup(c,add){
  const f=c.f
  const a=(id,label,hint,run,group='The Privy Stakes',opt={})=>add(id,label,{hours:0,hint,group,...opt},run)
  if(!f.agreed){
    a('stake','Ask what sort of a bet','Private wager. No stake out of your own pocket.',()=>{
      f.agreed=true;c.log('At the yard gate a jockey in bright yellow silk is betting a woman five sovereigns that he can make the run down Hill Street in less time than it takes the next person through the privy door to have a shit.\n\nThe woman looks over his shoulder. “I’ll take that,” she says. “But I want both of them to start from the top of the hill.”')
      c.log('They run you up there on the back of a dray. The privy has four wheels, a number on the door and an excellent view of a road which seems to have been built by tipping it out of a sack. Rollo is offering to buy you breakfast.')
    })
    return
  }
  if(f.dressing){
    for(const id of ['blastBoots','blastHat','blastFrock','blastMail']){
      const item=items[id]
      a('borrow'+id,'Take '+item.name,item.desc+' Equip in Equipment.',()=>{
        f.borrowed[id]=true;c.give(id);c.log('The dresser gives you the '+item.name+'. “If you get off, bring that back. If you don’t, do as you please.”')
      },'Borrow the colours',{disabled:f.borrowed[id]?'Already taken.':''})
    }
    a('ready','Return to the starting gate','',()=>{f.dressing=false;c.log('Rollo is sucking his cheeks in to get his cap on.')})
    return
  }
  meals.forEach(([name,gas,v,story],i)=>a('meal'+i,name,'Wind '+gas+', pace '+v+(i===3?', two projectiles.':'.'),()=>{
    f.meal=i;c.log(story)
  },'Breakfast · choose one'))
  bets.forEach(([name,hint],i)=>a('bet'+i,name+(f.wagers[i]?' · paid before':''),hint,()=>{
    f.bet=i;c.log('“'+name.toUpperCase()+'!” shouts the woman. Her friend wets a pencil. The horse looks round.')
  },'Your cut · choose one'))
  a('name','Name the privy','Up to 32 letters for the commentator to read out.',name=>{
    f.runner=name||'Vacant';c.log('The sign painter sets his little step up against the door. In inch-high gold letters it now reads '+f.runner+'.')
  },'The Privy Stakes',{input:{label:'Running name',initial:f.runner,limit:32}})
  a('clothes','Try the jockeys’ clothes','Four free pieces. Your real equipment affects the race.',()=>{f.dressing=true;c.log('Behind a piece of sacking are the clothes of the last four jockeys to come off the bend on the outside.')})
  a('rules','Read the form','Pressure, timing, rival and stakes.',()=>c.log('Race downhill for six beats. Pace above 4 gains ground. Change one lane per beat. Wind 8 blows away part of the privy and makes it jump. Flying objects land after you move. Make the horse catch them by changing lanes. Hold your nerve through lunch and aim for Rollo on the way down. On the last three bounds use the elastic before the tape.\n\nRacing uses its own clock. You can leave and resume, change clothes or take up a new profession mid-flight. Nothing really comes off you.'))
  a('start','Get in and shut the door',f.meal>=0&&f.bet>=0?f.runner+' · '+meals[f.meal][0]+' · '+bets[f.bet][0]+'.':'Choose one breakfast and one bet.',()=>start(c),'The Privy Stakes',{hours:1,disabled:f.meal<0?'Choose breakfast.':f.bet<0?'Choose your bet.':''})
}
function result(c,add){
  const f=c.f
  add('again','Race the same day again',{hours:0,hint:'Keeps trophies, bets won and records. Resets only this run.'},()=>{
    f.race=null;f.meal=-1;f.bet=-1;c.log('“Best of three,” says Rollo. You have lost count of how many times he has said that. The horse takes a long piss on his boot.')
  })
  add('ledger','Read the last five results',{hours:0},()=>c.log(f.results.map(x=>x.runner+' · '+bets[x.bet][0]+(x.won?' paid':' lost')+' · margin '+x.margin+' · hits '+x.hits+' · scandal '+x.shame+' · '+x.prize+' coin').join('\n')))
}
export default {
  id:'blast',title:'The Privy Stakes',guide:{at:'inn',text:'Behind the Fox and Firkin, a jockey is betting he can ride down the hill faster than you can finish on the privy.'},
  places:{blastYard:{name:'Behind the Firkin · The Privy Stakes',links:['inn'],desc:c=>!c.f.race?'There is a queue for the privy and something of a dispute about why it needs four wheels. Up the road a jockey the colour of a poached egg is shortening a horse’s name with a paintbrush.':'The running of '+c.f.race.runner+' against Rollo Fit on Business. All bets stand.'}},
  items,
  needs:['path'],
  init:()=>({race:null,agreed:false,dressing:false,meal:-1,bet:-1,runner:'Vacant',wagers:bets.map(()=>false),best:-100,worst:0,runs:0,wins:0,borrowed:{},results:[],confirm:false}),
  scene(c){
    if(c.at!==place)return
    const f=c.f,r=f.race
    if(!r)return f.agreed?'Privy: '+f.runner+' · '+(meals[f.meal]?.[0]||'no breakfast')+' · '+(bets[f.bet]?.[0]||'no bet')+'. '+card(c)+' '+calling(c)[0]+' trick: '+calling(c)[1]+'.':'A man at the head of the queue has been holding the same position for so long that his knees have gone white.'
    if(r.stage==='result')return resultScene(c)
    const score=r.bet===3&&r.stage!=='finish'?'\n\nSporting double · hits '+r.hits+'/2'+(r.hush?' · lost at lunch.':r.stage==='sky'?' · silent lunch.':'.'):''
    return events[r.stage][0](c)+score+(r.stage==='sky'||r.stage==='finish'?'\n\n'+remember(c):'')
  },
  actions(c,add){
    if(c.at!==place)return
    const f=c.f,r=f.race
    if(!r)return setup(c,add)
    if(r.stage==='result')return result(c,add)
    if(f.confirm){
      add('abandon','Give up this running',{hours:0,hint:'No race purse. Keep trophies and past results.'},()=>{
        f.race=null;f.confirm=false;c.log('You put both hands out and catch hold of the scenery. Rollo gallops past backwards. He insists it was all perfectly legal.')
      })
      add('resume','Stay on the seat',{hours:0},()=>{f.confirm=false;c.log('You settle back in. Somebody applauds.')})
      return
    }
    events[r.stage][1](c,add)
    add('quit','Ask to get off',{group:'The Privy Stakes',hours:0,hint:'Confirm before abandoning. Ordinary travel pauses the action instead.'},()=>{
      f.confirm=true;c.log('“Are you quite sure?” says a man in the crowd who evidently stands to lose a good deal of money.')
    })
  },
  journal(c){
    const r=c.f.race
    if(r&&r.stage!=='result')return 'The Privy Stakes are still running behind the Fox and Firkin. Your bet: '+bets[r.bet][0]+'.'
  },
  tests
}

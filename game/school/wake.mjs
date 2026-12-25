import {year,report,slip,pencil,erase} from './common.mjs'

// A small, open-hand game of exact tricks. The officiant always leads.
// A false start changes the order in which suits are exhausted.
const papers=[
  {name:'A tinker with two families',hand:'R7 R2 W5 W1',lead:'R4 W3 R5 W7',target:2,win:0,lose:1,
    start:'There are two first rows in the chapel, one on either side. “Make a big noise at the door,” says Uncle Bell. “And for heaven’s sake let the second widow have her little speech.”',
    end:'At the graveside the widows take an end each and lower the box very gently. They both seem to know the other’s name.'},
  {name:'The last horse in Lorn',hand:'R6 W2 W7 B5 B1',lead:'W5 R4 B3 W3 R7',target:3,win:4,lose:2,
    start:'A requisition has come in for four hundredweight of grief, payable in oats. “Leave a pause for the groom and drown out the mayor at the end.”',
    end:'Something about the way the groom tidies the mane makes the laugh catch in your throat. The mayor speaks. Nobody hears him.'},
  {name:'A very popular tyrant',hand:'R1 R6 W7 B3 B6 W4',lead:'R3 W6 W2 B7 R7 R4',target:3,win:3,lose:4,
    start:'The coffin stands upright on the steps to give the impression of a crowd. “Drown out the reading of the will. Let the cook have her say.”',
    end:'The cook recites the names of the missing. Five minutes in, Uncle Bell is helping her turn the pages.'}
]
const suits={R:'Rose',W:'Willow',B:'Bell'}
const card=k=>suits[k[0]]+' '+k[1]
const cards=a=>a.map(card).join(' • ')
const trump=k=>k[0]==='B'
const wins=(k,l)=>k[0]===l[0]?k[1]>l[1]:trump(k)
const earned=(g,b)=>Number(g.taken===b.target)*(1+Number(g.outcomes.includes(b.win))+Number(!g.outcomes.includes(b.lose)))
const assessment=(b,id)=>id===b.win?'take':id===b.lose?'yield':''
const cue=(g,b,i)=>card(g.lead[i])+(assessment(b,i)?' ('+assessment(b,i)+')':'')
const missed=[
  ['The first widow has to call the mourners in from the road herself.','Under the noise of your lament the other widow folds up her speech. She tucks it between the handles of the coffin.'],
  ['The mayor gets through all fourteen verses of a poem he wrote about the horse.','When the groom tries to speak, your bell drowns him out. He lays a sugar lump on the lid.'],
  ['The clerk reads the will aloud. At the third bequest a man slips out to change the locks.','You are still wailing when the cook reaches the lectern. She tears the list into strips and hands one to each person in the front row.']
]
function result(g,b){
  const [quiet,loud]=missed[papers.indexOf(b)]
  return [g.outcomes.includes(b.win)?'':quiet,g.outcomes.includes(b.lose)?loud:''].filter(Boolean).join(' ')||b.end
}
export const wake={
  notes:'Exact tricks with open cards. Follow suit, bells trump. Lead the mourners the prescribed number of times. You may exchange two consecutive cues once.',
  start(c){
    const b=papers[year(c.f)-1]
    c.log('Uncle Bell chalks three symbols on the lid. Rose for passion, willow for dignity, bell for the intervention of a professional.\n\n'+b.start)
    return {kind:'wake',lead:b.lead.split(' '),hand:b.hand.split(' '),taken:0,next:0,outcomes:[],swap:true}
  },
  scene(f,g){
    const b=papers[year(f)-1]
    return b.name+' • Taken '+g.taken+' • Need exactly '+b.target+'\nCurrent lead • '+cue(g,b,g.next)+'\nThen • '+(g.lead.slice(g.next+1).map((_,i)=>cue(g,b,g.next+i+1)).join(' → ')||'end')+'\nYour hand • '+cards(g.hand)+'\n\nFollow suit if able. Higher of that suit wins. Any bell beats another suit. Take exactly '+b.target+' tricks to pass. For bonus stars, take trick '+(b.win+1)+' and yield trick '+(b.lose+1)+'.'+(g.swap?' Swap this lead with the next once. Bonuses stay on their trick numbers.':'')
  },
  actions(c,add,g){
    const b=papers[year(c.f)-1],i=g.next,l=g.lead[i],follow=g.hand.some(k=>k[0]===l[0])
    if(g.swap&&g.hand.length>1)add('swap','Exchange the next two leads',{hours:0,hint:'Face '+card(g.lead[i+1])+' now, then '+card(l)+'.',group:'False start'},()=>{
      pencil(g)
      g.lead[i]=g.lead[i+1];g.lead[i+1]=l;g.swap=false
      c.log('A little fit of coughing. The procession reforms in a different order.')
    })
    for(const k of g.hand) {
      const w=wins(k,l)
      add('cry'+k,card(k),{hours:0,hint:w?'Take this trick.':'Yield this trick.',disabled:follow&&k[0]!==l[0]?'Follow '+suits[l[0]]+'.':'',group:'Mourning cards'},()=>{
        pencil(g)
        g.hand.splice(g.hand.indexOf(k),1);g.next++
        if(w){g.taken++;g.outcomes.push(i)}
        c.log(card(l)+' against '+card(k)+'. '+(w?{B:'A measured tolling spreads over the rooftops.',R:'Your howl brings two ushers at a run.',W:'Your silent tears carry the day.'}[k[0]]:'You dab at the corners of your eyes. The family takes the lead.'))
        if(g.hand.length)return
        const points=earned(g,b)
        report(c,points,(points?result(g,b):g.taken>b.target?'“Give them a moment to speak.” Uncle Bell takes your arm and walks you round the block.':'A long silence. A baby begins to cry in the next street. “Someone at least,” says Bell.')+' You took '+g.taken+' of the required '+b.target+'.')
        if(points===3)slip(c,'book','The same six surnames occur over and over as mourners at public executions. Uncle Bell signs your copy. “And they’re always paid by the families of the judges.”')
      })
    }
    erase(c,add,g)
  }
}

// Invitations are independent. Visits pause on leaving the named public place.
// Chosen school is permanent per partner and follows them into the relay.
import {partners} from './program.mjs'

const visits={
  sedge:{at:'high',where:'the Windward Steps',title:'Turn the piano over',
    ask:'“You know the porters on the Blue Stair? When I was little I used to go up and take the light end. You never see the light end. It’s the other one.”\n\nSedge is on a job at the foot of the Stair. The customer wants to hear her piano one last time before it goes up to the moon. The piano is upside down.',
    scene:'A grand piano hangs in a sling, legs in the sky. To turn it over you have to lift both ends to the beam at 6. Let the difference exceed two and a little heap of ivory will come out of one end.',
    done:'The lid flaps open. Out fall a sevenpenny piece, two music lessons from a hundred years ago and, very softly, a chord. From the customer a great sniff of satisfaction. “Grand.”\n\nSedge stays up on the beam a minute longer than necessary. “They always give me the heavy end. You lifted me.”',
    paths:[
      ['flight','Offer to be her base','You practise with a sawdust sack half full, then full to bursting. On the last run Sedge climbs into the sack and you carry her three times round the room, both hiccuping with laughter.'],
      ['hook','Ask her to teach you rigging','She puts a line into your hands. You learn to read her end of it in the dark. At Christmas she sends you a knot tied in a piece of string. It says, quite distinctly, “Well?”']
    ]
  },
  jory:{at:'red',where:'Kettle Country',title:'Light a family photograph',
    ask:'Jory’s mother keeps a sheet of burnished tin on the wall at home. Hold it up to a red light and their whole family stands in it, right back to the year of the first steam pit. “Every time she strikes a match it gets bigger. On Sunday she saw the hangman.”',
    scene:'Five family groups stare into the camera. Only the first, middle and last families have agreed to sit. Each shutter reverses the light on its own pane and its immediate neighbours. The ends do not wrap.',
    done:'The two middle aunts who hate the camera are climbing out of a window on the dark side. On the bright side a gentleman in a velvet hood takes his place between the cousins. Uncle Jimmy. Well, he had a trade like anybody else.\n\nJory’s mother asks if she might see you both skate with the lamps turned down.',
    paths:[
      ['glass','Teach Jory to follow reflections','There’s just a spill of light from the kitchen. Jory’s shadow keeps pace with yours. In the stands a woman in a fox stole moves her hands as if she were playing you on a piano.'],
      ['wire','Wire a bell to his ankle','He has to walk home with it still on, to the great joy of the cats. A week later he gives you another, in the same key. You can hear a change of edge clear across the pond.']
    ]
  },
  tal:{at:'frost',where:'the Pale Reach',title:'Stand second for Tal',
    ask:'“There’s a girl coming up on the post. In the old days we’d have gone at each other with glass knives. I’d like you there if things get out of hand.”\n\nShe stops at the door, looking tired. “Midge. My daughter.”',
    scene:'Midge has come for the silver knife, with which the first skin of ice is tested every winter. Tal taught her the work. At the election last winter Tal spoke against her. Neither has said another word to the other since.',
    paths:[
      ['knife','Let Midge make the first cut','Tal passes the knife flat across her palms. Midge leans over the edge, makes a little red hole in the ice and listens to it like a doctor listening for a heart. “About a week yet, Mum.”'],
      ['spring','Hang the knife on the public rail','After tea two apprentices come for the knife. By suppertime every woman on the Reach knows how thick the ice is. Tal and Midge are still at the table, comparing the prices on the old menus.']
    ]
  }
}
export const skills={
  flight:'Lifts cost no extra push with Sedge.',
  hook:'Each catch with Sedge restores a call (max 4).',
  glass:'Each mirror with Jory restores 1 push.',
  wire:'Start with two extra calls when Jory opens.',
  knife:'Passes with Tal earn 2 extra marks.',
  spring:'Each pass with Tal restores 1 push.'
}
export const getSkill=(f,k)=>f.path[k]||''
const visitKey=c=>Object.keys(visits).find(k=>visits[k].at===c.at&&c.f.visits[k]&&!c.f.path[k])
export function lead(f){
  return Object.keys(visits).filter(k=>f.invited[k]&&!f.path[k]).map(k=>
    f.visits[k]?partners[k].name+' at '+visits[k].where:'Talk to '+partners[k].name+' at Cutwater').join(' · ')
}
const initial=k=>k==='sedge'?{a:0,b:0}:k==='jory'?{lamps:'11000'}:{heard:[]}
const lights=s=>s.split('').map((x,i)=>x==='1'?i+1:0).filter(Boolean).join(', ')||'none'
const change=(s,j)=>s.split('').map((x,i)=>Math.abs(i-j)<=1?String(1-Number(x)):x).join('')
function talText(v){
  if(v.ready)return 'They turn to you. Who should test the ice now?'
  return 'Ask about two things before tea. '+v.heard.length+'/2 heard.'
}
export function visitText(c){
  const k=visitKey(c)
  if(!k)return
  const v=c.f.visits[k],m=visits[k]
  return partners[k].name+' · '+(v.ready?(k==='tal'?talText(v):'Choose a permanent skating style.') :
    m.scene+'\n'+(k==='sedge'?'Bass '+v.a+'/6 · Treble '+v.b+'/6.':k==='jory'?'Lit · '+lights(v.lamps)+' → want 1, 3, 5.':talText(v)))
}
function crane(c,add,v,group){
  const moves=[['bass','Raise bass',3,0],['treble','Raise treble',0,2],['lower','Lower both',-1,-1]]
  if(c.trait('haul')>=2||c.state.bag.cragLace||c.has('rope'))moves.push(['tow','Haul in tandem',2,2])
  for(const [id,label,a,b] of moves){
    const l=v.a+a,r=v.b+b
    add(id,label+' → '+l+', '+r,{group,hours:0,disabled:l<0||r<0?'At the floor':l>6||r>6?'Above the beam':Math.abs(l-r)>2?'Too steep':''},()=>{
      v.a=l;v.b=r
      if(l===6&&r===6){v.ready=true;c.log(visits.sedge.done)}
      else c.log(a<0?'The piano settles with a little sigh.':l<r?'A coin rolls into the bass.':'A coin rattles about under the hammers.')
    })
  }
}
function lantern(c,add,v,group){
  for(let i=0;i<5;i++){
    const s=change(v.lamps,i)
    add('pane'+(i+1),'Turn shutter '+(i+1),{group,hours:0,hint:'Leaves lit · '+lights(s)+'.'},()=>{
      v.lamps=s
      if(v.lamps==='10101'){v.ready=true;c.log(visits.jory.done)}
      else c.log(['Grandfather sits down.','A pair of white gloves applauds.','Somebody runs round the back to be in the picture twice.','The aunts change hats.','A hound lifts its head.'][i])
    })
  }
  if(c.rank('craft')+c.trait('focus')>=4||c.state.bag.winterSun)add('hood','Fit three hoods over the lamps',{group,hint:'Use your craft or the small hard sun to pick out the sitters directly.'},()=>{
    v.ready=true;v.lamps='10101';c.log(visits.jory.done)
  })
}
function tea(c,add,v,group){
  const questions=[
    ['vote','Ask about the vote','“I wanted her to go further than this,” says Tal.\n\n“You meant Lorn. You wanted me at the opera doing a drunk on a patch of soap.”\n\nTal puts down the sugar tongs. “Quite good money for a drunk.”'],
    ['test','Why a silver knife?','“Blood in the ice,” Midge says. “Any old blade will tell you how thick it is. Silver tells you when there’s someone underneath. My mother taught me never to cut a hole until I had a hand to pull through it.”'],
    ['price','Ask what the club pays','“The winter’s keep, a pair of boots, a room with a window looking out over the ice. It was enough to bring up a child.”\n\n“Two,” Tal says, so quietly that you both lean forward. “There were two rooms.”'],
    ['guild','Ask about the men with the saw','The Adventurers’ Guild tried to take a whole night out of the ice. Tal turned out the club with long knives. “Wouldn’t have stopped them if I’d known it was their house. I thought it was ours.”']
  ]
  for(const [id,label,text] of questions)if(!v.heard.includes(id))add(id,label,{group,hours:0},()=>{
    v.heard.push(id);c.log(text)
    if(v.heard.length===2){
      v.ready=true
      c.log('The tea comes. Midge puts another cup out for Tal, no milk. “If it’s only you that knows how to do it, who gets to tell you when you’re wrong?”')
    }
  })
}
export function visitsAt(c,add){
  const f=c.f,k=visitKey(c)
  if(!k)return
  const v=f.visits[k],group=partners[k].name+' · '+visits[k].title
  if(!v.ready){
    if(k==='sedge')crane(c,add,v,group)
    if(k==='jory')lantern(c,add,v,group)
    if(k==='tal')tea(c,add,v,group)
    else add('reset','Start the job again',{group,hours:0},()=>{f.visits[k]=initial(k);c.log('Back to the beginning.')})
    return
  }
  for(const [id,label,text] of visits[k].paths)add(id,label,{group,hint:'Permanent. '+skills[id]+' Also earn one extra starting call as a pair.'},()=>{
    f.path[k]=id;delete f.visits[k]
    c.mark(k,'Became a regular partner of '+partners[k].name);c.xp('heart',2)
    c.log(text+'\n\n'+skills[id])
  })
}
export function invitations(c,add){
  const f=c.f
  for(const k of Object.keys(visits))if(f.invited[k]&&!f.path[k]&&!f.visits[k]){
    const m=visits[k]
    add('ask'+k,'Talk to '+partners[k].name,{hours:0,group:'Off the ice',hint:m.title+' at '+m.where+'. Leave and return freely.'},()=>{
      f.visits[k]=initial(k);c.log(m.ask+'\n\nMeet at '+m.where+'.')
    })
  }
}

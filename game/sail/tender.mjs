// A real launch, independent of the paper trials. A compass leg advances
// the little boat once, even if the voyage takes several hours. An exchange
// or other shortcut never advances it. No effects until explicitly rigged.
import {compass} from './packet.mjs'
const mail={E3:'sailTin',D2:'sailWrap',E5:'sailPatch',B1:'sailFlare',C4:'sailMug',A3:'bread',A5:'sailTackle'}
export const tender=()=>({menu:false,rig:false,at:'',strip:'',pos:0,load:'',days:{},lines:[],pull:0})
const marks=[
  ['E2','D3','Small voice','Start together at E3. Give the launch W and sail north.'],
  ['E5','B2','Light without oil','Start together at C4. Give the launch WNN and sail east, east, south.'],
  ['D2','A2','Pear blossom','Start at D2. Give her WWW and sail a four-leg square back to Down. She waits at the end.'],
  ['A5','C5','Letter for a swimmer','Start at C4. Send her south. Take the long way west to the Anchorage.'],
  ['A1','D4','The diving room','Start at C3. Two steps for her, four for you.']
]
const waiting=t=>marks.filter((m,i)=>!t.lines.includes(i)&&(i===0||t.lines.includes(0))&&(i!==4||t.lines.length===4))
const ready=(f,m)=>f.p===m[0]&&f.tender.at===m[1]
const pending=f=>waiting(f.tender).find(m=>ready(f,m))
const lists=t=>waiting(t).map(m=>m[0]+' / '+m[1]).join(' · ')
const title=t=>'Little Magpie at '+t.at+(t.load?' with mail':'')+' · '+(t.strip.slice(t.pos)||'holding')
function step(p,d){
  const i=compass.indexOf(d)
  if(i<0)return p
  const a=p.charCodeAt(0)+[0,1,0,-1][i],b=+p[1]+[-1,0,1,0][i]
  return a<65||a>69||b===0||b===6?p:String.fromCharCode(a)+b
}
const ahead=t=>step(t.at,t.strip[t.pos]||'.')
export function tenderHint(f,p){
  const t=f.tender
  if(!t.rig)return ''
  const q=ahead(t)
  return ' Little boat → '+q+(q===p?' (meet)':waiting(t).some(m=>m[0]===p&&m[1]===q)?' (bearing!)':'')+'.'
}
export function tenderLine(f){
  const t=f.tender
  return t.rig?'\n'+title(t)+(pending(f)?' · take a bearing':lists(t)?' · seek ship / launch '+lists(t):' · line '+t.pull+'/3')+'.':''
}
// Settle parcels and baths on arrival day, including passages over midnight.
export function tenderAfter(c){
  const f=c.f,t=f.tender
  if(!t.collect)return
  delete t.collect
  if(!t.rig)return
  if(t.at===f.p){
    if(t.house==='salon'&&t.bath!==c.day&&c.hp<c.maxHp){
      t.bath=c.day;c.heal(4)
      c.log('The bath rides in the wake, leaking a little steam and smelling of apples. You go in up to your ears.')
    }
    if(t.load){
      c.give(t.load)
      c.log('The little launch comes alongside with '+c.item(t.load).name.toLowerCase()+' under her seat.')
      t.load=''
    }
    return
  }
  if(f.post.best[t.at]&&!t.load&&t.days[t.at]!==c.day){
    t.days[t.at]=c.day
    t.load=mail[t.at]
    c.log('The packet hands at '+t.at+' load '+c.item(t.load).name.toLowerCase()+'. Meet the launch to collect it.')
  }
}
export function tenderArrival(c,leg){
  const f=c.f,t=f.tender
  if(!t.rig)return
  if(leg){
    t.at=ahead(t)
    if(t.pos<t.strip.length)t.pos++
    t.pull=Math.min(3,t.pull+1)
  }
  t.collect=true
  if(pending(f))c.log('A wire comes taut between your two boats. Open the little launch controls to take a bearing.')
}
const outcome=(f,i)=>{
  if(i===0)return 'A white line appears on the sea between you. You put an ear to it. “Is she with you? The woman with my name?” Mrs Hay, at the other end, is standing on her back legs. In very small letters on her pilot coat, something you never noticed before. MRS HAY, COPY.'
  if(i===1)return f.verdict==='public'?'The old reserve come to attention as the line rises. From down there a woman reads the list of those the navy never paid. It is a very long list, but not one of the names is new to you. She laughs when she hears that the families got the money.':'sealed'===f.verdict?'The voice below the line starts reading out the very names that went into the fire. When you tell her how much you got for them she stops for a long while. Then she starts again, from the beginning.':'A woman reads out names and amounts. When she finishes she says, “The other copy’s in the pay chest. Do you think anybody’s ever going to open it?”'
  if(i===2)return f.end==='escape'?'“The noise has stopped,” says the woman under water. “It used to be like a child at the door.” A pear blossom goes south on the surface, another north on the wire.':f.end==='orchard'?'Every time the pump goes round, conversation on the wire becomes impossible. In the interval between two strokes you hear the woman below tell somebody, “We’ll have to learn to sleep with it.”':f.end==='accord'?'Two great faces rise to the wire. “Call those twins?” asks the woman under water. “One of them’s three days older. I was there.”':'“Do you ever hear her calling up there? Sometimes I stay up and talk to her until the keeper lights his lamp.” There’s a deep note in the wire long after the voice stops.'
  if(i===3)return 'A shirt sleeve comes up dripping. In a pocket, a letter. “Dear Mirren Hay. The company regrets your loss at sea. A copy of your best habits will be made available to your family.” At the bottom is the cost of the mouse.'
  return 'The five white lines break the surface, bringing up a diving room on their backs. On the top step a woman in a pilot coat, rinsing a comb. She’s been down there for thirty years. In the crook of one arm she has a towel, in the other a mouse of flesh and blood. “Boll sent you? Do tell her we’re even.”'
}
export function deskText(c){
  const f=c.f,t=f.tender
  let p=t.at
  const path=[...t.strip.slice(t.pos)].map(d=>p=step(p,d))
  return 'Magpie '+f.p+' · '+title(t)+'.\n'+(path.length?'Next · '+path.join(' → ')+'. ':'')+(t.load?'Carrying '+c.item(t.load).name+'. ':'')+'You move the launch one square with each compass leg.\n'+
    (lists(t)?'Bearings · ship / launch · '+lists(t)+'.':'All five lines up.')+(t.lines.length>=3?' Exchange line '+t.pull+'/3.':'')
}
export function tenderEntry(c,add){
  const f=c.f,t=f.tender
  if(!f.post.best.E3)return
  if(!t.rig&&!mail[f.p])return
  add('tender',t.rig?'Little launch · '+t.at:'Rig the Little Magpie',{group:'On deck',hours:0,hint:t.rig?'Cut a course, read a bearing or recover the launch.':'A second boat that sails when you do. Find a voice beneath the sea.'},()=>{
    if(!t.rig){
      t.rig=true;t.at=f.p;t.strip='';t.pos=0;t.pull=0
      c.log('Boll sets a copy of the Magpie on the water. Mrs Hay climbs aboard. “Give her a course. At Shingle Bay, send her west while you go north. There’s someone calling from under the sea.”')
    }else c.log('You bring the launch into the little round window of your glass.')
    t.menu=true
  })
}
function bearing(c,m){
  const f=c.f,t=f.tender,i=marks.indexOf(m)
  t.lines.push(i)
  c.give('coin',4);c.xp('lore',2)
  c.log(outcome(f,i))
  if(i===0)c.mark('voice','Heard the voice below the packet lines')
  if(t.lines.length===3){
    c.mark('swap','Strung the sea with exchange lines')
    c.log('Three lines make a sling. With three strokes on the reel you can trade places with the little boat in an hour, even on the open sea.')
  }
  if(i===4)c.mark('mirren','Brought up Mirren Hay’s diving room')
}
function home(c){
  const f=c.f,t=f.tender
  t.at=f.p;t.strip='';t.pos=0
  t.collect=true
}
export function desk(c,add,arrive){
  const f=c.f,t=f.tender,m=pending(f),group='Side by side'
  if(m)add('takeBearing','Take a bearing · '+m[2],{group},()=>bearing(c,m))
  if(t.lines.length===5&&!t.house)for(const [id,name,hint,text] of [
    ['pilots','Open Mirren’s school','Teach the launch to answer new courses at any distance.','Boll and Mirren stand at opposite ends of the little room correcting each other. The mice watch their feet. By lunchtime every single one of them knows the new signals.'],
    ['salon','Make the room a travelling bath','A meeting with the launch heals four once each day, including when reeled in.','First in the water are two old ladies in pilot coats. At the rail their two mice keep watch on a line of boots. After that there is a queue all the way up the steps.']
  ])add('house'+id,name,{group:'A permanent home',hint},()=>{t.house=id;c.mark('home'+id,name);c.log(text)})
  const writing=t.at===f.p||t.house==='pilots'
  if(writing)add('plot','Write a course',{group,hours:0,input:{label:'Up to 12 strokes · N E S W or . to wait',initial:t.strip.slice(t.pos)||'.',limit:24},hint:'A fresh strip replaces the old one. At the end the launch holds.'},raw=>{
    const s=(raw||'.').toUpperCase().replace(/\s/g,'')
    if(!/^[NESW.]{1,12}$/.test(s)){c.log('Use one to twelve N E S W or dot strokes. The old strip stays in.');return}
    t.strip=s;t.pos=0;c.log('The drum clicks into place. Check her path before you sail.')
  })
  if(t.at!==f.p){
    add('reelLaunch','Reel the launch aboard',{group,hours:2,hint:'Collect any parcel. Clear her orders.'},()=>{home(c);c.log('A half-pint wake runs up the side of the ship.')})
    if(t.lines.length>=3){
      add('changeEnds','Exchange positions · '+t.at,{group,disabled:f.towline?'End the tow first.':!f.water?'Need one water.':t.pull<3?'Sail '+(3-t.pull)+' compass legs first.':'',hint:'Use one water and three strokes of line. Safe, with freight. Keeps her orders.'},()=>{
        const p=t.at
        t.at=f.p;t.pull=0;t.menu=false;f.water--
        c.log('Both boats rise, hang together in the air like scales in a jeweller’s shop, and drop.')
        arrive(c,p)
      })
    }
  }
  if(lists(t))add('bearings','Read Boll’s sailing directions',{group,hours:0},()=>c.log(waiting(t).map(m=>m[0]+' / '+m[1]+' · '+m[3]).join('\n')))
  add('tenderHelp','Check launch rules',{group,hours:0},()=>c.log('Program the launch beside your own ship. Each ordinary sailing leg advances her strip one command. A dot waits. Edges block. She ignores reefs and squalls. Shortcuts leave her in place.\n\nShe can pick up one parcel when alone at a licensed port, once per port a day. Meet or reel in to collect. For a bearing, put the Magpie in the first square and her in the second, then take a reading here. Three bearings open exchanges.'))
  if(t.at===f.p)add('stowLaunch','Stow the little boat',{group,hours:0,hint:'Clear orders and line tension. Keep all bearings.'},()=>{
    t.rig=t.menu=false;c.log('Mrs Hay has a bunk in the captain’s locker.')
  })
  add('tenderOut','Return to the helm',{group,hours:0},()=>{t.menu=false;c.log('You take the wheel.')})
}

import {active,begin,cancel,feeds,finish,give,hasTool,known,pack,rank,trained,weatherFor} from './bench.mjs'

// Each turn of the tide shifts the fish among five named reaches. The
// school positions are a function of the hour, not of the order of menus.
const reaches=['Stairs','Alder roots','Long shingle','Deep pot','Old chain']
const species=['fish','corePerch','coreEel','coreBream']
const tackle=['crumb','fly','bottom line','float']
const rim=i=>(i+5)%5
const entries=[0,1,2,3,4]
const tide=h=>['flood','high','ebb','low'][Math.floor(h/3)%4]
const sun=h=>h%24>=6&&h%24<18
function waters(c,h) {
  const w=weatherFor(c,'fish',h)
  const dir=h%12<6?1:-1
  const step=rim(h%12<6?h%6:5-h%6)
  const pool=Array(5).fill(0)
  const eel=(sun(h)&&!w.wet)?1:2
  for (const [offset,k] of [[0,3],[1,1],[3,eel],[4,w.fog||w.wet?2:0]]) pool[rim(step+offset)]=k
  return {pool,dir,step,w}
}
function at(c,i,h) {
  const f=c.f
  return f.shallows[i]>h?0:waters(c,h).pool[i]
}
const icon=(c,k)=>c.item(species[k]).name
const catchAt=(c,i,h)=>icon(c,at(c,i,h))
function line(c,h) {
  return tide(h)+' · '+entries.map(i=>reaches[i]+' — '+catchAt(c,i,h)).join(', ')
}
const sight=c=>c.trait('sight')||rank(c,'fish')>=3||c.has('coreMap')
const reach=c=>hasTool(c,'fish')||c.trait('sail')>=2?2:1
function creel(q) {
  const pay={}
  for (const n of q.caught) pay[species[n]]=(pay[species[n]]||0)+1
  return pay
}
function placed(c) {
  const net=c.f.riverNet
  if (!net) return ''
  return 'Net at '+reaches[net.i]+' · '+(net.at>c.hour?'lift in '+(net.at-c.hour)+' h.':'ready to lift.')
}
export function riverScene(c) {
  const q=active(c,'fish')
  const fields=[line(c,c.hour)]
  if (q) fields.push('Boat · '+reaches[q.boat]+' · rig · '+tackle[q.hook]+' · '+q.hours+' hours left. Creel · '+(pack(c,creel(q))||'empty')+'.')
  else fields.push('The current turns twice in twelve hours. A heavy catch clears a reach for six hours. Light fishing always yields ordinary fish. Pair a fly with perch, bottom line with eel or float with bream.')
  if (sight(c)) fields.push('Next hour · '+line(c,c.hour+1))
  if (q) fields.push('Catch two different special fish for first quality. You can row and cast in one hour. Change tackle freely.')
  fields.push(placed(c))
  return fields.filter(Boolean).join('\n')
}
function launch(c,bait) {
  const w=weatherFor(c,'fish')
  const loss=w.storm&&c.trait('rain')===0?1:0
  const hours=3+Number(trained(c,'fish'))+Number(bait)-loss
  begin(c,'fish',{boat:0,hook:1,caught:[],hours,release:false},
    'The old ferry boat goes round on its painter until you step in at the stern. '+hours+' hours until the next crew needs her.'+(loss?' The storm takes an hour of the hire. A waterproof coat would spare it.':''))
}
function netActions(c,add) {
  const f=c.f,n=f.riverNet,group='Set net'
  if (!n) {
    if (c.has('coreNet')) {
      for (const i of [1,3,4]) {
        const haul=Array.from({length:3},(_,j)=>at(c,i,c.hour+j*2+1))
        const pay=creel({caught:haul})
        add('river:set'+i,'Set the net at '+reaches[i],{group,cost:{coreNet:1},
          hint:'Six hours, three fish. '+(sight(c)?'Expected · '+pack(c,pay)+'. ':'')+'The gear stays in the water until you lift it.'},()=>{
          f.riverNet={i,at:c.hour+6,pay}
          f.shallows[i]=c.hour+8
          c.log('You tie the corks in a line under the bank, leaving a broad gap for the upstream run.')
        })
      }
    }
  } else add('river:lift','Lift the set net',{group,disabled:c.hour<n.at?'Wait '+(n.at-c.hour)+' h.':'',hint:'Recover the catch and one bundle of tow.'},()=>{
    give(c,n.pay)
    c.give('coreTow')
    c.xp('wild',2)
    f.riverNet=null
    c.log('You lift the first cork and the rest come after, each slower and heavier than the last. You salvage the tow and take '+pack(c,n.pay)+'.')
  })
}
export function riverActions(c,add) {
  const q=active(c,'fish'),group='Small boat'
  if (!q) {
    netActions(c,add)
    add('river:out','Take the ferry skiff',{group,hours:0,hint:'Three casts. Wild 3 or two shifts fishing add another. Storms shorten the trip without rain gear.'},()=>launch(c,false))
    for (const k of feeds(c,add,'coreCake',['bait','insect'],2)) if (c.has(k)) {
      add('river:bait'+k,'Take '+c.item(k).name.toLowerCase()+' for bait',{group,cost:{[k]:1},hours:0,hint:'One extra cast this trip.'},()=>launch(c,true))
    }
    return
  }
  const kinds=new Set(q.caught.filter(Boolean)),prime=kinds.size>=2
  if (q.hours) {
    for (let m=1;m<=3;m++) if (m!==q.hook) add('river:rig'+m,'Rig '+tackle[m]+' for '+icon(c,m),{group:'Tackle',hours:0},()=>{
      q.hook=m
      c.log('You reel in hand over hand and change to the '+tackle[m]+'.')
    })
    for (let step=-reach(c);step<=reach(c);step++) {
      const i=rim(q.boat+step),n=at(c,i,c.hour),k=n===q.hook?n:0
      add('river:cast'+i,'Cast at '+reaches[i],{group:'Row and cast',
        hint:'Land '+icon(c,k)+'.'+(k?' Six hours for the shoal to return.':n?' Rig '+tackle[n]+' for '+icon(c,n)+'.':'')},()=>{
        q.boat=i
        q.hours--
        q.caught.push(k)
        if (k) c.f.shallows[i]=c.hour+(known(c,'fish')==='left'?3:6)
        c.log([
          'A little silver fish darts in under the float. The other fish hardly seem to notice.',
          'Red fins flash under the boat. You feel the first tug in your elbow.',
          'The line snakes away into the dark. When you lift the basket the whole of the river seems to come with it.',
          'The broad fish turns edge on and for a moment the line goes quite slack. You have the net out in time.',
        ][k])
      })
    }
    if (!q.release&&q.caught.at(-1)) add('river:let','Release the last fish',{group,hours:0,
      hint:'Lose that fish and reopen all reaches. Recover a cast. Once per trip.'},()=>{
      q.caught.pop()
      q.hours++
      q.release=true
      c.f.shallows.fill(0)
      c.log('The fish hangs in the water for a long time before it moves. Its companions follow it back into the shallows.')
    })
  }
  if (q.caught.length) {
    const pay=creel(q)
    if (prime&&(rank(c,'fish')>=5||c.done('deep:river'))) pay.fish=(pay.fish||0)+2
    add('river:land','Land the catch',{group,hours:0,hint:pack(c,pay)+(prime?' · first quality.':'.')},()=>{
      finish(c,'fish',pay,'The ferry boy sets a foot on the gunwale, drops a rope round the post and asks for all the news of the river.',prime)
    })
  } else cancel(c,add,'fish','Return the skiff','Forfeit any extra bait.')
}

// Salt pans accumulate actual hours of weather. Only the active pan is
// ticked. A covered full pan stays full until drained, never turns to debt.
export const evaporation=(c,h,q)=>{
  if (q.cover) return 1
  const w=weatherFor(c,'salt',h)
  if (w.wet) return -2
  if (w.frost) return 0
  return (sun(h)?2:1)+Number(w.heat)+Number(w.wind>=3)
}
export function panTick(c,from,to) {
  const q=active(c,'salt')
  if (!q) return
  for (let t=from;t<to&&q.level<14;t++) q.level=Math.max(0,Math.min(14,q.level+evaporation(c,t,q)))
}
const peak=q=>q.level>=10&&q.level<=12
const signed=n=>n>0?'+'+n:String(n)
export function panScene(c) {
  const q=active(c,'salt')
  if (!q) return 'Bring in one tide of seawater. Skim at 5–8, then rake at 10–12 for first quality. The cover gives a steady +1 per hour, even at night. Open pans run faster in wind and sun but lose water strength in rain.'
  const outlook=Array.from({length:5},(_,i)=>signed(evaporation(c,c.hour+i,q))).join(' · ')
  return 'Brine '+q.level+'/14 · '+(q.cover?'under sailcloth':'open')+' · '+(q.skim?'skimmed':'skim at 5–8')+'. '+(q.level===14?'A solid cake. Refill to 6 or break it out as common salt.':'Rake at 10–12 for first quality.\nChange over each of the next five hours · '+outlook+'.')
}
export function panActions(c,add) {
  const q=active(c,'salt'),group='Saltern'
  if (!q) {
    add('pan:fill','Open the sea sluice',{group,hours:0,hint:'Begin an open pan. Tide now · '+tide(c.hour)+'. A high tide brings in a piece of milk glass.'},()=>{
      begin(c,'salt',{level:0,cover:false,skim:false,glass:tide(c.hour)==='high',dilute:0,cloth:false},
        'At first there is nothing to see. Then a little lip of water comes over the low end of the pan and moves steadily up the stone.')
    })
    for (const k of feeds(c,add,'fish',['fish'],2,['coreCure'])) if (c.has(k)) {
      add('pan:pack'+k,'Pack '+c.item(k).name.toLowerCase(),{group,cost:{[k]:1,salt:1},
        hint:'One barrel herring. Two from a bream or with Salt maker declared.'},()=>{
        const n=k==='coreBream'||c.f.calling==='salt'?2:1
        c.give('coreCure',n)
        c.xp('craft')
        c.log('The barrel trade calls all fish herring. You lever the lid down over the last layer and take '+n+' share'+(n===1?'':'s')+'.')
      })
    }
    return
  }
  const free=q.cloth||trained(c,'salt')||c.has('coreCanvas')
  add('pan:cover',q.cover?'Furl the sailcloth':'Spread the sailcloth',{group,hours:0,
    cost:q.cover||free?{}:{coin:1},hint:q.cover?'Expose this pan to local weather.':'Steady +1 each hour. Free with canvas, two shifts or Craft 3.'},()=>{
    q.cover=!q.cover
    q.cloth=true
    c.log(q.cover?'Two of you run the sailcloth up the line. The pan lies in a long blue shadow.':'The wind does most of the work for you. You put two ties on the rolled sail.')
  })
  if (!q.skim&&q.level<=8) {
    const n=1+Number(hasTool(c,'salt')||rank(c,'salt')>=5)
    add('pan:skim','Skim the flower',{group,hours:0,disabled:q.level<5?'Wait for strength 5–8.':'',
      hint:'Collect '+n+' flower salt. A new layer grows on the next batch.'},()=>{
      q.skim=true
      c.give('coreFlake',n)
      c.log('The smallest crystals raft up in the lee of the wall. You skim them off in one thin skin.')
    })
  }
  if (q.level>8&&q.dilute<2) add('pan:fillback','Top up with sea water',{group,hours:0,hint:'Return to 6. Two refills per batch.'},()=>{
    q.dilute++
    q.level=6
    c.log('You lift the sluice with the point of your rake and let a thin tongue of water in.')
  })
  if (q.level<14) {
    add('pan:shift','Watch the pan for two hours',{group,hours:2,hint:'You may also leave the pan to work while you travel.'},()=>{
      c.log('You pull a few strands of eelgrass off the rack and carry a drink out to the next pan.')
    })
    const k=c.has('coreCurl')?'coreCurl':'wood'
    add('pan:heat','Fire the shallow end',{group,hours:0,cost:{[k]:1},hint:'Add 3 strength immediately.'},()=>{
      q.level=Math.min(14,q.level+3)
      c.log('A little run of steam gets up along the very edge of the water.')
    })
  }
  if (q.level>=9) {
    const prime=peak(q)
    const pay={salt:prime?4:3}
    if (q.glass||prime) pay.corePearl=1
    if (prime&&(known(c,'salt')==='left'||!q.skim)) pay.coreFlake=1
    add('pan:rake','Rake out the pan',{group,hint:pack(c,pay)+(prime?' · first quality.':'.')},()=>{
      finish(c,'salt',pay,'The first rake turns over a slab big enough to stand on. At sunset the salt heaps make a second line of dunes.',prime)
    })
  }
  cancel(c,add,'salt','Drain the pan')
}

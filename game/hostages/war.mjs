import {together,charter} from './lift.mjs'
// Rings run one at a time. The loser controls the next pair by turning their
// queue. No clock while inspecting either line, travelling or asking for help.
const K={1:'Sir Kite',2:'Fallow',3:'Gant',4:'Finch',5:'Hurran'}
const L={1:'Nev',2:'Ash',3:'Miss Light',4:'Dole',5:'the dowager'}
const letters={
  1:'Kite reaches up and takes a needle out of Nev’s hair. “I gave you that pin at the spring fair.” “And you shall have it at the autumn one if you behave.”',
  2:'The brothers fling down their weapons. A black dog with an orange collar bursts out of the ranks to greet them both.',
  3:'They fought this very duel to exhaustion at the age of thirteen. They hold the broken ends of a willow wand together to show the judges.',
  4:'Dole turns away from Finch and takes a large proportion of the royal wardrobe with her. Finch goes after her carrying a hat box.',
  5:'The two old people salute each other with perfect courtesy. The crowd waits twenty minutes to see if they intend to move. Eventually somebody throws an apple.'
}
const scenes={
  1:'the keeper of the swift loft',
  2:'one of the orchard twins',
  3:'your instructor’s first pupil',
  4:'an officer of the hat guard',
  5:'the head of the household'
}
const line=(a,names)=>a.map(n=>names[n]+' '+n).join(' → ')
const outlook=w=>w.a[0]===w.b[0]?'They know each other and will walk away.':w.a[0]>w.b[0]?L[w.b[0]]+' falls. Kestel wins this ring.':K[w.a[0]]+' falls. Latch wins this ring.'
const rotate=a=>a.push(a.shift())
export function warScene(c){
  const w=c.f.bouts
  return 'They agree to settle it by five single combats. Higher strength wins. On a tie the champions recognise each other. After a loss the losing line sends its next champion to the back. More wins decides the war.\n\nKestel '+w.k+' · '+line(w.a,K)+'\nLatch '+w.l+' · '+line(w.b,L)+'\n\n'+outlook(w)+' '+(w.screen?'The surgeon is on the field.':'')+(w.lost.length?' Fallen · '+w.lost.join(', ')+'.':'')
}
export function openWar(c,add){
  const f=c.f
  add('rings','Ride between the two armies',{hint:'Restrict the battle to five duels. No time limit.'},()=>{
    f.bouts={a:[1,2,3,4,5],b:[4,1,3,2,5],lost:[],k:0,l:0,flag:true,smith:true,doctor:together(f,'C','H'),twist:true}
    c.log('The dowager draws a thread from her cuff. A white road grows over the valley. Already the lancers are two by two upon it. You get a flag into the road just in time. “Let those who drew pay for this,” you shout. “Only those.”')
  })
  if(f.K>=2&&f.L>=2)add('pension','Pension off both commanders',{hint:'Spend 2 backing from each court. Halt the arrests and censorship. No duels.'},()=>{
    f.K-=2;f.L-=2;f.war=f.warden=f.silenced=false;f.truce='pension'
    c.log('A clerk reads out two names. The marshal, for the first time in his life, is bewildered. The dowager begins at once to add up how much you owe her for the years she wore a uniform under her gown.')
  })
}
export function warActions(c,add){
  const f=c.f,w=f.bouts
  const group='On the white road'
  add('ring','Sound the charge',{hours:0,group,hint:outlook(w)+(w.screen?' The loser will survive.':' Unprotected losers die.')},()=>{
    const a=w.a.shift(),b=w.b.shift()
    if(a===b)c.log(letters[a])
    else{
      const k=a>b,loser=k?L[b]:K[a],line=k?w.b:w.a
      if(k)w.k++;else w.l++
      if(line.length>1)rotate(line)
      if(!w.screen)w.lost.push(loser)
      c.log((k?'The spear parts a loop of silk.':'The thread at ankle height brings down the horse.')+' '+loser+', '+scenes[Math.min(a,b)]+', '+(w.screen?'comes back from the edge in a litter.':'lies still. A lad comes out with a bucket and a stiff brush.'))
    }
    w.screen=false
    if(!w.a.length){
      f.war=false;f.bouts=null;f.fallen=w.lost
      f.truce=w.k>w.l?'K':w.k<w.l?'L':'peace'
      if(f.truce!=='K')f.warden=false
      if(f.truce!=='L')f.silenced=false
      if(f.truce==='peace')f.ties++
      else f[f.truce]+=2
      c.mark('road','Settled a battle on a road of silk')
      c.xp('blade',2)
      c.log((f.truce==='peace'?'A draw. Bay and Eren ride abreast down the white road and the soldiers break ranks to follow them. Both warrants fall.':f.truce==='K'?'Hurran takes the loom. The order to silence the prisoner lapses. Kestel +2.':'The dowager makes a skein of the road. The orders to arrest the children go with it. Latch +2.')+(w.lost.length?' At dusk they count '+w.lost.length+' empty chairs.':' All ten champions come to supper.'))
    }
  })
  if(w.a.length>1){
    for(const [k,arr,names,free] of [['K',w.a,K,'flag'],['L',w.b,L,'smith']]){
      const court=k==='K'?'Kestel':'Latch'
      add('rotate'+k,'Send '+names[arr[0]]+' to the rear',{hours:0,group,hint:names[arr[1]]+' leads. '+(w[free]?'First turn free.':'Spend 1 '+court+' backing.'),disabled:w[free]||f[k]?'':'Need '+court+' backing.'},()=>{
        if(w[free])w[free]=false;else f[k]--
        rotate(arr);c.log('A murmur runs down the '+court+' line. '+names[arr[0]]+' advances.')
      })
    }
    if(w.twist)add('twist','Reverse the weavers’ line',{hours:0,group,hint:'Once. '+L[w.b.at(-1)]+' leads.'},()=>{
      w.twist=false;w.b.reverse();c.log('One turn of the drum and the silk reels in from the far end.')
    })
    if(!w.drill&&(charter(f)||f.lance||c.rank('blade')>=3))add('wheel','Wheel the lancers in pairs',{hours:0,group,hint:'Exchange the first two Kestel riders once.'},()=>{
      w.drill=true;[w.a[0],w.a[1]]=[w.a[1],w.a[0]];c.log('Boot to boot they ride an intricate figure in the snow.')
    })
  }
  if(!w.screen&&w.a[0]!==w.b[0])add('doctor','Call for a surgeon',{group,cost:w.doctor?{}:{herb:1},hint:'Spare the loser of the next duel. '+(w.doctor?'The hospice supplies medicine once.':'Requisition a herb.')},()=>{
    w.screen=true;w.doctor=false;c.log('An old woman rolls up her sleeves and wades out to the middle of the road.')
  })
}

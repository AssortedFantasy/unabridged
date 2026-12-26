// Daughters inherit the actual targets of a successful rescue, not a canned
// bonus. Settlements happen after movement, before tests and the next bite.
import {finish,awake,songText} from './acre.mjs'
import {begin} from './play.mjs'
import {word,score} from './motion.mjs'
const g=(text,test)=>({text,test})
const together=(i,j)=>p=>p[i]===p[j]
const spread=p=>new Set([p[0],p[2],p[4]]).size
export const gears={
  frost:{
    name:'A tooth of ice',jaw:'leap',beats:4,
    cast:[['Noon',1,'climb'],['Night',7,'stoop'],['Debt',5,'call'],['Key',3,'root'],['Pen',6,'fold'],['Rent',2,'trade']],
    open:'The cold works are visible only to the daughters of lice. Here the accountants of the old realm are still buying days from a populace dead a hundred years. Among the figures you find a rough engraving of a fish. It is called an hour. A barrel of fish bought seven days of village life. Hanging up in the smokehouse you see the days.\n\nPut Noon and Night together to crack the ice. Debt must miss the crack. Catch the Key or the Rent in it.',
    rule:'Ice · everyone ending a beat on 4 learns Root. Bite to get them moving again.',
    listen:'Your daughter reads the soot. “It says I am to go home when it gets dark.” She looks very small.\n\nTry the picnic tune. Let the daughter bring Noon to the middle. Root stops a Trade as well as a Call. A stationary Key is useless at 3. Either release it or bring Rent to 4.',
    settle:b=>b.p.forEach((x,i)=>{if(x===4)b.v[i]='root'}),
    need:[g('Noon and Night on 4',p=>p[0]===4&&p[1]===4),g('Debt clear of 4',p=>p[2]!==4),g('Key or Rent on 4',p=>p[3]===4||p[5]===4)],
    extra:[g('Key on 4 for an open cellar',p=>p[3]===4),g('Pen on 4 to rewrite an instinct',p=>p[4]===4),g('Rent on 4 for a refund',p=>p[5]===4)],
    keep:([a,b,c,d,e,f])=>({key:d===4,pen:e===4,rent:f===4}),
    after:k=>'A liquid day pours through the crack. It has the consistency of porridge. While you are standing knee deep in it a man you’ve never seen asks if you want to buy his mule. The sun goes down and he is gone.'+(k.key?' The cellar of small hours lies open to you.':'')+(k.rent?' Nine lost wages bob to the surface.':'')+(k.pen?' In the pen there is enough ink to change a bite before it happens.':''),
  },
  shore:{
    name:'The fish called an hour',jaw:'trade',beats:5,
    cast:[['Roe',5,'raft'],['Ray',2,'climb'],['Net',3,'hiss'],['Knife',6,'call'],['Oak',3,'fold'],['Ash',1,'dive']],
    open:'An hour is bigger alive than salted. Its back arches right out of the water into the dry air of a different season. You stand with your daughter on a wattle pier between two villages, watching the last net tighten. Cut it and get the little fish to the far shores before their bones harden into clock hands.',
    rule:'Undertow · after everyone acts, teeth 1 and 7 exchange their entire contents. Judge positions after this swap.',
    listen:'“I’ll get my feet wet,” says your daughter. As you watch, she unscrews all six of them.\n\nTry teaching the picnic with Doss then Pip. Her second bite is Ray. Let her work for two beats. Remember that Roe needs to hit 7 before the undertow to end on 1.',
    settle:b=>{b.p=b.p.map(x=>x===1?7:x===7?1:x)},
    need:[g('Roe on 1, Ray on 7',p=>p[0]===1&&p[1]===7),g('Knife with Net',together(2,3))],
    extra:[g('Oak with Ash to raise a jetty',together(4,5)),g('Roe and Ray always apart after movement for a wild hour',(_,h)=>h.every(p=>p[0]!==p[1]))],
    keep:([a,b,c,d,e,f],h)=>({jetty:e===f,wild:h.every(p=>p[0]!==p[1])}),
    after:k=>'The hour breaks out. Its tail goes past, and for that little while your daughter is a fat old louse ordering two professions’ worth of grandchildren about. Then she is a child again. She sits down very suddenly.'+(k.jetty?' Oak and Ash put out a common root and in the spring it is covered with small boats.':'')+(k.wild?' The two little fish have never touched. They will return to these waters long after the clock has gone.':''),
  },
  hands:{
    name:'What to do on Sunday',jaw:'call',beats:5,
    cast:[['Arm',1,'trade'],['Hand',3,'climb'],['Jig',2,'gulp'],['Foot',4,'fold'],['Bed',6,'hiss'],['Head',7,'stoop']],
    open:'The face of the clock has been papered over with old applications for a day off. You lift a corner. Someone on the other side is holding a fair copy of the same petition, written in the elegant hand of a widow’s louse. It is your daughter. She wants to spend the day doing nothing in particular.\n\nMake the three pairs. The number of teeth they occupy decides how the day will be kept.',
    rule:'On odd beats, after moving, everyone passes their movement to the next body in the list. Head passes to Arm.',
    listen:'“How do you go about doing nothing? Is there a way of starting?”\n\nWatch where Call and Hiss go on beats 1 and 3. Bring everyone together for a town holiday or separate the three pairs for a private day off. A last Hiss cannot split a crowd already sharing its tooth.',
    settle:b=>{if(b.t%2)b.v.unshift(b.v.pop())},
    need:[g('Arm with Hand',together(0,1)),g('Jig with Foot',together(2,3)),g('Bed with Head',together(4,5))],
    extra:[g('One tooth · fair day',p=>spread(p)===1),g('Two · alternating shifts',p=>spread(p)===2),g('Three · a day of your own',p=>spread(p)===3)],
    keep:p=>({law:spread(p)}),
    after:k=>[
      '',
      'They all take Sunday together. A hundred years of street theatre spills out in one hour. At the upper end of the pavement a troupe is just beginning a trick with a hat. Down at the other end a great-grandchild in the same hat is collecting the money.',
      'Every bell is recast with a little clapper and a big one. Each calls half the town to play. Doss can see Mardy waving through the bars of the clock in the middle of the day. They begin to pass things over. First a saucer, then a plate, then a table.',
      'Everyone gets a key of their own. For the first few weeks the street is quite empty. Gradually the people begin to meet by accident. Each pays the other the exquisite compliment of assuming there is nothing they need to do.'
    ][k.law]+'\n\nOn a brown blade of grass your daughter lies flat on her back, waving one foot just enough to keep a small patch of shade over her eye.',
  }
}
export const laws=['','Fair day','Alternating shifts','A day of your own']
export const gearInit=()=>({timbre:'',edit:-1,changed:null,turn:0,catchDay:0,records:{},lesson:false})
export const gearStock={
  parasiteWing:{name:'Hollow wing',desc:'A thin wing case from the first daughter to fly alone. Covers both ears at once.',slot:'head',traits:{stealth:2,lore:1},tags:'shell magic'},
  parasiteSleeve:{name:'Holiday sleeve',desc:'For throwing sugared seeds at a fair. Its pockets empty at a very slow rate.',slot:'body',traits:{speech:2,heart:1},tags:'cloth silk garment'},
  parasiteHand:{name:'Second hand',desc:'A morning’s dexterity at the end of a long day.',slot:'offhand',traits:{craft:1,focus:2},tags:'tool brass metal'},
  parasiteKey:{name:'Key to a private day',desc:'If you turn it over, you are almost sure to find a little more time.',slot:'charm',traits:{stealth:2,speed:2},tags:'tool key brass'},
  parasiteHour:{name:'Wild hour',desc:'You can see a pale sunset in each scale. Slips through a net before the net is made.',slot:'tool',traits:{speed:2,sail:1},tags:'fish animal magic'},
}
export const canMute=c=>c.f.named||!!c.state.bag.deepPearl||c.rank('heart')+c.trait('focus')>=6
export const canEdit=c=>c.f.kept.frost?.pen||c.done('marrow:chorus')||c.rank('lore')+c.trait('focus')>=7
export function daughter(f){
  const s=f.songs[f.donor]
  return {jaw:f.timbre||s.jaw,tape:f.changed||s.tape}
}
export const tune=f=>{const e=daughter(f);return word(e.jaw)+' · '+score(e.tape)}
const sum=f=>Object.keys(gears).reduce((total,k)=>total+(f.records[k]??99),0)
export const recordText=f=>'Your fewest interventions · '+Object.keys(gears).map(k=>gears[k].name+' '+(f.records[k]??'–')).join(' / ')+'. '+(f.lesson?'The daughters hunt on their own.':'Finish all three with at most five interventions in total for a hollow wing. A bite or a skipped daughter’s turn costs one.')
function remember(c,k,n){
  const f=c.f
  f.records[k]=Math.min(f.records[k]??99,n)
  if(!f.lesson&&sum(f)<=5){
    f.lesson=true
    c.mark('flight','Let the daughters hunt on their own')
    c.give('parasiteWing')
    c.log('You wake one morning with a clear head and a peculiar sense of loss. On the pillow a hollow wing case. All your little hunters have gone out before you. By teatime they return with the first quarter hour of a new century, squabbling over how to divide it.')
  }
}
const reset=f=>{f.edit=-1;f.changed=null;f.timbre=''}
export function gearsMenu(c,add){
  const f=c.f,{frost,shore,hands}=f.kept
  if(awake(f)<3)return
  const group='The litter'
  if(f.panel==='encore'){
    for(const [k,s] of Object.entries(gears)){
      add('try'+k,s.name+' · best '+(f.records[k]??'–'),{group,hours:0,hint:'Train with '+tune(f)+'. Replaces a paused attempt. The real outcome stands.'},()=>{
        f.panel=''
        begin(c,k,s,daughter(f))
      })
    }
    add('back','Leave them to play',{group,hours:0},()=>{f.panel='';c.log('The daughters set off around the wheel in single file.')})
    return
  }
  if(f.panel==='eggs'){
    if(f.edit>=0){
      for(let i=-1;i<6;i++)add('note'+(i+1),i<0?'Coast':'Bite body '+(i+1),{group,hours:0,hint:c.done('marrow:workvisitor')?'Sedge keeps your other edits.':'Replace one note of the original tune.'},()=>{
        f.changed=[...(c.done('marrow:workvisitor')&&f.changed||f.songs[f.donor].tape)];f.changed[f.edit]=i;f.edit=-1
        c.log('The daughter taps the new tune with her feet. '+tune(f)+'.')
      })
      add('back','Cancel edit',{group,hours:0},()=>{f.edit=-1;c.log('She shakes her head.')})
      return
    }
    const options=[
      f.kept.lawn.hen&&'climb',f.needle&&(f.kept.vows.hot?'hiss':'root'),
      f.kept.ferry?.home&&'fold',frost?.key&&'gulp',
      c.done('marrow:concord')&&'trade',c.done('marrow:duet')&&'raft'
    ].filter(Boolean)
    for(const v of options)if(f.timbre!==v)add('jaw'+v,'Start with '+word(v),{group,hours:0,hint:'Change your daughter’s first movement. Her targets stay the same.'},()=>{
      f.timbre=v;c.log('She wakes briefly and tries it on. '+tune(f)+'.')
    })
    if(canEdit(c))f.songs[f.donor].tape.forEach((i,j)=>add('edit'+j,'Rewrite bite '+(j+1),{group:'Edit the tune',hours:0,hint:c.done('marrow:workvisitor')?'Rearrange any number of bites.':'Only one change at once. Pick the target next.'},()=>{
      f.edit=j;c.log('The pen hovers over the paper.')
    }))
    if(f.changed||f.timbre)add('clear','Restore the original appetite',{group,hours:0},()=>{
      reset(f);c.log(songText(f,f.donor)+'.')
    })
    add('back','Close the egg box',{group,hours:0},()=>{f.panel='';c.log('The tune goes on inside.')})
    return
  }
  for(const [k,s] of Object.entries(gears)){
    if(f.kept[k]||k==='shore'&&!frost||k==='hands'&&!shore)continue
    add('enter'+k,(f.run?.key===k?'Restart · ':'')+s.name,{group:'The works',hours:0,hint:'Your daughter bites first. '+tune(f)+'. Starts a fresh scene.'},()=>begin(c,k,s,daughter(f)))
  }
  if(hands)add('encore','Train the daughters to hunt alone',{group,hours:0,hint:recordText(f)},()=>{
    f.panel='encore';c.log('How far can they get without you? Choose an appetite before coming here. History is safe.')
  })
  if(hands&&f.turn!==c.day){
    const [label,hint,msg]=[
      [],
      ['Give a puppet show','8 coin and bread.','The villain’s head gets stuck under a chair. Half the audience gets up to search for it.'],
      ['Trade shifts at the clock','A length of Sunday lace and 4 coin.','You pull at your length of lace until suddenly all the minute black letters turn into white spaces.'],
      ['Take your private day','Heal fully and walk out with two herbs.','You find a place where light falls on the grass all day long and the ants seem to have come to a private arrangement with somebody else.']
    ][hands.law]
    add('holiday',label,{group:'Sunday',hours:3,hint:hint+' Once a day.'},()=>{
      f.turn=c.day
      if(hands.law===1){c.give('coin',8);c.give('bread')}
      if(hands.law===2){c.give('parasiteLace');c.give('coin',4)}
      if(hands.law===3){c.heal(c.maxHp);c.give('herb',2)}
      c.log(msg)
    })
  }
  if(shore?.jetty&&f.catchDay!==c.day)add('net','Dip a net from the jetty',{group:'Sunday',hours:2,hint:'Fish and salt once a day.'},()=>{
    f.catchDay=c.day;c.give('fish',2);c.give('salt');c.log('A little catch. One fish is so flat you could post it in a letter.')
  })
  for(const [k,label,hint] of [
    ['donor','Choose a daughter','Select a rescue’s final appetite and repeat the bites you made there.'],
    ['rehearse','Rehearse a rescue','Play a past scene again to breed a different daughter. Leaves history alone.'],
    ['eggs','Alter the appetite','Change her opening movement or rewrite a bite with the right tools.']
  ])add(k,label,{group,hours:0,hint},()=>{f.panel=k;c.log('You warm the eggs in your hands.')})
}
export function resolution(c,add,r,b,s){
  const f=c.f,k=r.key,out=s.keep(b.p,r.frames.slice(1).map(b=>b.p))
  const n=r.tape.filter(i=>i>=0).length+Number(b.spent)
  if(f.kept[k])return add('record','End lesson · '+n+' interventions',{hours:0,hint:'Keep the better score. No change to history.'},()=>{
    remember(c,k,n)
    c.log(recordText(f));finish(c)
  })
  add('save','Wind the clock · '+(out.law?laws[out.law]:'keep these results'),{hint:'Permanent. '+(out.law?'Earn '+c.item(['','parasiteSleeve','parasiteHand','parasiteKey'][out.law]).name+'.':'Check the optional results above.')},()=>{
    c.log(s.after(out));f.kept[k]=out
    remember(c,k,n)
    c.mark(k,s.name+(out.law?' · '+laws[out.law]:''))
    c.xp(k==='shore'?'wild':'lore',3)
    if(out.rent)c.give('coin',9)
    if(out.wild)c.give('parasiteHour')
    if(out.law){
      c.give(['','parasiteSleeve','parasiteHand','parasiteKey'][out.law])
      c.mark(['','fair','shifts','private'][out.law],laws[out.law]+' in the Rib Roads')
    }
    finish(c)
  })
}

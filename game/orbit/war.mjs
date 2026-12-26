import {begin,count,earned,friends,known,Knife,leave,o,opt,place,March} from './common.mjs'
import {post} from './exchange.mjs'
import {materials,choices} from '../void/stock.mjs'

// A chart exercise before an irreversible operation. Each bell the player
// writes one order per launch. Movement is simultaneous. Mid-channel each
// column can accept two boats. The batteries keep the same fire plan unless
// one of them has fallen silent. All drawing is deterministic.
const crews=['Bakers','Oarsmen','Janitors']
const places=['Breakwater','Open road','School','Arsenal','Barracks','Infirmary','Chimney']
const crew=(i)=>crews[i]
const orders=[
  ['row','Row','One step home.'],
  ['sprint','Run','Two steps home. Spend one coal.'],
  ['wait','Hunker down','Stay here. Protect your launch from one hit.'],
  ['land','Go ashore','Stay here and recover people or records.'],
  ['haul','Take survivors aboard','Stay here and transfer every shore party from the wreckage.'],
  ['flag','Show the flag','Ask the batteries for a pause. Needs 2 clear calls in all.'],
  ['shoot','Fire back','Silence one battery. The watch inside are conscripts.']
]
const code=id=>orders.find(([i])=>i===id)[1]
const ranges=[[5,6],[3,6],[4,5],[1,2],[5,1],[4,6],[3,5],[2,4],[1,3],[4,2],[5,1],[6,5]]
const issue=f=>f.mission
const event=(m,n=0)=>ranges[(m.turn+n)%ranges.length].filter((_,i)=>m.silenced<=i)
const name=x=>x===0?'Home':places[x]
const desc=a=>a.map(name).join(' and ')||'all quiet'
const afloat=b=>!b.lost&&b.pos>0
const safe=m=>m.boats.filter(b=>b.pos===0&&!b.lost)
// Parties stay with their boat, including after a wreck. They never
// reappear at their original landing when a launch goes down elsewhere.
const embarked=(m,pos)=>m.boats.some(b=>b.party?.includes(pos))
const wrecks=(m,pos)=>m.boats.filter(b=>b.lost&&b.pos===pos&&b.party?.length)
const aboard=b=>b.party?.length?' · aboard: '+b.party.map(name).join(', '):''
function setup(c){
  const f=c.f, navy=Knife(c)
  const rig=f.boiler?1:0, spirit=earned(c,'heart','speech')
  const crews=Array.from({length:3},(_,i)=>({
    pos:[4,5,6][i],hp:2+Number(i===0&&earned(c,'craft','focus')>=4||i===1&&c.trait('sail')>=2||i===2&&!!f.recovered),
    fuel:1+rig+Number((navy.line?.length||0)>i),order:'row'
  }))
  f.mission={boats:crews,turn:0,silenced:0,killed:0,flag:0,agent:spirit>=5||c.done('tide:recall')||c.done('void:choir'),rescues:[],summary:[],selected:0}
}
function chart(c){
  const m=issue(c.f)
  const lines=m.boats.map((b,i)=>(i===m.selected?'• ':'')+crew(i)+' · '+(b.lost?'Wreck at '+name(b.pos)+(b.party?.length?' · '+b.party.map(name).join(', ')+(m.done?' left behind':' awaiting pickup'):''):!b.pos?'Home'+aboard(b):name(b.pos)+' ('+b.pos+') · Hull '+b.hp+' · Coal '+b.fuel+' · '+code(b.order)+aboard(b)))
  const report=m.done?'Exercise finished. '+safe(m).length+' launches made it.':'Bell '+(m.turn+1)+'/12 · fire now at '+desc(event(m))+' · next at '+desc(event(m,1))+'.'
  return report+'\n'+lines.join('\n')+'\nFlags '+m.flag+'/2 · batteries quiet '+m.silenced+'/2 · recovered '+(m.rescues.map(name).join(', ')||'nothing yet')+'.\n\nRow towards 0. Only two launches per space except Home. Rescue at Infirmary 5, Barracks 4 and School 2. Sheltering blocks one hit. At the breakwater you’re safe.'
}
function intended(b){return Math.max(0,b.pos-(b.order==='row'?1:b.order==='sprint'?2:0))}
function legal(m){
  for(const id of ['land','haul']){
    const spots=m.boats.filter(b=>afloat(b)&&b.order===id).map(b=>b.pos)
    if(spots.length!==new Set(spots).size)return 'Two boats ordered to collect the same party. Change one order.'
  }
  const dest=m.boats.filter(afloat).map(intended)
  return dest.every(x=>x>0&&x===dest[0])&&dest.length===3?'Three boats would crowd the '+name(dest[0]):''
}
function simulate(c){
  const f=c.f,m=issue(f)
  let text=[]
  for(const [i,b] of m.boats.entries()){
    if(!afloat(b))continue
    if(b.order==='sprint')b.fuel--
    b.pos=intended(b)
    if(!b.pos)text.push(crew(i)+' reach the breakwater.')
    if(b.order==='haul'){
      for(const down of wrecks(m,b.pos)){
        text.push(crew(i)+' take the '+down.party.map(name).join(' and ')+' party off the upturned hull at '+name(b.pos)+'. The last one down casts off the painter.')
        ;(b.party??=[]).push(...down.party)
        down.party=[]
      }
    }
    if(b.order==='land'&&!embarked(m,b.pos)){
      m.rescues.push(b.pos);(b.party??=[]).push(b.pos)
      text.push({
        5:'They lash the beds together to bring the ward down. The last man to come out is wearing his dressing gown and a pair of field glasses.',
        4:'The night watch has been locked in a room with the wages book. One little kick in the right place and the people and the evidence come out together.',
        2:'For the first time in their lives the pupils of Oar go down to the boats by the main gate. They are followed by three masters and a very small pony.'
      }[b.pos])
    }
    if(b.order==='flag'&&m.silenced<2){
      m.flag=Math.min(2,m.flag+(m.agent?2:1))
      if(m.flag>=2){
        text.push('An answer to the white flag. The gun crews are waving their shirts. The guns fall silent.')
        m.silenced=2
      }else text.push('A hand above the gun platform. Somebody has seen the flag.')
    }
    if(b.order==='shoot'&&m.silenced<2){
      m.silenced++;m.killed++;text.push('The tower comes apart at the seams. One gun falls silent. The crew goes down with it.')
    }
  }
  for(const [i,b] of m.boats.entries())if(afloat(b)){
    if(event(m).includes(b.pos)&&b.order!=='wait'&&m.screen!==i){
      if(--b.hp<=0){
        b.lost=true
        text.push(crew(i)+' vanish in the spray.'+(b.party?.length?' Hands on the overturned hull at '+name(b.pos)+' ('+b.pos+'). Bring another launch there and take the survivors aboard.':''))
      }
      else text.push(crew(i)+' take a hit.')
    }
    b.order='row'
  }
  m.screen=null
  m.turn++
  if(!m.boats.some(afloat)||m.turn>=12)m.done=true
  m.rescues=m.boats.filter(b=>!b.lost&&(!m.done||b.pos===0)).flatMap(b=>b.party||[])
  if(!afloat(m.boats[m.selected]))m.selected=Math.max(0,m.boats.findIndex(afloat))
  const result=text.join(' ')||'The chalk leaves a faint wake on the oilskin. No casualties.'
  c.log(result);m.summary.push(result)
}
function commit(c){
  const f=c.f,m=f.mission
  f.evacuated=safe(m).length
  f.brought=m.rescues
  f.dead=m.killed
  f.armistice=m.flag>=2
  f.ran=true
  c.move('orbitOar')
  c.log('There is no order to begin. The cook puts down a pan the way he always does, with a little scrape along the rail. The first boat slips away. Then the others. At this distance there is no telling a head from a ball of iron.\n\n'+m.summary.join('\n')+'\n\nThe same cook, afterwards, lays out his knives and sends the scullion to ask how many for breakfast.')
  c.xp('wild',3)
  if(f.evacuated===3&&m.rescues.length===3&&!m.killed)c.mark('mercy','Got every boat and every shore party out of Oar without returning fire')
  c.mark('oar','Ran the king’s blockade at Oar')
}
function exercise(c,add){
  const f=c.f,m=issue(f)
  if(m.done){
    add('commit','Send the real launches',{hours:2*m.turn,hint:'Final. Take this result into the war. '+m.killed+' gun crews lost.',disabled:safe(m).length?'':'At least one boat must arrive'},()=>commit(c))
  } else {
    const b=m.boats[m.selected]
    if(!m.used){
      const special=(name,hint,fn)=>opt(c,add,'call',name,()=>{
        m.used=true;fn()
      },{hint:'Once per exercise. '+hint,group:'Calling'})
      if(['ward','edge','hand'].includes(c.job))special('Take the exposed watch','The selected boat ignores fire on the next bell.',()=>{
        m.screen=m.selected
        c.log(c.job==='hand'?'You draw the sick berth on the safer side and straddle the line between the little beds and the rail.':'You take the crayon and mark out a place for yourself, between the child at the tiller and the guns.')
      })
      if(['glass','oracle','folio'].includes(c.job))special('Borrow a signal mirror','Send both white signals now from anywhere. Replaces two flag orders.',()=>{
        m.flag=2;m.silenced=2;c.log('You lay a bit of glass against each of the guns. From here they look like the windows of a schoolhouse. You show them the little white squares that mean ENOUGH.')
      })
      if(b.pos>1&&['wolf','ford','salt','palm'].includes(c.job))special('Take a back channel','Slip one step towards the breakwater before the orders go out.',()=>{
        b.pos--;b.order='row'
        c.log('A channel through the chalk the width of a fingernail. “What’s over there?” asks the captain. “Depends who’s asking,” you say.')
      })
      if(['join','waste','clock'].includes(c.job))special('Strip a boat for parts','Gain 2 coal and 1 hull on the selected boat.',()=>{
        b.fuel+=2;b.hp++;c.log('There’s an old hopper under the oilskin. You run your finger over the mended sides. They will take another row of nails.')
      })
      if([2,4,5].includes(b.pos)&&!embarked(m,b.pos)&&['house','field','barter','bear','oath'].includes(c.job))special('Arrange a shore party','Recover people at the selected landing without spending a bell. The boat must survive.',()=>{
        m.rescues.push(b.pos);(b.party??=[]).push(b.pos);b.order='row'
        c.log('You give the boatmen a list of the people who will meet them at the landing. The list of people who have promised to carry the beds fills two more pages.')
      })
    }
    for(const [i,y] of m.boats.entries())if(i!==m.selected&&afloat(y))opt(c,add,'pick'+i,'Order the '+crew(i),()=>{
      m.selected=i;c.log(crew(i)+' · '+name(y.pos)+'.')
    },{group:'Launches'})
    for(const [id,label,hint] of orders){
      if(id==='haul'&&!wrecks(m,b.pos).length)continue
      const disabled={sprint:b.fuel?'':'No coal',land:![2,4,5].includes(b.pos)||embarked(m,b.pos)?'Need an unvisited landing':'',flag:m.silenced===2?'Guns silent':b.pos!==3?'Signal from Arsenal 3':'',shoot:m.silenced===2?'Guns silent':'',row:'',wait:''}[id]
      opt(c,add,id,label,()=>{
        b.order=id;c.log(crew(m.selected)+' · '+label+'. '+hint)
      },{hint,disabled,group:crew(m.selected)})
    }
    opt(c,add,'execute','Advance one bell',()=>simulate(c),{group:'Launches',hint:'Move all launches together. Orders reset to Row.',disabled:legal(m)})
  }
  opt(c,add,'retry','Start the exercise again',()=>{
    setup(c);c.log('You run your sleeve across the oilskin. Twelve more bells.')
  })
  leave(c,add,'orbitOar','Put the chart away','The captains go back to their boats. You can resume the exercise.')
}
const summary=f=>(f.evacuated===3?'All three launches':f.evacuated+' of three launches')+' home. Rescued '+(f.brought.map(name).join(', ')||'no shore parties')+'. '+f.dead+' gun crews lost.'
const inquiry=[
  ['The survivors','Who from the infirmary?','A boy in a dressing gown comes forward. He has cut himself shaving. It is so slight a cut, and there are so many people eager to put a piece of plaster on it, that for a minute the hearing stops altogether. When the boy begins to speak there is still a hand on his shoulder. “My mother,” he says, “is Mrs Morrow of Copper Delve.”'],
  ['The pay book','Why did the watches stay?','At the foot of the page, in a master’s careful writing. HOSTAGES FOR WAGES. On the leaf opposite three columns giving the number of children, the meal ration and the name of the ship each father was to fire on.'],
  ['The pony','Why bring an animal?','The schoolmaster takes off his hat. “He’s the one who opens the doors,” he says. “We never could teach him to shut them.” Someone in the back begins to laugh, far too loud and for far too long. The master sits down beside her and gives her his hat to put against her mouth.'],
  ['The Tower','Who ordered the first shot?','You read from the three little books you brought from the inn. On the last line, where you left a space, a name is slowly burning through. You hold the book away from your face. It belongs to the first man to go to bed that evening thinking it was over. The captain of the tower was fourteen.'],
  ['The ledger','Who paid for this?','The same office that buys the king’s coffins insured the towers of Oar. They had a second policy on the lives of the conscripts. Three men leave the room as you turn to the list of beneficiaries.']
]
const evidence=c=>[5,4,2].map(x=>c.f.brought.includes(x)).concat(c.done('orbit:witness'),known(c,'tideAudit')||c.done('tide:trial'))
function articles(c,add){
  const f=c.f,n=f.testimony.length
  for(const [i,[label,hint,msg]] of inquiry.entries())if(evidence(c)[i])opt(c,add,'proof'+i,label,()=>{
    if(!f.testimony.includes(i))f.testimony.push(i)
    c.log(msg)
  },{group:'Board of inquiry',hint})
  add('publish','Publish the evidence',{hint:'Three testimonies. Expose the paymaster and open a civilian route out of March.',disabled:n<3?'Take three statements':''},()=>{
    f.treaty='print';c.give('orbitRecord');c.mark('print','Made the accounts of Oar public')
    c.log('The first edition runs to forty copies. One of the printer’s men takes his home to show his wife, a schoolteacher. By the second week of term every child in the valley has a little book with the names of the missing in it.\n\nThere is a warrant for your arrest in three towns, and a collection for your defence in twice that number. The toll on the outer passage comes to an end.')
  })
  add('accord','Enlist the battery crews',{hint:'Preserve the outer fleet as an independent escort. Get the gunners’ coat.',disabled:!f.armistice||f.dead?'Bring down the guns with flags alone':''},()=>{
    f.treaty='escort';c.give('orbitCoat');c.mark('escort','Put the guns of Oar in the hands of the people they protected')
    c.log('The first order of the new service is to take off the iron collars. The second, to bury them on the moon at the end of the harbour. You are halfway back to the ship when a little bell rings. One of the men has gone back with his spade to make sure the collars can’t get out.')
  })
  add('port','Sign a separate peace',{hint:'Accept the passports offered by the Crown. Receive 20 coin for passage. The charges will be sealed.'},()=>{
    f.treaty='passport';c.give('coin',20);c.mark('pardon','Got the survivors out under a royal pardon')
    c.log('The passports have the right number of stamps. The names in them are wrong. You leave them that way. For some years afterwards a party of total strangers meets on the bank of the Orr once a year for a picnic.')
  })
}
function port(c,add){
  const f=c.f
  leave(c,add,'orbitBarge','Take the lighter to the ferry','A little white boat takes you back down the side of the sky.')
  if(!f.ran){
    opt(c,add,'brief','Read the notice to captains',()=>{
      c.log('Three launches lie beyond the red batteries. Bring as many home as you can in twelve bells. By default each will row a step towards 0. Landing at 5, 4 or 2 takes a whole bell. The flag station at the Arsenal is at 3. You can fire from anywhere.\n\nThe crews are waiting for the white signal. Two calls will do. One if you have Heart + Speech 5, the recall from the Knife Tide or the voices of Lilt. Each ship in your pirate line brings extra fuel to one boat. Craft + Focus 4 strengthens the Bakers, Sail 2 the Oarsmen. Resolve the fever to brace the Janitors.')
    })
    if(!f.boiler)choices(c,add,{id:'fuel',label:'Fit coal boxes',options:materials(c,'coal fuel charcoal oil',['oil']),group:'Stores',hours:3,hint:'Coal or lamp oil. One extra run per boat in your next exercise.',effect:()=>{
      f.boiler=true
      c.log('You fit the boxes under the after seats. The engineer asks you to reset the oilskin before launching so he can demonstrate the improvement.')
    }})
    opt(c,add,'boats',f.mission?'Resume the exercise':'Plan the run on oilskin',()=>{
      if(!f.mission)setup(c)
      c.move('orbitExercise');c.log('The captains draw up chairs. Each takes a little piece of chalk and waits for the first order.')
    })
  } else if(!f.treaty)articles(c,add)
  if(f.treaty)opt(c,add,'beyond','Go beyond the batteries',()=>{
    c.move('orbitEdge');c.log('You pass the last buoy. A great dark plain stretches away from you. Here and there a star spits and flares like a camp fire.')
  })
}
export const guns=o('shoot pick1 shoot execute execute execute execute execute execute commit port')
export const oar=[post,o('out go:quay saucer oar brief boats')]
export const full=o('land pick1 land execute execute pick0 flag pick1 sprint execute land pick2 flag execute execute execute execute commit')
export default {
  init:()=>({mission:null,testimony:[],brought:[]}),
  places:{
    orbitOar:place('Oar • Outside the batteries','The last inhabited rock on the far side of March is hollowed out into a town. The roads inside are steep but sheltered. On the surface four or five men crouch near a lighted window holding their hands against the glass.'),
    orbitExercise:place('The oilskin','An old oilskin coat, black side up. Three pieces of blue chalk for the launches. Red for the guns. Work the exercise as often as you like. Only sending the actual boats makes it final.'),
    orbitEdge:place('The dark beyond March','A little wire gate with loose hinges. Beyond it the stars.')
  },
  items:{
    orbitRecord:{name:'Report on Oar',desc:'An edition small enough to slip under a school desk.',tags:'paper book',slot:'offhand',traits:{heart:1,lore:2}},
    orbitCoat:{name:'Gun crew’s coat',desc:'Scarred leather under a mantle of steel yarn. Warm and very heavy.',tags:'leather metal garment steel',slot:'body',traits:{guard:2,warmth:2,vigor:4}}
  },
  scene(c){
    const f=c.f
    if(c.at==='orbitOar')return f.ran?summary(f)+(f.treaty?' The outer passage is clear.':' Testimony '+f.testimony.length+'/3. Choose terms to open the outer passage.'):'Rehearse the rescue at no cost before committing. Read the notice for details.'
    if(c.at==='orbitExercise')return chart(c)
    if(c.at==='orbitWard'&&f.ward===2&&f.ran)return f.brought.includes(5)?'Morrow’s son is home from Oar. You see him sitting very close to the fire in the doorway, his elbows propped on his knees.':'The empty bed is made up fresh every morning.'
  },
  actions(c,add){
    const f=c.f
    if(c.at==='orbitBarge'&&f.landed)add('oar','Join the convoy to Oar',{hours:f.treaty?2:6,hint:'Reach the outer batteries and the uncharted sky.',disabled:!f.manifest&&friends(f)<2&&!c.done('orbit:witness')&&!c.done('orbit:river2')?'Supply two buyers and read the dead letter, settle two disputes, hear all three fever witnesses or bring the Green Linnet home':''},()=>{
      c.move('orbitOar')
      c.log(f.ran?'The crews have taken to using the old gun platforms for washing lines.':'Six ships leave in single file. They go up like sparks, one at a time disappearing into a strip of low cloud. When you come through it the bay of Oar is already under fire.')
    })
    if(c.at==='orbitExercise')exercise(c,add)
    if(c.at==='orbitOar')port(c,add)
    if(c.at==='orbitEdge')leave(c,add,'orbitOar','Return to Oar','The little gate catches on your coat.')
    if(c.at==='orbitWard'&&f.ward===2&&f.ran&&f.brought.includes(5)&&!f.reunion)add('reunion','Walk with Morrow’s son',{},()=>{
      f.reunion=true;c.give('gem')
      c.log('“She wrote me every week,” he says. “She’d never say anything important. What she’d had to eat. Who’d been to see her. If the fruit had been good that year.”\n\nOut of the pocket of his coat he takes a small dark stone. A diamond. “I had to burn them to keep warm. This is what’s left.”')
    })
  },
  tests:[
    {name:'The infirmary on an overturned hull',steps:[oar,o('pick1 land pick2 orbit:wait execute orbit:wait pick1 sprint execute land pick2 sprint execute land pick0 sprint execute execute haul execute execute execute execute commit proof0 proof1 proof2 publish')],check:c=>c.f.evacuated===2&&c.f.treaty==='print'&&c.f.brought.length===3&&!c.done('orbit:mercy')},
    {name:'an optician at war',steps:[o('path:past path:pastchart path:trainlore path:takeglass'),oar,o('call execute execute execute execute execute execute commit accord')],check:c=>c.f.evacuated===3&&c.done('orbit:escort')},
    {name:'the wounded come home',steps:[oar,full,o('proof0 proof1 proof2 publish out out go:market go:pass go:mine ward2 reunion')],check:c=>c.done('orbit:mercy')&&c.f.treaty==='print'},
    {name:'white shirts',steps:[oar,full,o('accord wear:orbitCoat beyond out')],check:c=>c.done('orbit:escort')&&c.trait('guard')>=2},
    {name:'papers in false names',steps:[oar,guns],check:c=>c.done('orbit:pardon')&&c.f.dead===2}
  ]
}

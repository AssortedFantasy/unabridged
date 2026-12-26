import {newKin} from './house.mjs'
// The three alliances share the dynastic clock. Each partner outside the
// kingdom receives the balance of the local twelve. No ticks, no offstage
// deaths while travelling. This file is pure except for the passed copy in
// fight() so the high table can show the whole war before years are spent.
import {lands,goods,gifts,free,person,adult,idName,living,sub,grant,orders,short,spend,describe,quiet,back,addGoods} from './common.mjs'

export const courts=[
  {
    name:'Una',title:'Queen of the wild dogs',realm:'The Long Valley',age:27,gift:1,
    portrait:'Una has fifty-eight brothers. At a sign from her they sit on the floor, tails laid neatly over their paws. She herself has the yellow eyes of a dog on the point of laughing.',
    invite:'“I will let the old one here conduct the ceremony.” The dog at her feet opens a single milky eye. “He was already very old when the stars were born.”',
    vow:'Ride out twice. Bring the dogs home with a kill.',
    meet:['On their first night together they play at being men and dogs. Una gets down on her hands and knees and shows how to fold the ears down to catch the first hint of an approach.',
      'They have given one another secret names that cannot be spoken with a human mouth. There is a little growl in the back of each throat when the two meet.',
      'One day her brothers gather round them with a litter in a sack. The littlest pup cannot see yet. The country it will inherit is all smells.'],
    raid:['The white hounds straighten out like arrows in the air. When they descend, the sky comes down with them.','The dogs run on the underside of the storm. There is a snap as of a sheep bone breaking, and a very long cry.'],
    forge:'A fence of white jawbones goes up along the ridge. At a whisper from the guard the whole length of it begins to chatter.',
    lost:'There are thousands of little tracks in the mud on the road up out of the valley. Here and there you see a place where a man has sat down to pull a thorn out of a paw.',
    giftText:'The pup in the sack is a little girl now. Una has sent her to learn what it is to be human before she has to make up her mind.',
    heir:'Tippet',art:1,second:0, giftItem:'crownPack',
    farewell:'The dogs watch the road long after the sound of feet is lost. Then a deep bark in the back of the company sends them streaming up the hill.'
  },
  {
    name:'Pell',title:'Prince of the Walking House',realm:'The Walking House',age:32,gift:0,
    portrait:'Pell is a giant of very modest height. He sits with his ankles crossed outside the window and apologises each time his shadow falls across the table. His people live in a house which has been walking west since the first day of the world.',
    invite:'“The roof is our land. We farm it. You can wash in the gutter if you like. The staircase is royal only on the last Tuesday of each month.”',
    vow:'Raise two walls. Give the house a place to stand.',
    meet:['Pell makes a little pair of stilts for his companion. They walk out on either side of the ridgepole, now and then leaning out over the gulf to clasp hands.',
      'They have found two rooms in the house whose doors face one another, and a hall carpet with an extraordinary landscape woven into it. They can go for miles before breakfast.',
      'On Tuesday they let the children slide down the banister. Pell sits at the bottom to catch them, even the giants.'],
    raid:['The house takes a running jump. A great boot at the end of a very long leg goes over your head like the sun in eclipse.','The prince throws a chimney pot. The people in the room below it look straight up the flue into a glorious blue sky.'],
    forge:'The builders have made a little copy of the house on the battlements. When the master builder sets it on its feet a second line of walls goes walking west.',
    lost:'The lights in the windows tilt. For the first time you can see how very small the people in the great drawing room are. The house sinks to its knees.',
    giftText:'Pell sends you his successor. The child comes down the chimney like a sack of coal, blinking a pair of enormous blue eyes.',
    heir:'Ash',art:0,second:2,giftItem:'crownBoots',
    farewell:'Pell’s people lift their hats. The sky clears for an instant. A little boy at the very back raises both hands to keep the sunlight on his face.'
  },
  {
    name:'Bela',title:'Admiral of daybreak',realm:'The Sun Fleet',age:21,gift:3,
    portrait:'Every morning Bela brings the sun into port under armed escort. Every evening he sees it safely out to sea. The inside of his coat is scorched brown where he keeps a little of the light for later.',
    invite:'“I do not expect anyone to be happy getting up at that hour. We have established a rule that nobody talks till the light is over the rail.”',
    vow:'Stand together three times. Keep a light burning on the water.',
    meet:['They sit in the bows in their night clothes. Under the ship the water turns from green to white. A thing as big as the whole world rubs its back on the keel.',
      'After breakfast they go out to look for lost rays in a little tub. When the tub comes back it has a long train of small rainbow-coloured fish behind it.',
      'This morning someone puts out two cups before the watch is called. For the rest of their lives neither of them can drink tea without thinking of it.'],
    raid:['The ships spread out in a fan, every mirror trained on the same scale. A tiny hearth fire springs up on a mountain of iron.','The whole fleet swims through the air after the flagship with a great rattle of tackle. A whale goes with it for the first half mile.'],
    forge:'The armourers hang shields of polished silver along the quay. No matter which way the enemy comes it will have to look into the sun.',
    lost:'A very little light rides in the bottom of the very last lifeboat. The cabin boy has put his hat over it in case the wind gets up.',
    giftText:'Bela produces a solemn child in an admiral’s hat. Under one arm is the great logbook. The child can tell you the exact minute at which every morning began.',
    heir:'Matin',art:3,second:1,giftItem:'crownSun',
    farewell:'All along the line of ships a thousand small lights go up. When they reach the same height they go out together.'
  }
]
const strike=[[7,2,1],[1,8,3],[4,2,8],[5,7,6],[10,10,10]]
const dragon=[
  'When the shepherd cries out that the sun has been eaten, you look straight at it. For a moment you can see the jaws working.',
  'There are teeth marks in the rim of the sky. Two days of hard rain have run into them and frozen. In the morning a man goes up to collect the ice and sees the eye open.',
  'The sea has climbed a mile up the mountainside after the sun. Through the windows of the palace you can see a shoal of mackerel trying to get in.',
  'There is a minute of bright sunshine. In the sudden light everyone looks at everyone else. On the battlements the soldiers are crying like children.',
  'The oldest dog in the world gets to his feet. In a voice like the little stones moving at the edge of the tide he asks for one more day.'
]
export const warItems={
  crownPack:{name:'White dog of the valley',slot:'mount',traits:{speed:2,wild:2},value:28,desc:'A brother of the queen. He keeps his nose under your hand at night.'},
  crownBoots:{name:'Stilts of the giants',slot:'feet',tags:'wood tool',traits:{sight:2,haul:2},value:26,desc:'Polished nearly black on the steps of the Walking House.'},
  crownSun:{name:'Dawn in a pocket',slot:'back',tags:'cloth',traits:{fire:3,warmth:3},value:28,desc:'The admiral’s own coat. Even in winter you can dry a sheet of paper against the lining.'},
  crownFang:{name:'Tooth of the sun eater',slot:'hand',traits:{blade:2,fire:2},tags:'bone weapon',value:38,desc:'From time to time you have to turn it away from the sun. It will try to bite.'}
}
export function warInit(){return {stage:0,day:0,hp:34,picked:-1,gate:-1,relief:[],houses:courts.map(z=>({
  id:0,age:z.age,wed:false,keep:6,wall:0,acts:[0,0,0],aid:0,answer:''
}))}}
const mission=(h,i)=>i===0?h.acts[0]>=2:i===1?h.acts[2]>=2:h.acts[1]>=3
const intact=h=>h.keep>0
const alive=(f,h)=>h.id&&h.age<70&&adult(person(f,h.id))
const kin=(f,h)=>idName(f,h.id)
const pulse=f=>f.war.stage===2
// The occupation outlives Oren's return. At six years the garrison can
// cross to the other calendar. Recheck on confirmation after visits abroad.
const canRide=(f,i)=>f.fiefs[i]?.taken&&f.plan.filter(j=>j===i).length===1
export const riders=f=>pulse(f)&&f.orders&&canRide(f,f.war.gate)?f.war.gate:-1
const traces=[
  'Every stalk of corn turns to point at the dragon. The riders pour out along the furrows. In the field behind them a girl gets the edge of her saw through the first ear.',
  'The bridge gives a terrific kick and throws the whole white company up into the air. The last horse goes over backwards, its rider still blowing his horn.',
  'A seal in a coat of mail goes down with the anchor chain between her teeth. When she comes up the white fleet has sailed clean out of the water.',
  'The little angels come to life. In a long line they go down the lane opening the stable doors. The first stamp of a hoof shakes the frost off the trees.'
]
export function gateOrders(c,add,preview){
  const f=c.f
  if(!pulse(f))return
  for(const i of new Set(f.plan))if(canRide(f,i)){
    const called=riders(f)===i
    sub(add,'gate'+i,(called?'Shut the gate of ':'Turn the Hunt at ')+lands[i],
      called?'Cancel the sortie.':'Keep one order for the sortie. Lift this occupation and deal 6 damage. Every keep faces 2 extra attack if the wyrm lives. One gate per battle.',()=>{
        f.war.gate=called?-1:i;c.log(preview(f))
      },'The white riders',orders(f))
  }
}
export function campaign(f){
  const w=f.war
  if(!pulse(f))return ''
  return 'Sun eater '+w.hp+'/34 · day '+(w.day+1)+'/5 · incoming '+strike[w.day].join(' / ')+'. '+w.houses.map((h,i)=>courts[i].name+' '+h.keep+'/6'+(alive(f,h)?' with '+kin(f,h)+' in '+lands[person(f,h.id).land]:'')).join(' · ')+
    (f.fiefs.some(d=>d.taken)?'\nGive an occupied fief exactly six years to turn its riders on the dragon in the preview. Keep one order.':'')
}
const roll=(f,i)=>{
  const h=f.war.houses[i],z=courts[i],p=person(f,h.id)
  const bond=!p?'':!alive(f,h)?(f.war.stage<2?'offer lapsed':h.wed?'marriage ended':'oath ended'):
    f.war.stage<2?(h.wed?'betrothed':'oath proposed'):(h.wed?'married':'sworn')
  return z.realm+(h.answer?' · settled':'')+' · '+h.keep+'/6 · wall '+h.wall+(h.aid?' · aid '+h.aid:'')+
  (p?'\n'+z.name+' '+(h.age>=70?'†':h.age)+' & '+p.name+' '+(p.age>=70?'†':p.age)+' · '+bond+' · '+lands[p.land]+
   '\nRides '+h.acts[0]+' · stands '+h.acts[1]+' · walls '+h.acts[2]+' · '+(mission(h,i)?'promise kept':z.vow):' · defends alone')
}
export function embassyText(f){
  const w=f.war
  if(w.picked>=0){
    const z=courts[w.picked]
    return z.name+', '+z.age+' · '+z.title+'\n\n'+z.portrait+' '+z.invite+'\n\n'+z.vow+'\n\nChoose a willing adult. They must have sworn friendship with you. Marriage is open before 60 and within 24 years of the visitor’s age. Iva has given her word to Oren.'
  }
  if(w.stage===3)return (w.hp?'The sun is still in the jaws. '+w.hp+' missing rays.':'The sky has opened.')+'\n\n'+courts.map((_,i)=>roll(f,i)).join('\n\n')
  return [campaign(f)||'Five councils of war. Arrange up to three alliances. Spread them between fiefs to control their actions. You may leave this room to prepare the family.',...courts.map((_,i)=>roll(f,i)),
    'Each allied ruler ages by the years their partner misses. None at home · ride for 5 damage. Six · stand for 2 damage and 4 cover. Twelve · build 2 permanent wall and mend the other keeps by 2. Partners die at 70. Unpaired rulers defend for 2.'].join('\n\n')
}
export function fight(f,old,report){
  if(!pulse(f))return
  const w=f.war,damage=[],cover=[],heal=[0,0,0],reports=[]
  const prior=w.hp,retaliate=strike[w.day],gate=riders(f)
  if(gate>=0){
    spend(f)
    f.fiefs[gate].taken=false
    reports.push(traces[gate]+' The Hunt leaves '+lands[gate]+'.')
  }
  for(const [i,h] of w.houses.entries()){
    const prev=old.war.houses[i],z=courts[i]
    damage[i]=0;cover[i]=h.wall+h.aid
    h.aid=0
    if(!intact(h))continue
    if(!alive(old,prev)){
      cover[i]+=2
      continue
    }
    const p=person(f,h.id),n=f.plan.filter(j=>j===p.land).length
    h.acts[n]++
    h.age=Math.min(70,h.age+12-6*n)
    if(n===0){
      damage[i]=5
      reports.push(z.name+' rides. '+z.raid[(h.acts[n]-1)%2])
    }else if(n===1){
      damage[i]=2;cover[i]+=4
      reports.push(p.name+' and '+z.name+' stand. '+z.meet[Math.min(2,h.acts[n]-1)])
    }else{
      h.wall+=2;cover[i]+=2
      for(let j=0;j<3;j++)if(j!==i)heal[j]+=2
      reports.push(p.name+' builds. '+z.forge)
    }
    if(h.age>=70){
      if(h.wed){p.widowed=z.name;delete p.consort}
      reports.push(z.name+' dies on the last night of the watch. '+z.farewell)
    }
    if(p.age>=70&&h.age<70)reports.push(z.name+' comes to the funeral. '+z.farewell)
  }
  w.hp=Math.max(0,w.hp-damage.reduce((a,b)=>a+b,0)-(gate>=0?6:0))
  if(gate>=0&&w.hp)reports.push('The dragon comes down after the white horses. Every keep takes two more points of attack.')
  const results=[]
  for(const [i,h] of w.houses.entries())if(intact(h)){
    const hit=w.hp?Math.max(0,retaliate[i]+(gate>=0?2:0)-cover[i]):0
    h.keep=Math.max(0,Math.min(6,h.keep+heal[i])-hit)
    if(!intact(h))reports.push(courts[i].lost)
    results.push(courts[i].realm+' '+h.keep+'/6'+(h.id?' · '+courts[i].name+' '+h.age:''))
  }
  report.push('Sun eater '+prior+' → '+w.hp+'. '+results.join(' / ')+'.')
  report.push(dragon[w.day],...reports)
  w.day++
  if(!w.hp||w.day===5||!w.houses.some(intact)){
    w.stage=3
    report.push(w.hp?'The wyrm folds its wings round the light. Return to the embassies to ransom the sun.':'The great black jaws fly apart. For an hour a shower of little gold teeth falls into the sea. Return to the embassies for the peace.')
  }
}
export function warPreview(f,next){
  if(!pulse(f))return ''
  const w=next.war
  const notes=['Sun eater '+f.war.hp+' → '+w.hp+(w.stage===3?' · final battle':'')]
  if(riders(f)>=0)notes.push(lands[riders(f)]+' · the Hunt leaves and deals 6'+(w.hp?' · +2 attack on every keep':''))
  for(const [i,h] of w.houses.entries()){
    const prev=f.war.houses[i]
    if(!intact(prev))continue
    const move=h.acts.findIndex((n,j)=>n!==prev.acts[j])
    const a=move===-1?'defend':['ride','stand','build'][move]
    notes.push(courts[i].name+' · '+a+' · '+(h.keep?h.keep+'/6':'falls')+(h.age===prev.age?'':h.age>=70?' · dies':' · age '+h.age))
  }
  return notes.join('\n')
}
export function watch(c){
  const w=c.f.war
  if(w.stage===3&&!w.hp)grant(c,'dawn','Fought the sun out of the dragon’s mouth','crownFang')
}
function eligible(f,p){
  return adult(p)&&p.id!==2&&!p.consort&&!f.war.houses.some(h=>h.id===p.id)
}

const blocked=(f,p)=>p.id===2?'Iva has already given her word to Oren.':!p.sworn?'Swear friendship with '+p.name+' in the royal household.':!eligible(f,p)?'Pledged elsewhere.':''
function choose(c,add){
  const f=c.f,w=f.war,i=w.picked,z=courts[i],h=w.houses[i]
  sub(add,'cancel','Return to the embassies','',()=>{w.picked=-1;c.log('A little time to consider.')})
  for(const p of living(f).filter(adult)){
    const marry=p.age<60&&Math.abs(p.age-z.age)<=24
    for(const wed of marry?[false,true]:[false]){
      sub(add,(wed?'match':'bind')+p.id,p.name+' · '+p.age+' · '+lands[p.land],wed?'They would marry. A surviving house can raise an heir with two gifts.':'A sworn companion with a free second gift can learn '+gifts[z.gift]+'.',()=>{
        h.id=p.id;h.wed=wed;w.picked=-1
        c.log(p.name+' and '+z.name+' go out into the orchard to speak in private. They come in by the long way. “We agree,” says '+p.name+'. “When you sound the horn, we will '+(wed?'marry':'swear')+'.”')
      },wed?'Propose marriage':'Propose a sword oath',blocked(f,p))
    }
  }
}
function bridal(c,add){
  const f=c.f,w=f.war
  if(w.picked>=0)return choose(c,add)
  for(const [i,h] of w.houses.entries()){
    const z=courts[i]
    sub(add,'offer'+i,h.id?'Withdraw the offer to '+z.name:'Receive '+z.name+' · '+z.realm,h.id?'Clear this match before the campaign.':z.portrait,()=>{
      if(h.id){c.log(alive(f,h)?'The two part on good terms.':z.name+' folds the letter twice and lays it on the tomb.');h.id=0;h.wed=false}
      else{w.picked=i;c.log(z.invite)}
    },'Embassies')
  }
  const signed=w.houses.filter(h=>h.id)
  add('warhorn','Blow the horn of daybreak',{group:'Commit the alliances',disabled:!signed.length?'Arrange at least one alliance.':signed.some(h=>!alive(f,h))?'A partner has died. Withdraw that offer.':'',
    hint:'Finalise the matches. The next five divisions advance the war. Save the sun by dealing 34 damage.'+(signed.length===1?' One pair alone can deal at most 25.':'')+(f.fiefs.some(d=>d.taken)?' Occupying riders can fight for you.':'')
  },()=>{
    w.stage=2
    const lines=[]
    for(const [i,h] of w.houses.entries())if(h.id){
      const p=person(f,h.id),z=courts[i]
      if(h.wed)p.consort=z.name
      else if(p.second<0&&p.gift!==z.gift)p.second=z.gift
      lines.push(p.name+' and '+z.name+(h.wed?' are married. ':' cross swords. ')+z.invite)
    }
    c.log(quiet(f,lines.join('\n\n')+'\n\nA great darkness comes forward over the water. '+campaign(f)))
    grant(c,'war','Led a company against the eater of the sun')
  })
}
const aid=[
  [[2,1],'Send mounted archers','The riders take up positions on the ridges. Behind each saddle rides a dog.'],
  [[1,0,2],'Hire shore carpenters','The carpenters sit astride their planks on the roof of the world with nails sticking out between their teeth.'],
  [[0,1,0,1],'Light the breakwater','You can see the line of fires from the steps of the hall. Now and then a great black wave goes over them.']
]
function intervene(c,add){
  const f=c.f,w=f.war
  if(c.done('hall:walkers')&&!w.steps&&intact(w.houses[1]))sub(add,'dance','Teach Pell the steps from Button Hill','Once in the war. Move the Walking House clear of the entire next attack.',()=>{
    w.steps=true;w.houses[1].aid=12
    c.log('At the first call the great house picks up its skirts. At the second it goes dancing across the ridge, toes pointed, to the astonishment of the entire royal household. Sal’s children would be proud.')
  },'Dancing houses')
  for(const [i,h] of w.houses.entries())if(intact(h)&&!h.aid){
    const [cost,label,prose]=aid[i]
    add('aid'+i,label+' · '+courts[i].realm,{group:'One watch',disabled:orders(f)||short(f,cost),hint:'One order, '+describe(cost)+'. Add 3 cover against the coming attack.'},()=>{
      spend(f,cost);h.aid=3;c.log(prose)
    })
  }
  sub(add,'enemy','Read the five days of darkness','All attacks in order.',()=>c.log('The Long Valley / The Walking House / The Sun Fleet.\n'+strike.map((a,i)=>'Day '+(i+1)+' · '+a.join(' / ')).join('\n')+'\n\nMending comes first. If the beast still lives after your attacks it strikes all three. At zero a keep falls and stays out.'))
}
const returns=[
  ['A pack of dogs is sleeping under a counter at the grain exchange. To find each one a place to live, free Greengold and give it six years.','Fifty-eight doors open, one after the other. The dogs come in as if they have been away a little longer than they meant to be.'],
  ['The Walking House is on its knees. Build a stone keep in the Spurs where the giants can shelter.','You go round the valley in the evening and see a yellow light shining in every window from ankle height all the way up to the stars.'],
  ['The sailors have taken refuge under the harbour wall. Give Merrowick a charter and a free quay.','The ships are small now. Children go out with buckets and carry them into the harbour. With each wave that passes under them they grow a little larger.']
]
function ransom(c,add){
  const f=c.f,w=f.war
  for(const [i,x] of [1,2,2,4].entries())if(f.stock[i]){
    const n=Math.min(f.stock[i],Math.ceil(w.hp/x))
    sub(add,'ransom'+i,'Offer '+n+' '+goods[i],'Buy back '+(n*x)+' of the '+w.hp+' missing rays.',()=>{
      f.stock[i]-=n;w.hp=Math.max(0,w.hp-n*x)
      c.log(w.hp?'The red light between the teeth grows brighter. '+w.hp+' rays left.':'The sun rolls out on to the sand. You take the edge of your cloak and give the poor thing a wipe.')
      if(!w.hp)grant(c,'ransom','Paid the sun’s ransom')
    },'At the dragon’s mouth')
  }
  sub(add,'light','Ask the hearths for a spark','Make a new sun instead. The dragon keeps the old one. No ransom and no dragon tooth.',()=>{
    w.hp=0;w.little=true
    c.log('The first spark goes up from a potter’s kiln. The second comes from the cookshop opposite. Towards morning you see a little red sun tip over the horizon. It has a familiar, homely smell.')
    grant(c,'little','Made a second sun from the fires of the Yearwood')
  },'At the dragon’s mouth')
}
function settle(c,add){
  const f=c.f,w=f.war
  if(w.hp)return ransom(c,add)
  for(const [i,h] of w.houses.entries()){
    const z=courts[i],p=person(f,h.id)
    if(h.answer)continue
    if(!intact(h)&&!w.relief.includes(i)){
      const land=i,ready=free(f,land)&&[f.fiefs[0].years>=6,f.fiefs[1].wall>0,!!f.fiefs[2].law][i]
      add('refuge'+i,'Settle the people of '+z.realm,{group:'Homes for the exiles',hint:returns[i][0],disabled:ready?'':['Free Greengold and give it six years.','Free the Spurs and build a wall.','Free Merrowick and grant its charter.'][i]},()=>{
        w.relief.push(i);c.log(returns[i][1])
      })
      continue
    }
    if(p&&h.wed&&alive(f,h)&&living(f).length<10){
      add('birth'+i,'Welcome the heir of '+z.realm,{group:'At the peace',input:{label:'Name the new heir',initial:z.heir,limit:22},hint:'A royal aged six with '+gifts[z.art]+' and '+gifts[z.second]+'. Choose instead of the embassy gift.'},s=>{
        const child=newKin(f.next++,s||z.heir,6,z.art,p.land,p.id)
        child.second=z.second;child.foreign=z.realm
        f.kin.push(child)
        if(!p.ward)p.ward=child.id
        h.answer='heir'
        c.log(z.giftText+' '+p.name+' takes '+child.name+' by the hand and leads the way into the hall.')
        grant(c,'union','United two kingdoms in a child')
      })
    }
    const reward=mission(h,i)
    add('peace'+i,(reward?'Receive a gift from ':'Take leave of ')+z.realm,{group:'At the peace',hint:reward?c.item(z.giftItem).name+'. Close this embassy.':'Receive 2 '+goods[z.gift]+'. Close this embassy.'},()=>{
      if(reward)c.give(z.giftItem)
      else {const a=[0,0,0,0];a[z.gift]=2;addGoods(f,a)}
      h.answer=reward?'gift':'leave'
      c.log(z.farewell+(p&&alive(f,h)?' '+p.name+' and '+z.name+' stay behind together to watch the last of them out of sight.':''))
    })
  }
  if(w.houses.every(h=>h.answer)){
    add('dawn','Open the hall to the morning',{group:'The first light',hint:'Close the campaign and let the three courts put down roots.'},()=>{
      w.stage=4
      c.log(quiet(f,'The first day is a holiday. The second is reserved for cutting the grass in the Long Valley, sweeping the hall of the Walking House and repairing the hulls of the ships. The third, by general agreement, is a holiday too.'))
      grant(c,'morning','Brought the three embassies home')
      if(w.houses.every((h,i)=>mission(h,i)))grant(c,'vows','Kept all three promises to the sovereigns of the dawn')
    })
  }
}
export function embassy(c,add){
  const f=c.f,w=f.war
  back(c,add)
  if(w.stage<2)return bridal(c,add)
  if(w.stage===2)return intervene(c,add)
  settle(c,add)
}
export function warDoor(c,add){
  const f=c.f,w=f.war
  if(f.turn<8||w.stage===4)return
  sub(add,'embassy',w.stage<2?'Receive the three embassies':w.stage===2?'Send aid against the sun eater':'Make peace in the morning',w.stage<2?'Arrange marriages or sword oaths before a five-council war.':w.stage===2?'Support the threatened keeps.':'Make a home for the exiles. Settle the inheritance.',()=>{
    f.page='wars'
    if(!w.stage){
      w.stage=1
      c.log('Something has taken a small bite out of the sun. Then comes a second bite.\n\nThree sovereigns have come to ask for your help. Each will take a willing companion as spouse or sworn friend. They live in the years your house lets fall. Give a royal six years and they will meet in the middle, on a field of battle where the sun may still be saved.')
    }else c.log(embassyText(f))
  },'The three courts')
}


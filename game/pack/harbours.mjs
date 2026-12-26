// Each harbour grants one seal. Its ruling stays even if the original pasture
// is replaced. Returning under the twin's antlers counts as a real arrival.
import {animals,pairs,quarters,landsOf} from './calf.mjs'
const scenes={
  high:'A roof pokes up through the snow like a thumb. An avalanche has buried the grain house. The school has got out by the chimney. “First time I’ve gone up,” says a small sweep, a little dazed. Under the door the wind is pouring in, foot by foot.',
  red:'The smiths at the hot spring have made a set of iron shoes large enough for a country. The smiths from the next valley have made a set of iron nails to go with them. For a week the two groups have sat in a great ring with nobody willing to be the first to get underneath.',
  under:'They have brought two buckets. The river people will let you carry away five measures of clear water for a new spring. One bucket holds seven. One holds three. “Leave the five in the big one,” says the woman with the long pole. “We’ve lost all our cups.”',
  vine:'The traditional greeting takes almost the whole morning. It is halfway through the list of the things the king can do to an animal on his land when the speaker realises he has put the lectern on an animal. A woman in a yellow scarf offers you the floor.',
  still:'On the far bank the late marquis has managed to lose his carriage again. He is walking along the mud in his pumps with four rat dogs and an elderly groom. “Half a crown to the first man who can get me out of this damnable place.”',
  sky:'The ladder is wearing thin. Four young swifts in their second year have tried to go on strike, but when they take their places at the side of the road nobody can get past to read the signs. They would like to take turns.'
}
const done={
  cache:'Six stores per district.',shelf:'One extra grass for the Withers.',forge:'One iron for each future arrival at Kettle Country.',pit:'One extra ore whenever shield sows are fed.',
  spring:'One extra grass for the Throat.',platform:'One extra wolf vote.',flock:'An extra ration in the Throat at each landing in the Red Cantons.',
  house:'One memory of the marquis per arrival at Stillwater.',dogs:'Free wolf gift lesson at the rib den.',
  roost:'One extra grass for the Brow.',union:'Another vote for the smallest family.'
}
const fed=(b,k,n=1)=>b.herds.includes(k)&&b.sizes[k]>=n
function grant(c,key,line){
  const b=c.f.calf
  b.shore=false;b.tales[c.at]=key;b.marks.push(c.at);c.xp('heart',2)
  c.log(line+'\n\nHarbour seal '+b.marks.length+'/6. '+done[key])
  if(b.marks.length===3){
    c.mark('charter','Got a walking country its first charter')
    c.log('A charter. Three impressions, one made with the heel of a shoe. You can hunt emigrants on the three old hills your calf remembers.\n\nA smaller set of prints follows you the whole way home. When your calf stops to listen, a second calf stops too. Thin as paper. Three little hollows on its back. Offer a family from each district to bring the twin up out of the dark.')
  }
  if(b.marks.length===6){
    c.give('packMantle');c.mark('harbours','Won a place at all six harbours')
    c.log('They turn all the ink marks into a coat for you. It smells of six places at once. Where the hood falls open there is a perfect round hole through which you can see the north star. You can now cast the deciding vote alone.')
  }
}
const title=c=>c.place(c.at).name
export function landScene(c){
  const b=c.f.calf
  if(!b.shore)return
  let note=''
  if(c.at==='high')note='Snow before the door '+(5-b.snow)+'/5 cleared · '+b.hour+' hours left before the snow sets.'
  if(c.at==='under')note='Big bucket '+b.big+'/7 · little bucket '+b.small+'/3.'
  if(c.at==='red')note='Heat '+b.heat+'/9 · welds at 7 or 8 · next draught '+[1,-1,2][b.stroke%3]+'.'
  if(c.at==='still')note=c.f.taken.includes('ghost')?'You know exactly how the marquis tastes.':'The dogs catch your scent and go very still.'
  if(c.at==='sky')note='The sign reads: TWO ON DUTY. TWO ASLEEP. LET EVERY BIRD SIT ONCE BEFORE ANYONE SITS TWICE. '+b.swifts.length+'/4 birds have had a turn.'
  return scenes[c.at]+(note?'\n\n'+note:'')
}
export function harbor(c,add){
  const f=c.f,b=f.calf,g='Landing party'
  if(b.tales[c.at])return
  if(!b.shore){
    add('landing','Meet the landing party',{group:g,hours:0,hint:'Hear the case for a harbour seal at '+title(c)+'.'},()=>{
      b.shore=true;c.log(scenes[c.at])
    });return
  }
  add('leavebank','Leave the landing party',{hours:0,group:g},()=>{b.shore=false;c.log('The people will be here on the next crossing.')})
  const act=(id,label,hint,key,line,opts={})=>add('case'+id,label,{group:g,hint:hint+' '+done[key],...opts},()=>grant(c,key,line))
  if(c.at==='high'){
    if(!b.snow){
      act('cache','Reopen the grain cellar','Line the calf’s cold stores with planks.','cache','You make the granary travel. In good years people put a bag in at one end. In bad years somebody else takes it out at the other.')
      act('shelf','Build a winter terrace','Spread seed on the shoulder of the hill.','shelf','The whole school comes out to sow the first field. When it moves they stand stock-still, like a row of very small survey poles.')
    }else {
      const help=fed(b,'hare',2)||f.guard===0||c.trait('dig')>=2
      for(const [id,label,cost,n]of [['paw','Dig with your paws',{},help?3:1],['rope','Haul the roof up',{rope:1},4],['boards','Brace the passage',{wood:1},2]])add('snow'+id,label,{group:g,hint:'Clear '+n+'. Two hares, Dig 2 or the den at Little Ladder makes paws clear three.',cost},()=>{
        b.snow=Math.max(0,b.snow-n);b.hour--
        if(!b.snow)c.log('Light under the door. A pair of frantic black hens comes bowling out of the dark.')
        else if(!b.hour){b.hour=3;b.snow=5;c.log('A soft thump. The drift has filled the doorway again. Rest a moment. Try with some timber or help from the hares.')}
        else c.log('A little more. Now you can smell the hens.')
      })
    }
  }else if(c.at==='under'){
    const finish=()=>grant(c,'spring','The little stream gets away from you at once. Within a week it has chosen a steep bed, a good place for trout and a spot where it would like a mill.')
    if(b.big===5)add('pour','Pour out the spring',{group:g,hint:done.spring},finish)
    else {
      const toSmall=Math.min(3-b.small,b.big),toBig=Math.min(7-b.big,b.small)
      for(const [id,label,big,small]of [
        ['big','Fill seven',7,b.small],['small','Fill three',b.big,3],
        ['emptybig','Empty seven',0,b.small],['emptysmall','Empty three',b.big,0],
        ['tobig','Pour small into big',b.big+toBig,b.small-toBig],['tosmall','Pour big into small',b.big-toSmall,b.small+toSmall]
      ])if(b.big!==big||b.small!==small)add('cup'+id,label,{group:'Two buckets',hours:0,hint:'Leave '+big+' and '+small+'.'},()=>{
        b.big=big;b.small=small;c.log('Seven measures holds '+big+'. Three measures holds '+small+'.')
      })
      if(fed(b,'fish',2)||b.guest==='pike')add('shoal','Get a pike to hold two measures',{group:g,hint:'Displace two from the full bucket. '+done.spring},finish)
    }
  }else if(c.at==='red'){
    if([7,8].includes(b.heat)){
      act('forge','Beat the shoes into bars','Put the iron into circulation.','forge','The cobblers beat the last of the shoes flat by moonlight. They will have steel for a generation.')
      act('pit','Open a foundry on the calf','Make a hot bed for the pigs.','pit','The pigs take out the entire floor of the workshop in the first hour. “About right,” says the smith.')
    }else{
      for(const [id,label,addHeat]of [['breathe','Work the bellows',2],['cool','Douse the rim',-2],['coal','Stoke with timber',4]]){
        const heat=Math.max(0,b.heat+addHeat+[1,-1,2][b.stroke%3])
        add('heat'+id,label,{group:g,hours:id==='coal'?0:1,cost:id==='coal'?{wood:1}:{},hint:'Heat → '+heat+(heat>=9?' · spoils the weld, back to zero.':'.')},()=>{
          b.stroke++;b.heat=heat<9?heat:0
          c.log(heat>=9?'The shoe comes apart in sparks. The smiths pass round the water bottle.':'The iron changes colour. Heat '+heat+'.')
        })
      }
    }
  }else if(c.at==='vine'){
    act('platform','Demand a place on the council','Let the animal speak for the ground.','platform',f.end==='empty'?'The woman recognises you. She lays down her scarf before she lets you pass.':'You speak on behalf of several thousand acres. A great wave of stamping rolls down the hillside.')
    act('flock','Give the flock the floor','Grant the sheep a permanent grazing right.','flock','The bell sheep are carried in on a wide board. Their proposal passes in less than a minute.',{disabled:fed(b,'ram')?'':'Bring bell sheep aboard.'})
  }else if(c.at==='still'){
    act('house','Bring the house to the marquis','Offer a carriage room in one of the antlers.','house','Through the windows, which are on the inside, you can see him at dinner. The groom takes his coat off and eats in his shirtsleeves. On the opposite wall hangs a portrait of your open mouth.',{disabled:fed(b,'ghost')||f.taken.includes('ghost')||c.rank('lore')>=3?'':'Bring the late hunt, catch the marquis or reach Lore 3.'})
    act('dogs','Take in the dogs instead','Leave the marquis waiting.','dogs','You call. One, two, three, four. Five, including the groom. The old man is faster than he looks.')
  }else if(c.at==='sky'){
    if(b.swifts.length===4){
      act('roost','Leave a branch for a permanent roost','Plant a thicket.','roost','With all the swifts at rest for a moment the ladder slowly lays itself down on the grass.')
      act('union','Recognise the union','One extra vote for the smallest family.','union','They sign the instrument in the air. The brief shadow of a signature wobbles over the grass.')
    }else{
      for(const [i,p]of [[0,[1,2]],[1,[1,3]],[2,[2,4]],[3,[2,3]]]){
        const same=p.some(n=>b.swifts.includes(n))
        add('swift'+i,'Rest birds '+p.join(' and '),{group:g,hours:0,hint:same?'A bird would sit twice. Restart the shift.':'Call the other pair to work.'},()=>{
          b.swifts=same?[]:[...b.swifts,...p]
          c.log(same?'One black eye opens. “I’ve been on the bench for an hour.” The steward hands you a clean sheet.':'A soft little thump. Two pairs of wings fold up at once.')
        })
      }
      if(c.state.bag.familiarsThread)add('web','String a temporary ladder',{group:g,cost:{familiarsThread:1},hint:'Rest all four at once.'},()=>{b.swifts=[1,2,3,4];c.log('The red wool takes the strain of the sky.')})
    }
  }
}
export function twin(c,add){
  const b=c.f.calf
  if(b.marks.length<3)return
  if(!b.twin.every(Boolean)){
    for(let i=0;i<3;i++)if(!b.twin[i]){
      const k=b.herds[i]
      add('twin'+i,'Give the twin a family from the '+quarters[i].toLowerCase(),{group:'The shadow country',hint:'One of the '+animals[k].name.toLowerCase()+' crosses over permanently. Send three different kinds to unlock the other three harbours.',disabled:b.twin.includes(k)?'Send a different species.':b.sizes[k]<2?'Grow to two or bring in a new member.':''},()=>{
        b.twin[i]=k;b.sizes[k]--;c.log('The little passenger hesitates. Then it jumps. For the first time you see the shadow of a whole hillside where it lands.')
        if(b.twin.every(Boolean)){
          c.mark('twin','Called a second country out of shadow')
          c.log('There are two of them now. All night they run in the wet grass with their knees high, falling over each other, going back the way they came. The twin remembers every road its sister never took.')
        }
      })
    }
  }else add('reverse',b.reverse?'Follow your own calf':'Follow the twin to the other harbours',{group:'The shadow country',hours:0,hint:'Change all three destinations to the other side of each pasture pair. No family moves.'},()=>{
    b.reverse=!b.reverse;c.log(b.reverse?'You fall in behind the twin. The route goes round the other side of the world.':'You follow the smell of the salt lake back to your own animal.')
  })
  if(b.marks.length===6)add('decree',b.decree?'Return the vote to the families':'Take the deciding vote',{group:'The shadow country',hours:0,hint:'Toggle an absolute majority for your paw.'},()=>{
    b.decree=!b.decree;c.log(b.decree?'Six seals. The family votes are now advisory.':'You hang the coat on a low branch. Every head counts.')
  })
}
export function landing(f,i){
  const b=f.calf,h=b.map[i]
  return landsOf[b.reverse?pairs[i].find(k=>k!==h):h]
}

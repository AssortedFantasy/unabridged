import {weather} from '../weather/climate.mjs'
import {startWeek,titles,dateOf,coins,option,bill,gap,first,remember} from './common.mjs'

export function start(c){
  const f=c.f
  f.started=true;f.firstHour=c.hour+1;f.snap=weather(c,'quay',f.firstHour).temp<7
  c.log('The Pikes will ask for your help through nine weeks in the next two years. Come and go as you like. The household only settles up when you close a week at the table. You never owe them your own money.')
}
function end(c,hours) {
  const f=c.f,b=bill(c)
  const n=b.missing
  if(n){
    f.shorts++
    if(f.shorts>=2&&!f.boarder&&!f.finished&&f.ch<8) {
      f.boarder=true
      c.log('Tib comes across from the bleach field with a folded newspaper and a bag full of things to wash. The first night she walks right out through the front door without waking. The money from her bed goes against the rent. You can help her move again at Penny Stairs.')
    }
    c.log([
      'They make up the difference by selling the black stuff off the best dress. Two yards and a little piece that Mara saves off the shoulder. A rush of air comes through the join on her way to the corner shop.',
      'Bess sets the money down in a saucer without taking off her coat. “I have spare money this week and you haven’t.” She stays by the fire until someone asks after her little boy.',
      'For two days the children eat in the other houses. One day Nell comes back with a great round cake so hastily cut down the middle it leaves a fossil of currant on the board.',
      'There is a general inspection of the things under the bed. The first lot goes for pennies. The next lot is too precious to part with. In the end they go together to the woman who sells things under the bridge.'
    ][(f.shorts-1)%4])
    f.arrears=Math.min(4,n)
    f.bank=0
    if(f.ch<8)c.log('They carry '+coins(f.arrears)+' into next week. The rest is made up.')
  } else {
    f.bank-=b.total;f.arrears=0
    f.kept=(f.kept||0)+1
    c.log('Everything needed this week is paid for. Mara folds the cloth over '+coins(f.bank)+' for the next tight spot.')
  }
  delete f.page
  if(f.ch===8){
    f.finished=true;f.arrears=0
    c.mark('home','Two years at Penny Stairs')
    if(!f.shorts)c.mark('even','No week short at the Pikes’')
    if(f.bank>=12) {
      f.settled=true
      c.log('There is enough put by to pay for next winter’s firing before the price goes up. Mara buys it. You help her make the coal hole tight against the damp. She gets you a warm coat out of what’s left over.')
      c.give('grCoat')
    }
    if(f.bank>=5&&!f.settled)c.log('There is enough to make sure the older girl has her fare both ways for a while. You put it by for her on the shelf.')
    if(f.shorts>=3)c.log('At the foot of the book there is a little addition in a rough hand. “Everything lent back and forth between this house and the next, now level.” You know this for an act of generosity by both sides.')
    f.bank=0
    c.log('The boy takes up the pencil to cross out the last line. “That’s it?” he asks. “That’s for these two years,” you tell him. “There will be another book.”\n\nThe kitchen stays open. Come back to make a meal for the family. You can still visit people, take work in the yard and follow Nell and Tod out into the world.')
    return
  }
  f.ch++;delete f.ready
  f.week=startWeek()
  f.snap=weather(c,'quay',c.hour+hours).temp<7
  if(f.launched)f.bank+=3
  if(f.school==='loft'&&!f.homeward&&!f.studio)f.bank+=2
  if(f.crew&&f.ch<=2)f.week.food+=2
  if(f.private&&f.ch===1)f.bank+=4
  if(f.teacher&&f.school==='town'&&f.ch===4)f.bank+=3
  if(f.ch===4&&f.school==='town'&&!f.kit)c.log('Nell writes to say she has pawned her good boots. There was time enough to get the glass cut that morning but there was no money for the journey across town.')
  if(f.lodging==='room')f.week.food++
  if(f.exchange==='pot'){
    f.week.food++
    c.log('May’s bowl is on the sill. One meal already in.')
  }
  c.log('Penny Stairs · '+titles[f.ch]+'. '+[
    '',
    f.message==='now'?'Mick was gone before dawn. From the impression in a towel it seems that he spent part of the night with his head against the door.':'Mick writes back. Just two words. “I know.”',
    f.boat==='sold'?'The boat is gone from the slip and already others are paying for the space.':f.launched?'Bess has sent an envelope and a bar of soap, the first of many.':'In the yard the smell of fresh tar from somebody else’s bottom work.',
    f.layout==='window'?'Mara has a good trade mending nets by the window. There is a pile on the floor nearly to the height of her shoulders.':'You don’t need to knock on the new door. The light is on in there a little longer every night.',
    f.school==='town'?'There is a letter in the china dog on the shelf and no young woman coming in for her tea.':'Every Tuesday without fail Nell leaves the keys of the sail loft on the hook and goes down to look at the pieces of coloured glass in the shop.',
    f.account==='quiet'?'The book with the new leaf has been put away. On top of it is a letter still in the envelope.':'Mara has put out two cups with saucers and ironed the good cloth.',
    f.year==='river'?'The boat hands are saying they must do it again next year. The children have their doubts.':'The towel from the baths has a willow leaf in the weave. You never quite get it out.',
    f.partner==='invite'?'There are now two people at the kitchen window who know which boat that is going by in the dark.':'On Sundays you have a little time to get your things in order. It’s how you notice the gap on the shelf.',
    f.boy==='board'?'Tod is teaching himself to write the names of boats sideways in a very narrow space.':f.boy==='cut'?'A row of birds runs round the room up where the paper is torn.':'The spaces between the stones outside are white with the scrapings of old paint off little keels.'
  ][f.ch])
}

export function close(c,add) {
  const f=c.f,b=bill(c)
  if(!f.ready)return
  const hours=dateOf(c)
  const who=b.missing?'Short by '+b.missing+'. '+(f.ch===8?'The neighbours cover the rest.':'Carry up to 4 owed next week.'+(f.shorts&&!f.boarder?' Tib will rent the spare bed.':'')):'Carry '+(f.bank-b.total)+' in savings.'
  add('turn',gap(c),{group:'Close this week',hours,hint:who+(hours>1?' Time passes everywhere. Leave to use it elsewhere if you prefer.':'')},()=>end(c,hours))
}
export function accounts(c,add) {
  const f=c.f,w=f.week,b=bill(c)
  const work=option(c,add,'Family afternoons')
  const spend=(id,label,hint,text,fn,free=false)=>{
    if(w[id])return
    work('act'+id,label,text,{repeat:true,hint:hint+(free?' Free afternoon.':''),hours:free?1:3,disabled:!free&&b.left<=0?'No family afternoons left.':''},()=>{
      if(!free)w.used++
      w[id]=true;fn()
    })
  }
  const mending=(f.layout==='window'?5:3)+(f.projects.bench?1:0)
  spend('mend','Baste for Mara','Earn '+coins(mending)+' from mending nets.','You do the tacking. She follows after with two needles, entering the work on opposite sides. The hand that hurt her yesterday is hurting her today. She passes you the last pieces to finish and talks you through them.',()=>{f.bank+=mending},f.layout==='own')
  const load=2+(c.trait('haul')>0?1:0)+(c.rank('wild')>=2?1:0)
  spend('get','Go after driftwood','Add '+load+' fires. Any excess fills the neighbours’ bin for one penny.','By the time you have all the good wood up above the tide you have quite lost the line of your footprints. You lay it end to end on the stones. The warm smell of the salt in it comes out with the last of the water.',()=>{w.fire+=load;if(w.fire>b.heat)f.bank++})
  const portions=2+(c.rank('craft')>=2||c.done('feast:first')?1:0)
  spend('pot','Stretch the pot','Add '+portions+' meals.','You take the bread off the top for the bigger people and boil the heel away into the pot. Nell says that when you are at your very hungriest it’s best to bring the plates down warm so the food will last a long time.',()=>w.food+=portions)
  if(f.ch>0)spend('boy','Spend the afternoon with Tod','Save a meal and find time to help with his reading. Three afternoons open a book of his own.',[
    'He knows the words by their length and their shape on the packet. You turn it upside down. He still knows them. It is not till you put the words on another piece of paper that you find him looking anxiously at your mouth.',
    'He will tell you the whole of a story without a pause but asks why anyone thought of putting it all together in a block so hard to dig the words out of. You cut the block up for him and lay the pieces in the spaces between the cups.',
    'He has begun to put a mark like a bird over the bits he wants to hear again. By the end of the story half the town has wings.',
    'He draws, you read and after a while you swap. The neighbours’ children come round for the funny voices. At his insistence the voices are yours.'
  ][Math.min(3,f.training)],()=>{f.training++;w.food++;c.xp('heart')})
  if(f.ch>=2)spend('crew','Share a yard shift with a neighbour','Four pennies. Take note of an errand that pays extra.',f.crew?'One of the men who brought in the board takes a shallower load and puts it in your arms. “Mind the little one’s fingers.” He has forgotten momentarily that Tod is not here.':'You spend an hour getting the nail bags sorted and two more passing them up through a hole in a hull to a woman you only ever see as far as the elbow.',()=>{f.bank+=4;f.word=true})
  if(f.mother&&f.mickFriend)spend('errand','Take Mick’s mother for a walk','Two meals and two pennies from Mick’s work.','The whole way she is talking about somebody without once using his name. You get her to the bench by the ferry before you recognise in the possessor of all this beauty the little boy you know who lives in the packing case.',()=>{w.food+=2;f.bank+=2})
  if(f.ch>0&&f.ch<6&&f.lodging==='friend'&&!f.boarder)spend('room','Air the room for a night worker','Four pennies for the household.','A woman whose job is to keep the fire from dying under a pot of glue comes here in the mornings to sleep. She has lined the window with old bed socks to give herself a little more darkness.',()=>f.bank+=4,true)
  if(f.ch>0&&!w.rest)spend('rest','Leave the tools where they are','Spend time together. Recover 10 health.','For a while no one is performing any service for anybody, even out of love. The boy lies lengthways along the bottom stair on his back, watching the daylight go out of the high window.',()=>c.heal(10))
}
export function pantry(c,add) {
  const f=c.f,w=f.week,b=bill(c)
  if(b.missing)for(const n of new Set([1,b.missing]))add('pay'+n,'Put in '+coins(n),{group:'The purse',cost:{coin:n},hours:0,hint:'Add to the house purse. Gifts can’t be withdrawn.'},()=>{
    f.bank+=n;c.log('Mara counts it twice, once in your hand and once in hers. “Thank you.”')
  })
  for(const [k,need,label,tags] of [['food',b.plates-w.food,'meals',['food','fruit','grain','vegetable','fish','nut','honey','meat']],['fire',b.heat-w.fire,'fires',['fuel','wood','coal','charcoal','stick']]]){
    if(need<1)continue
    const list=first(c,tags)
    if(!list.length) {
      add('empty'+k,'Give something for '+label,{group:'The cupboard',hours:0,disabled:k==='food'?'Bring food, grain or fruit.':'Bring wood, oil or fuel.'},()=>{})
      continue
    }
    const page=(w[k+'Page']||0)%Math.ceil(list.length/5)
    if(list.length>5)add('next'+k,'More for '+label,{group:'For '+label,hours:0},()=>{w[k+'Page']=page+1;c.log('You try the other shelf.')})
    for(const id of list.slice(page*5,page*5+5)){
      const p=c.item(id),n=(k==='food'&&p.tags.some(t=>['meat','fish','ration'].includes(t)))||p.tags.includes('hardwood')||p.tags.includes('coal')?2:1
      add('store'+k+id,p.name+' · '+n+' for '+label,{group:'For '+label,hours:0,cost:{[id]:1},hint:'For this week only. Surplus goes to the neighbours.'},()=>{
        w[k]+=n
        c.log(k==='food'?'Nell wipes a little space round it on the shelf. This will see them through another part of the week.':'You put it behind the metal guard to keep the little fingers out.')
      })
    }
  }
}

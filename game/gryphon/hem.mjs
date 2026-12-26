import {day,initial,profile,carry,mapText,label} from './map.mjs'
import {pacts,begin,hearing,hearingActions} from './pacts.mjs'
export function enter(c){
  const f=c.f
  if(!f.map){
    f.map=initial()
    c.log('You crawl under the edge of the king’s cloak. A country lies behind it in permanent night. Here the mills run on birthdays, the dead walk out of Wake to dance, and the people of Glass are forever fighting their reflections.\n\n“Six towns could take the weight,” says a tailor with silver teeth. “Then my lord might lie down. Give the three day towns a road to the three night towns. What sort of country we become depends which roads you make.”')
  }else c.log('A rustle of silk like a summer shower. The frame waits for you.')
  c.move('gryphonHem')
}
const endings={
  pairs:'The three free cities',
  tree:'The second reign',
  ring:'The turning country'
}
export function settle(c,id){
  const f=c.f
  f.realm=id;f.sealed={...f.map}
  c.mark('realm',endings[id])
  c.give('gryphonWings')
  c.xp('heart',3)
  if(id==='pairs')c.log('With three cuts Doff makes three cloaks. Whole provinces fly off into the blue, each with its night country stitched to its back. The old king lies down at last. He goes to sleep with one ear under the sea.\n\nThree little courts issue you a single passport. They can agree on very little else.')
  if(id==='tree')c.log(f.ruler==='boy'?'Berwin plays with it a moment before he gives it to a child. His daughter calls him Your Majesty precisely once. Together they help the old king lie down. You spend the night listening to his heart go slow.':'Doff lays the toy on a narrow shelf above her throne. She asks her father how she looks. “Like your mother on a good day,” he says. At her first word of command the old king sinks gratefully into the sea.')
  if(id==='ring')c.log('The king lets go and falls asleep. For the first time in the long history of the lining there is a dawn. All over Wake people open their mouths and stick out their tongues, as if the light might taste of something.\n\nThe first night falls on Feast. The bellfounders come outside carrying lamps and look at the stars for a very long time.')
  c.log('Crumb and Thimble go down on one knee. They will carry you anywhere now. The tailor leaves you a working model for any unfinished charters.')
}
export function finalKit(c,id){
  const f=c.f
  return {
    fruit:day.map(k=>f.map[k]),extra:f.naps||0,
    hpBonus:(f.lord?1:0)+(f.dance==='lead'?1:0)+(f.age>=30?1:0),
    slant:id==='ring'
  }
}
export function hemScene(c){
  const f=c.f
  if(f.hearing)return hearing(c)
  if(f.throne)return 'Who will carry the country? Berwin holds out a gloved hand. Doff lays hers on top of it. You can change your mind until the crown is beaten.'
  return (f.realm?endings[f.realm]+' · Model only. The borders stand.\n':'')+mapText(f)
}
function finalActions(c,add,open){
  const f=c.f,{edges,shape}=profile(f.map)
  if(!shape||f.realm)return
  const missing=edges.filter(e=>!f.signed[e])
  const options={group:'The king’s rest',disabled:missing.length?'Sign '+missing.map(label).join(', ')+'.':'',hours:0}
  if(shape==='pairs')add('cut','Make three free cities',{...options,hint:'Final. Divide the cloak peacefully. A separate treasury for each pair.'},()=>settle(c,'pairs'))
  if(shape==='tree')add('sceptre','Choose an heir',{...options,hint:'Win one final battle to put a monarch on the throne. Their guard becomes yours.'},()=>{
    f.throne=true;c.log('The kingdom draws a long breath.')
  })
  if(shape==='ring'){
    if(missing.length)add('waitring','Turn the country',options,()=>{})
    else open(c,add,'ring')
  }
}
export function hem(c,add,open,launch){
  const f=c.f
  if(f.hearing)hearingActions(c,add,open)
  else if(f.throne){
    for(const [key,title] of [['boy','Crown Berwin'],['doff','Crown Doff']]){
      add('crown'+key,title,{hours:0,disabled:key==='boy'&&!(f.age>=18)?'Restore Berwin’s years to at least 18 on the Feast–Mill road.':'',hint:'Final on victory. '+(key==='boy'?'A rider’s guard.':'A smith’s guard.')},()=>{
        f.ruler=key
        f.throne=false
        launch(c,'tree')
      })
    }
    add('delay','Reconsider the crown',{hours:0},()=>{f.throne=false;c.log('You ask for a little more time.')})
  }else{
    if(!f.lift){
      finalActions(c,add,open)
      for(const id of profile(f.map).edges)if(!f.signed[id]){
        if(id[1]==='G')open(c,add,id)
        else add('hear'+id,label(id)+' · '+pacts[id][0],{group:'Charters',hours:0,hint:pacts[id][1]},()=>begin(c,id))
      }
      if(f.realm){
        const title={pairs:'Open the three treasuries',tree:'Muster the royal guard',ring:'Gather dawn silk'}
        const reward=f.realm==='pairs'?'12 coin':f.realm==='tree'?f.ruler==='boy'?'A rope, fish and 5 coin':'Two iron and 5 coin':'A royal bolt and a gem'
        add('due',title[f.realm],{group:'Crown dues',hint:reward+' every three days.',disabled:c.hour<f.due?'In '+(f.due-c.hour)+' hours.':''},()=>{
          if(f.realm==='pairs')c.give('coin',12)
          if(f.realm==='tree'){
            if(f.ruler==='boy'){c.give('rope');c.give('fish')}else c.give('iron',2)
            c.give('coin',5)
          }
          if(f.realm==='ring'){c.give('gryphonBolt');c.give('gem')}
          f.due=c.hour+72;c.log('A black and white feather tied with a scrap of gold thread is the receipt for your pension.')
        })
      }
    }
    carry(c,add)
  }
  add('out','Climb back to the mews',{group:'Travel',hours:0,hint:'Keep your work.'},()=>{c.move('gryphonCote');c.log('The hem lifts like a tent flap.')})
}

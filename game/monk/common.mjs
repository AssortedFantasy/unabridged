// The fork in the road is permanent. A vow is deliberately renewable, so a
// student can make, test, break and re-interpret a promise on a single save.
export const styles=['Root','Rain','Hollow']
export const names=['Abbot Mallow','Hett of the Nine Pools','Sister Flint']
export const titles=['The stair','The baths','The circle']
export const verses={
  carry:['Carry only what you can put down','After a Root technique restore one breath, once per exchange.'],
  river:['A river will take the shape of its banks','After a Rain technique mend one balance, once per exchange.'],
  guest:['Leave a place at table for your enemy','After a Hollow technique give the opponent two doubts, once per exchange.'],
  salt:['No man can cross the same salt twice','Break two guard and plant two doubts, once per exchange.'],
  debt:['An injury has more than one author','When below three balance, recover three and turn an attack aside. Once per exchange.'],
  empty:['Name the thing that is missing','When the ground changes, restore all breath. Once per exchange.']
}
export const vows={
  open:['Open Palm','No strikes. Begin every match with two doubts in your opponent’s mind.'],
  stone:['Iron Post','No sidesteps. Gain two maximum balance.'],
  few:['Little Breath','Three breath at most. Doubt from a successful reply is increased by one.'],
  none:['No vow','All techniques and all five breaths.']
}
export const keys=['step','water','ring']
export const tier=f=>f.depth.reduce((a,b)=>a+(b>0?1:0),0)
export const seals=f=>f.depth.reduce((a,b)=>a+b,0)
export const arts=f=>f.depth.map((n,i)=>titles[i]+' '+n+'/3').join(' • ')
export function learn(c,k){
  const f=c.f
  if(f.texts.includes(k))return
  f.texts.push(k)
  if(!f.text)f.text=k
  c.log('Verse collected • “'+verses[k][0]+'.” '+verses[k][1]+' Choose your verse in the sitting hall.')
}
export function begin(c,kind,params){
  c.f.game={kind,at:c.at,...params}
}
export function awake(c,stage,mark,text){
  if(!c.mark(stage,mark))return
  c.f.eyes.push(stage);c.log(text)
}
export function finish(c,i,n,text){
  const f=c.f
  f.game=null
  if(f.depth[i]>n){c.log('The old lesson comes back easily. '+text);return}
  f.depth[i]=n+1
  c.log(text)
  c.xp(['blade','wild','lore'][i],n+1)
  if(!n)learn(c,['carry','river','guest'][i])
  if(n===1)c.log('You can use '+['Shoulder the hill','Run down the wall','Speak the interval'][i]+' in an exchange.')
  if(n===2){
    c.mark('art'+i,'Completed '+names[i]+'’s training')
    c.give(['mkPole','mkBasin','mkCircle'][i])
    c.log(names[i]+' asks you back for a private lesson. Ask here about the night of the accident.')
  }
  if(tier(f)>=1)awake(c,'foot','Heard a foot before it fell','In the next room someone is putting down a foot. You hear the boards accept the weight before the heel touches. For the first time, you know exactly which way a fighter will turn. You are welcome at the wrestling floor.')
  if(tier(f)===3)awake(c,'school','Received the right to teach','You put your bowl out after supper and the youngest child in the room starts copying you. You catch yourself licking it clean to set a good example.\n\nYou may take students at the empty ferry house beyond the wrestling floor.')
  if(seals(f)===9)awake(c,'dark','Saw the weight of a name','In the dark every sleeping body shines a little. Behind each one, attached at the heel by a thread, moves a line of other sleepers. One of them, fifty places back, is the old woman who used to drive the night coach to Brackenford. You remember her smell of dandelion wine.')
}
export function fail(c,text){c.f.game=null;c.log(text+' Start again when you like.')}
export const skillItems={
  mkPole:{name:'Mallow’s yoke',desc:'Two notches cut out where his neck should have gone. Take it to the old coal road for an extra length of shoring.',slot:'back',traits:{haul:3,might:1},tags:'tool hardwood'},
  mkBasin:{name:'The tide basin',desc:'A clay bowl that holds a moving moon. At Candle Fen, recover health by bathing your feet.',slot:'offhand',traits:{spirit:2,sail:1},tags:'ceramic'},
  mkCircle:{name:'Perforated mirror',desc:'A hole in place of a face. At Stillwater, ask for a reply from the dead.',slot:'tool',traits:{sight:2,focus:1},tags:'brass glass'},
  mkCord:{name:'Undyed cord',desc:'A novice’s belt. A particular way of tying it says you need a cup of tea.',slot:'charm',traits:{focus:1}}
}

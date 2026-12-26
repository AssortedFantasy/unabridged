import {countFalls} from './wall.mjs'
const at=p=>'ABCDE'[p%5]+(1+Math.floor(p/5))
const places={
  0:['Cairn','The first king carved two enormous footprints here, side by side. Flowers grow in one and sheep graze in the other.'],
  4:['Nest','The birthing grounds of the white war birds. They fly up to meet a higher mountain.'],
  24:['Throne','Six hundred stairs of red porphyry. At their head, under a gold canopy, a chair big enough for Glory.'],
  6:['Shield','Bronze face down in a barley field. He turns it right side up. The back is covered in the running figures of deer.'],
  8:['Cup','A deep round tarn full of stars, even at midday. He takes it by the handle and drinks it dry.'],
  16:['Hound','She uncoils from around the hill. A thousand years old, and still she wets herself a little at the sight of him.'],
  18:['Harp','He brushes the great cables of the bridge. The note passes under you like a wave at sea.'],
  12:['Glory','You feel the saint shift his weight.'],
}
const memories=[6,8,16,18]
const ends=[0,4,24]
const awake=f=>memories.filter(p=>f.path.includes(p))
const range=f=>f.path.length%2?1:2
const canBend=(c)=>countFalls(c.f.lines)===3||c.wears('fireChain')||c.trait('might')>=3
function destinations(f,d){
  const p=f.path.at(-1)
  return [p-d*5,p+d,p+d*5,p-d].filter(x=>x>=0&&x<25&&!f.path.includes(x)&&Math.abs(x%5-p%5)<=d)
}
export function chart(c){
  const f=c.f,p=f.path.at(-1)
  const cells=Array.from({length:25},(_,i)=>at(i)+' '+(p===i?'YOU':f.path.includes(i)?'lake':places[i]?.[0]||'·'))
  return 'His left step is one square, his right two. Each print fills with boiling water. Jump lakes but never land twice. Only the landing counts. Retrace freely.\n\n'+
    Array.from({length:5},(_,i)=>cells.slice(i*5,i*5+5).join('   ')).join('\n')+
    '\n\nRemembered '+(awake(f).map(x=>places[x][0]).join(', ')||'nothing')+'. Land on Shield, Cup, Hound or Harp to remember. Finish at Cairn with 1, Nest with 2 or Throne with 3. Next foot '+range(f)+'.'
}
const deeds=['Laid Glory down by the old kings','Brought Glory to the nesting grounds','Sat the mountain on the throne','Gave a giant back his name']
const endings=[
  'With the care of a man setting down a sleeping child he lifts the whole city off his head and beds it among the stones. He puts his feet in the prints. “I am so tired.” The sheep come back before his voice has died away.',
  'He stands a long while with his arms stretched out. The herons feel it safe at last to light. In the spring the queen takes a room below the chapel. You can hear the young cracking their shells all along the north wall.',
  'He sits down. The old king has his chair brought out on the balcony and makes himself comfortable too. The first petitioner is a farmer who would like the sun back on his field of beans. The mountain shifts one knee.',
  '“I am Avar,” he says, “and I want to see the sea.” The old king cuts the little clasps on his boots. Six weeks it takes to carry the city down from his head. On the last morning you ride on his palm and give him directions west.',
]
const prizes=['bastionMantle','bastionHeron','bastionCrown','bastionHand']
function end(c,i){
  const f=c.f
  f.end=i;f.phase='after'
  c.mark(['sleep','nest','king','name'][i],deeds[i])
  c.give(prizes[i])
  c.xp(['heart','wild','lore','guile'][i],3)
  c.log(endings[i]+' You keep the '+c.item(prizes[i]).name+'. The lakes he left behind are still boiling.')
}
export function walk(c,add){
  const f=c.f,p=f.path.at(-1),n=awake(f).length
  ends.forEach((x,i)=>{
    if(p===x)add('end'+i,['Let him sleep','Give the birds a home','Seat the mountain'][i],{hint:'End the march here. Keep the '+c.item(prizes[i]).name+'.',disabled:n<i+1?'Remember '+(i+1)+' first.':''},()=>end(c,i))
  })
  if(n===4)add('end3','Ask his name',{hint:'Free him for good and keep the '+c.item(prizes[3]).name+'.'},()=>end(c,3))
  const d=range(f)
  for(const length of [d,3-d]){
    const bend=length!==d
    if(bend&&(!canBend(c)||f.bent))continue
    for(const x of destinations(f,length)){
      const dir=x===p-length?'West':x===p+length?'East':x>p?'South':'North'
      add('step'+x,dir+' to '+at(x)+(places[x]?' • '+places[x][0]:''),{group:bend?'Shorten or lengthen once':'Stride '+d,hint:(bend?'Spend your one change. ':'')+'Next landings • '+(destinations({...f,path:[...f.path,x]},3-d).map(at).join(', ')||'none')},()=>{
        if(bend)f.bent=f.path.length
        f.path.push(x)
        c.log(places[x]?.[1]||'A flock of larks soars between the saint’s feet. '+at(p)+' is a lake behind you.')
      })
    }
  }
  if(f.path.length>1)add('back','Retrace one step',{hours:0,hint:'Recover the previous ground and any change of stride.'},()=>{
    f.path.pop()
    if(f.bent===f.path.length)f.bent=0
    c.log('Fen’s music runs backwards. An enormous foot lifts, taking the water up with it.')
  })
  if(!canBend(c)&&!f.bent)add('bend','Inspect the short stirrup',{hours:0,hint:'Taking all three wards, wearing a Stoke chain or Might 3 allows one change of stride.'},()=>c.log('The stirrup drags a little out of reach, out beyond the battlements.'))
}
export function history(c){
  const f=c.f
  return deeds[f.end]+'. '+f.path.slice(0,-1).map(at).join(' → ')+' now lie under water. '+f.warn.map((w,i)=>['Rye ford','Bell foundry'][i]+' '+(w||'spared')).join(' · ')+'.'
}

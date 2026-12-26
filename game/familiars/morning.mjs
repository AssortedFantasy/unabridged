import {ids,body,skills,traits} from './litter.mjs'
const victims=[
  ['The parson’s cats','A parish has changed hands and the new man wants a white cat. The old man had a black one and a tabby. Both are out in the cold.'],
  ['The last pollinators','Two wild bees are keeping the entire apple crop of a barony going. A great house wants them for its conservatory.'],
  ['Fees in kind','A midwife has paid her rent with two beautiful blind puppies. They are coming home, and even the landlord would like them to get there.'],
  ['The bottle boys','The harbour customs have gone through the ship with a sieve and found two very small sailors in a bottle of grog.'],
  ['A pair of black shoes','A pair of dancing shoes grew feet of their own in the middle of the opening number. Please keep them together.']
]
const brass=[0,1,2,5,8,7,6,3],weather=['a flood','footprint keepers','a double patrol']
export function errand(c){
  const f=c.f,seed=c.rand(8),circuit=brass.map((_,i)=>brass[(i+seed)%8]),v=victims[f.errands%victims.length]
  const challenge=f.errands%3
  const names=['Wood','Steps','Ibis','Court','City','Stair','Fen','Sea','Bay']
  const parcel=[circuit[1],circuit[5]]
  return {name:v[0],into:v[1],start:4,turns:7,parcel,exit:4,
    guards:challenge===2?[circuit,[4,1,4,7,4,3,4,5]]:[circuit],echo:challenge===1,flood:challenge===0,
    job:'Carry both passengers from '+parcel.map(k=>names[k]).join(' and ')+' to City through '+weather[challenge]+'. '+(challenge===1?'Last beat’s squares are also guarded.':'')}
}
export function endings(c,add,create){
  const f=c.f
  const notes=[
    ['meck','Listen to Meck','“I woke up in a ship’s hold. A hundred cages. We were going to a fair. There were owls who could tell the weather and dogs with good teeth. Nothing remarkable in my cage except that I could get out.\n\n“I drew a lead in the straw. Every one of them went home. For some of them home was worse. They came to see me about it and I found myself putting them back. Over and over.”'],
    ['bette','Go down to the river with Bette','She takes a long time choosing a stone to throw in. “I was going fishing. That was all. When he felt a tug he made certain I’d been stolen too.” She licks her paw. “I should have taken him with me. It’s nice down here.”']
  ]
  for(const [id,label,line]of notes)if(!f[id])add(id,label,{hours:0},()=>{f[id]=true;c.log(line)})
  if(f.meck&&f.bette&&!f.pact){
    for(const [id,label,hint,line]of [
      ['cut','Cut both ends free','Permanent. Any sleeper can come to you instantly. Changing bodies anywhere on the lead takes no time.','You hold the wool up while Bette chews. She runs into the stream, stops a moment to feel the water going past her legs and swims out of sight.\n\nMeck learns to cook. He learns to go to sleep with nobody on his feet. One Friday a lump of wet dog climbs through the kitchen window and upsets his dinner.'],
      ['knot','Make a loop for two','Permanent. Spend red thread to borrow all the traits of one other animal alongside your own.','You show them the knot. It slips the instant either of them shakes it. Both try, several times.\n\nAfter that you see them fishing in the places where the river is dangerous. One on the bank, one in the water. Taking turns.']
    ])add(id,label,{hours:0,hint},()=>{
      f.pact=id;c.log(line);c.mark(id,id==='cut'?'Let the spaniel come and go':'Made a lead that comes off')
    })
  }
  add('errand','Take the next rescue',{hint:'Seven beats. Six coin and a red thread. Double thread and ten coin for a clean run.'},()=>{
    const m=errand(c);f.run=create(c,m);c.log(m.into)
  })
}
// These powers only appear on the open lead. A knot is a standing choice,
// even when its subject wakes. The animal cannot stack with itself.
export function loop(c,add){
  const f=c.f
  if(f.pact!=='knot')return
  for(const id of [...ids,'wolf'])if(body(f,id)&&id!==f.rider&&id!==f.loop){
    add('tie'+id,'Loop in '+body(f,id).name,{group:'One loop for two',hours:0,cost:{familiarsThread:1},hint:traits(skills(f,id))+'. Replaces the other end. No double bonus in that body.'},()=>{
      f.loop=id;c.log('Two necks in the same loop. You could be a mile apart.')
    })
  }
  if(f.loop)add('untie','Slip the knot with '+body(f,f.loop).name,{group:'One loop for two',hours:0},()=>{f.loop='';c.log('You shake yourself out all over.')})
}

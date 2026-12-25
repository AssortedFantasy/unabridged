// The name at the bottom. There are three independent proofs of the right
// to the grave. Work, testimony and force can be mixed. The three winters
// are voluntary rematches, independent of the original verdict.
import {here,id} from './atlas.mjs'
import {on,wake,grant,token} from './goods.mjs'
import {occupied,begin} from './war.mjs'
import {join,section,put,mood,pressure,hit} from './base.mjs'

const clues=[
  [66,'A child','I lower my hand. Small fingers close around my thumb. A voice above me says, “She said I could have the spoons when she was done.”'],
  [71,'A wife','Somebody has begun to fall in step with the woman on the far side of the well. A little way ahead of her she feels for the other person’s hand. “I wish she had said he was coming too.”'],
  [75,'A builder','On the palm a signature. On the wrist a counter-signature. These are the hands of the people who kept on working long after the last bell, not knowing what it meant. They put their names here in case somebody ever asked.']
]
const proof=['a memory','a passage','a consequence']
export const endStart=()=>({testimony:[],claim:[],echo:'',choice:'',lost:'',cut:'',eastWind:false,souls:0,firstSeen:false})
export function fallText(c) {
  const n=here(c),f=c.f
  if(n===64)return 'At the edge of the sky a man is explaining to his children how a body comes to weigh more than the world. He uses their little coats for weights. I can feel the downward pull wherever the sun goes out. Carry spirit or bring daylight.'
  if(n===73)return 'The names are all incomplete. The missing sound is different for every letter. I could use an old story to fill the gap. If I did it would no longer be mine.'
  if(n===78) return (f.echo?'The first name · '+f.echo:'There is a blank where a name ought to be. Some testimony survives at 5C1, 5D2 and 5D3. The other copies are on the hill at 5B3 and behind the three chairs at 5B4.')+
    '\n\n'+join(proof.map((k,i)=>f.claim.includes(i)?k+' proved':k+' needed'))+'.'
  if(n===79) {
    if(!f.wins[79])return 'It has taken him all the years of the world to cross this field. He calls out the same word in every language there has been. It means “wait”.\n\nI need three proofs before he can hear me. Visit the First Grave to the west. Or take a stand now, prepared or not. The first blow of a gale is nine points or more.'
    return f.choice?'Above the plain the last light of day has lingered long enough for me to see him reach the other side. Winter victories · '+f.ordeal+'/3.':'He has come as far as anyone can come alone. What is left is to bury her.'
  }
}
export function lateLead(c) {
  const f=c.f
  if(f.choice)return f.cut?'A two-way door connects '+c.place(f.cut).name+' with 5D4.':'The old country is open for the three winters.'
  if(f.wins[79])return 'Finish the burial at 5D4.'
  if(f.seen.some(n=>n>=64))return 'Name the first dead at 5C4. The mourner waits at 5D4.'
  return 'Follow the Cut Stair or make a way down. The first grave is at 5C4.'
}
function resting(c,add) {
  const f=c.f,g=section(add,'The first grave')
  if(!f.echo) {
    const source=f.testimony.length===3 || f.lost || !occupied(f,77) || c.done('after:answer')
    g('name','Give her back her name','Hear three witnesses, take a name from the hill, settle the Only Witness, or carry Dene’s answer to Sol at Stillwater.',()=>{
      f.echo='Iven'
      c.give('ctName')
      c.log('I have heard it before. The thing the widows call from one boat to another when they lose sight of land. Iven. A woman lay down in a garden to have a child and did not get up again. It took the people of the world nearly a year to know what had happened.')
      c.xp('lore',3)
      c.mark('iven','Remembered the first dead woman')
      wake(c,'vision')
    },{disabled:source?'':'Find a witness or a record first'})
    return
  }
  const opts=[
    ['Recite the names of the living','Three witnesses, six awakened relics or lore and focus 8.',f.testimony.length>=3||f.awake.length>=6||c.rank('lore')+c.trait('focus')>=8,
      'All the names I know. The syllables run into each other and toward the end a little dog comes up out of the grass to answer to one.'],
    ['Lay a road across the grave','Dig twelve passages, finish two convoys, or reach craft and dig 8.',Object.keys(f.breaches).length>=12||f.given.length>=2||c.rank('craft')+c.trait('dig')>=8,
      'I put a flat piece of stone where a man might sit to tie a shoe. I cut a little ditch alongside for the rain to run into. By the time I look up there are already people using the road.'],
    ['Bring an answer from the world above','Mercy in five fights, three stranger burials, or heart and speech 8.',f.paroles.length>=5||f.buried.length>=3||c.rank('heart')+c.trait('speech')>=8,
      'I say that I have seen what follows. That every person as far up as the sea comes to a place like this. That it is very seldom the end of the trouble.']
  ]
  for(const [i,[name,hint,ok,line]] of opts.entries())if(!f.claim.includes(i))g('proof'+i,name,hint,()=>{
    f.claim.push(i);c.log(line)
    if(f.claim.length===3)c.log('The footsteps stop. A man in a white shirt is waiting at the far side of the field.')
  },{disabled:ok?'':hint})
}
function country(c,add,x) {
  const f=c.f,g=section(add,'The First Mourner')
  if(!f.wins[79]) {
    g('last','Stand in the road','84 vigor, 18 guard or 40 resolve. Expect heavy blows. Retreat remains possible.',()=>begin(c,79))
    if(f.claim.length===3 && c.has('ctName'))g('mourn','Give the three proofs','Settle this without a fight.',()=>{
      f.wins[79]='hearing'
      c.mark('oldest','Met the First Mourner in the open country')
      c.mark('witness','Brought the world to bear witness for Iven')
      grant(c,'Sun')
      c.log('He puts his face against my chest. His hair is dirty. It has the smell of someone who has been ill for a very long time and has not been able to turn his head. “You got here quickly,” he says.')
    })
    return
  }
  if(!f.choice) {
    const words=[
      ['stone','Cover her with stone','Make a refuge on the plain. Keep the name.','I find him later, lying on his side with one cheek against the new stone, his mouth open like a child’s. On the road above us the men carrying stretchers begin to lower them softly to earth.'],
      ['air','Carry her into the air','Set ordinary sunlight in every chamber of the Lower Sky. The old fields still act.','We take a corner each. For once the wind comes up when I need it to. It takes the weight from the middle of the sheet first and lifts her up into the early morning.'],
      ['garden','Put her back in the garden','Needs the third chair’s awakened ring. Grow a return passage to Brackenford Green.','I carry her down the long row of potatoes to the place where she used to sit. The first thing to grow is an onion, and then the little white flowers on the onions, and in the morning a grass path right up to the well.']
    ]
    for(const [key,label,hint,line] of words)g(key,label,hint,()=>{
      f.choice=key
      if(key==='stone')f.forts[79]={...f.forts[79],cot:true}
      if(key==='air')for(let i=64;i<80;i++)f.taps['sun'+i]=true
      if(key==='garden')f.cross.push(79)
      c.log(line)
      c.mark(key,'Finished the Long Funeral')
      c.give('gem',4);c.xp('heart',4)
    },{disabled:key==='garden'&&!on(c,'Ring')?'Wear the ring, wake it at the First Grave':''})
  } else {
    if(f.ordeal<3 || !f.found.includes('Law')||!f.found.includes('Sun')) {
      const level=Math.min(3,1+f.ordeal)
      g('winter','Return in winter '+level,'Optional rematch. '+(84+10*level)+' vigor or '+(40+6*level)+' resolve. Hits +'+(2*level)+'. Cut down for the sword, spare for the sun.',()=>{
        begin(c,79,level)
      })
    }
    if(on(c,'Law')&&!f.cut)for(const [k,dest] of [['abbey','ruin'],['market','market'],['still','still']]) {
      g('door'+k,'Cut through to '+c.place(dest).name,'One permanent two-way door.',()=>{
        f.cut=dest
        c.log('The sword runs out of the air as if out of a stiff cloth. From the cut I hear the voices of people I know.')
      })
    }
  }
}
export function ending(c,add) {
  const f=c.f,n=here(c),row=clues.find(t=>t[0]===n)
  const a=section(add,'Witnesses')
  if(row&&!f.testimony.includes(n))a('hear','Listen · '+row[1],'Receive testimony for the grave.',()=>{
    f.testimony.push(n);wake(c,'vision')
    c.log(row[2]);c.xp('lore',2)
  })
  if(n===64&&!f.sky)a('weight','Learn to carry the sky','Lose one less health to starfall.',()=>{
    f.sky=true;c.log('The little boy shows me where to put my foot first. Toes down. Let the sky take a little of the weight before the heel comes down.')
  })
  if(n===73 && !f.lost) {
    if(on(c,'Word'))a('copy','Use the Last page','Copy the names without loss.',()=>{
      f.lost='copy';c.log('The white letters rise out of the paper and hang for an instant above the hill. I see the first name in a strip of shade between two others.')
    })
    for(const k of f.awake.filter(k=>k!=='Word').slice(0,4))a('lose'+k,'Let the hill forget '+c.item(token(k)).name,'Lose the awakening. It can be earned again. Recover a name.',()=>{
      f.lost=k
      f.awake=f.awake.filter(x=>x!==k)
      c.log('Where the story of the relic was, I can see an opening through the old vowels. Someone’s breath comes through it.')
    })
  }
  if(n===78)resting(c,add)
  if(n===79)country(c,add)
  if(f.cut&&(n===79||c.at===f.cut)) {
    const target=n===79?f.cut:id(79)
    a('through','Step through to '+c.place(target).name,'The opening in the sky.',()=>{
      c.move(target)
      c.log('I duck my head at the place where the blade caught.')
    })
  }
}

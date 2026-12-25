// A lawful visit can outlast the shift. Invitations wait at Stillwater.
// Once a visitor steps ashore their day runs on the living clock.
const walks={
  'Jory':['Take Jory ashore','Orr Ferry or Shingle Bay','“I know she took another lad after me. Only I’d like to see if she still dips a little on the left.” He unfolds a drawing of a boat.'],
  'The Abbess of Silt':['Carry the abbess’s stone','Last Court, or wait quietly at Stillwater','She puts a stone in your hand. You hear the charge inside it. Someone rang the bells when the river broke its banks. A woman who had taken a vow. The court is waiting to hear which one.'],
  'Mum Bream':['Take Mum to breakfast','Fox and Firkin with a loaf, or the Green with ink','“We’re having a little bit of a difficulty with the headstone. Would you come and see what they’ve done to it?” She counts seventeen heads across the river, then starts again.']
}
const accounts={
  mended:'Jory takes the file out of his shirt pocket. “I’m afraid I forgot to give this back.”',
  aboard:'Jory is a little out of breath. “The boat was off the coast of Ul when they called my name.”',
  silence:'There’s no stone on the desk this time. The abbess waits for you to speak first.',
  testimony:'The abbess has filled in her own name. Under witnesses she has put a little drawing of a bell.',
  breakfast:'“Phyllis,” says Mum Bream, very distinctly. “They’ve got the bill to prove it.”',
  stone:'Mum Bream has signed the new application in a hand you recognise from the stone. MOTHER OF SEVENTEEN.'
}
export const applicant=(f,name)=>accounts[f.outings[name]]
export function invite(c,name){
  const f=c.f
  if(!walks[name]||f.outings[name]||f.walker?.name===name)return
  delete f.missed[name]
  f.outings[name]='waiting'
  c.log(name+' asks for company on the day out. Meet at Stillwater when you’re ready.')
}
export function itinerary(c){
  const f=c.f,w=f.walker
  const waiting=Object.keys(f.outings).filter(name=>f.outings[name]==='waiting')
  const missed=Object.keys(f.missed)
  return [w&&w.name+' · '+walks[w.name][1]+' · '+(w.until-c.hour)+'h to go.',
    waiting.length?'Waiting at Stillwater for a day out · '+waiting.join(', ')+'.':'',
    missed.length?'Reopen a missed visit at Small Mercies · '+missed.join(', ')+'.':''].filter(Boolean).join(' ')
}
export function sunset(c,from,to){
  const f=c.f,w=f.walker
  if(!w||to<w.until)return
  c.log('All at once the hand through your arm weighs nothing. '+w.name+' has gone back to Aul. You can reopen the file at Small Mercies for another day.')
  f.missed[w.name]=true
  delete f.outings[w.name]
  f.walker=null
}
export function accompany(c,add){
  const f=c.f,w=f.walker,group='A day among the living'
  if(!w){
    if(c.at==='still')Object.entries(walks).forEach(([name,[label,to,story]],i)=>{
      if(f.outings[name]!=='waiting')return
      add('escort'+i,label,{group,hours:0,hint:'Start a 24-hour visit. '+to+'.'},()=>{
        f.walker={name,until:c.hour+24}
        c.log(story+' You have a day together. '+to+'.')
      })
    })
    return
  }
  function end(at,key,label,opts,result,line,reward){
    if(c.at!==at)return
    add(key,label,{group,...opts},()=>{
      f.outings[w.name]=result
      f.walker=null
      reward()
      c.log(line)
      c.mark('visit'+key,label)
    })
  }
  if(w.name==='Jory'){
    end('quay','moor','Show Jory the boat in dry dock',{hint:'Stay for the repairs. Receive two rope.'},'mended',
      'He asks for a file. All morning he sits under the big wooden belly taking the burrs off nails. At noon the new boy comes down to look. Jory takes a foot in his hand and feels the scar in exactly the right place.',()=>c.give('rope',2))
    end('coast','launch','Put Jory back aboard',{cost:{rope:1},hint:'Spend a rope for a permanent extra point of satchel capacity.'},'aboard',
      'The boat dips. Jory leaps. When the side comes up again a small blue anchor has been added to the paintwork below the name. A sailor’s knot in the handle of your bag lets it hang a little lower.',()=>c.xp('wild',3))
  } else if(w.name==='The Abbess of Silt'){
    end('still','quiet','Sit in silence by the river',{hours:4,hint:'Spend four hours together. Keep the stone for one permanent point of concealment.'},'silence',
      'A procession goes by. Every woman in it puts a stone on the bank. After the last woman there is a whole staircase going down into the water. The abbess takes the stairs. Nothing inside your bag has made a noise since.',()=>c.xp('heart',2))
    end('court','bells','Give evidence before the bells',{hint:'Speak up for the bell ringer. Earn four votes in Aul.'},'testimony',
      'The little stone begins to ring. Every woman in the gallery stands up to confess. There are old women here, men’s mothers, who were newborns the day the water came over the wall. You find four names on your list of sponsors.',()=>{f.public+=4})
  } else {
    end('inn','breakfast','Find room for eighteen at the Fox',{cost:{bread:1},hint:'Feed her family. They send six stew to Eight Ladles Lane.'},'breakfast',
      '“Phyllis,” says the landlord without looking up. “You can’t have the long table on a Thursday.” None of them is willing to trust him until he brings out a bill she never paid. The children are still laughing over the items when she leaves.',()=>{f.stew+=6})
    end('green','stone','Take a rubbing of the stone',{cost:{ink:1},hint:'Let her decide what goes on it. Receive a glass pear.'},'stone',
      'MOTHER, it says, in letters as tall as your legs. She adds OF SEVENTEEN in a neat black hand. “They can leave the name off,” she says. “There won’t be another of me.” She gives you the pear she was going to leave on the grave.',()=>{f.fruit++})
  }
}

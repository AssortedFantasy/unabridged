import {pairName,colour,show,contacts,fold,curls,label,face} from './faces.mjs'

// Every face occurs four times. Duplicates of the same pair in another colour
// touch different organs and have a completely different social relationship.
export const meetings={
  B12:['A very short marriage','Bit tells Hum she would like the divorce now. He laughs. He starts again, years younger. “Hello. My name is Hum.” They married by relay, with nine people between them. O handled their correspondence after the birth.'],
  B14:['How to run','Rye beats like a heart. “I was a runner. The fastest.” Bit shows you how it works. You stay exactly where you are, and tell the person in front that you are them. If they agree, you move on. She refuses to give him her name back.'],
  B15:['A hole in the census','“Sign here for the remains of your daughter.” Bit holds the death roll up to the light. Six people, six signatures. “Toll. Who counted us?” The statistician measures the silence in which a seventh mouth is breathing.'],
  B24:['Music for a stranger','You hear the first song ever written in harmony here. The two voices are a mile apart in pitch. “We wrote this together,” Hum says. “Funny how quietly a song comes out when you finally agree on the words.”'],
  B25:['How to be a father','“You promised you’d speak to her.” Hum chokes on Toll’s allegation. “I did.” He recites the voyage of the first six fish, word for word. It was the only remark his own father made to him. He thought you got one.'],
  B45:['The long account','Rye challenges the count. Toll obliges with the names of all the disappeared until his voice cracks and you begin to understand how long the street used to be. Rye’s true name is in the middle. He stops his ears.'],
  G23:['In the widow’s pupil','A reflection in Gill’s golden skin shows Hum, very small, at work on a splint. There is no image of Gill. “I was jealous,” he says. “I used to wonder if you could see more of her than me.” Gill unfolds a picture of O, end on. It is a perfect sun.'],
  G25:['Natural history','Toll has a theory that everyone but Toll is a single beast and he has spent his life looking at its two lips. Hum experiments with a very long yawn. Toll turns pale. “Please. There are certain things I’d rather be wrong about.”'],
  G26:['Tomorrows','Pip has been putting by all the evenings when the two ends turn black. She shows her collection to Hum. He puts them in order. Only every other day is getting shorter. Their universe goes round a wheel.'],
  G35:['The scene of the crime','Toll shows Gill his last record of O. Her two ends move in the same direction, closer and closer together, until there is only a point. Gill turns the film over. “Watch that corner again. What’s she standing on?”'],
  G36:['A person from overhead','Gill realises that Pip occupies both her eyes at once. She cries out. Pip pretends to faint and Gill, suddenly fascinated, asks her to do it again. They want you to tell them what shape a whole person is.'],
  G56:['A warrant for the sky','Pip presents Toll with a view through the cut. “I will need to know the number of the teeth and the name of the owner.” Above them your lips draw back in a smile. Pip sends in an estimate under seal.'],
  R13:['The taste of a name','Gill and Bit share O’s favourite meal. A square of warm fat with a little pocket of cold in the middle. Bit cannot forgive how well Gill knows the recipe. Then Gill sucks one side flat, as O always did.'],
  R14:['The first wound','Rye’s blue side has been aching since birth. Bit puts an ear to his red side and listens. The original road runs on through the middle of him. There is traffic in there. A little further along, someone is building a bridge.'],
  R16:['The small guest','Pip finds a second pulse in Bit. “Are you going to have another baby?” “No,” says Bit. “I’m making room for the first one.” They practise taking turns being small enough to live in each other.'],
  R34:['A lover’s knot','“How did you and O ever meet?” Rye asks. Gill lets him feel the scar. Once she had been the kernel of a very large fruit. O ate the whole thing. For a little while the two of them lived in a place with no horizon.'],
  R36:['Supper for a dead woman','Gill shows Pip how to leave a seat for the departed. You point out that there is no seat. “Exactly.” For the duration of a tiny feast they keep the ends of their bodies a hair apart. A crumb slips sideways into the gap.'],
  R46:['A race to the wall','Pip challenges Rye to run to the end of the universe. He makes her shake on letting him win. When she agrees he takes one long breath and relaxes into her hand. She wasn’t expecting a little death. Neither were you. He opens an eye.']
}
const finds={
  R:'Under the heat of their joined mouths a crumb disappears sideways. You follow the warmth into the glass.',
  B:'Out of time with their speech is a faint, persistent tapping. It comes from a place neither mouth can point at.',
  G:'For a moment you see the street from the side, reflected in a seventh eye.'
}
export const missing=f=>['R','B','G'].filter(k=>!f.met.some(id=>id[0]===k))
export const matching=f=>contacts(f.line)
export const ready=f=>f.saved&&!missing(f).length
export const joinText=p=>pairName(p)+' ('+colour[p[0]]+')'
export const nextStreet=f=>!ready(f)?'Find O through a '+missing(f).map(x=>colour[x]).join(' and a ')+' meeting.':'A trail to O opens in the glass.'
export function streetScene(c){
  const f=c.f,edges=matching(f)
  return show(f.line)+'\n\nThe ends touch too. '+(edges.length?edges.length+' matching seams.':'No seams match.')+' R red shares heat, B blue speech, G gold sight. Fold either end to change neighbours.\n\n'+
    (f.met.length===18?'You’ve heard all eighteen meetings.':f.met.length+'/18 meetings. '+(!ready(f)?nextStreet(f):!f.found?nextStreet(f):'Match all six seams to grow a history in glass.'))
}
function meet(c,id){
  const f=c.f,fresh=missing(f).includes(id[0])
  f.met.push(id)
  c.log(meetings[id][1])
  if(fresh){
    c.log(finds[id[0]]);c.xp('lore')
    if(ready(f)){
      c.mark('map','Found a direction the street had no word for')
      c.log('You put the three traces together. A flat field opens in the glass and a voice says, “Dear parents, if you’re getting this, I’m the first person in history who’s managed to get lost.”')
    }
  }
  if(f.met.length===18){
    c.mark('every','Heard both sides of every citizen')
    c.give('continuumSleeve');c.xp('heart',3)
    c.log('They give you a sleeve with six little wrists. Each hand on it is holding another. You can have a very good idea of being loved without knowing by whom.')
  }
}
function read(c,add){
  const f=c.f
  for(const k of Object.keys(meetings).filter(k=>k[0]===f.page)){
    const heard=f.met.includes(k),here=matching(f).includes(k)
    const summon=!heard&&!here&&f.met.length>=6
    add('book'+k,pairName(k)+' · '+(heard?'heard':here?'now':summon?'introduce':'apart'),{hours:summon?2:0,group:'The '+colour[f.page]+' mouths',hint:summon?'Rearrange the street and hear “'+meetings[k][0]+'”.':heard?meetings[k][0]:'Match both '+colour[f.page]+' mouths to hear “'+meetings[k][0]+'”.',disabled:heard||here||summon?'':'Bring them together, or hear six meetings to arrange introductions.'},()=>{
      if(summon){
        const a=+k[1],b=+k[2]
        f.line=[face(-a)===k[0]?a:-a,face(b)===k[0]?b:-b,...f.line.filter(x=>Math.abs(x)!==a&&Math.abs(x)!==b)]
      }
      if(heard)c.log(meetings[k][1])
      else meet(c,k)
    })
  }
  add('shut','Close the book',{hours:0},()=>{f.page='';c.log('The ink on the last page hasn’t dried yet.')})
}
export function street(c,add){
  const f=c.f
  if(f.page)return read(c,add)
  for(const id of matching(f))if(!f.met.includes(id)){
    add('hear'+id,joinText(id),{hours:0,group:'New neighbours',hint:meetings[id][0]},()=>meet(c,id))
  }
  const group='Curl from the '+(f.side===1?'left':'right')
  for(const n of curls(f.side)){
    const p=fold(f.line,n),edges=contacts(p),unseen=edges.filter(k=>!f.met.includes(k))
    add('bend'+n,label(f.line,n),{group,hours:0,hint:edges.length+'/6 · '+(unseen.length?'New — '+unseen.map(joinText).join(', '):'No new meetings')},()=>{
      f.line=p;c.log('You turn the street over the needle. '+(edges.length===6?'The whole length rings.':edges.length?'A shiver runs down it.':'For a moment everyone has to be alone.'))
    })
  }
  add('side','Work from the '+(f.side===1?'right':'left'),{group,hours:0},()=>{
    f.side=-f.side;c.log('You take the other end in pincers.')
  })
  for(const k of ['B','R','G'])add('read'+k,'List '+colour[k]+' meetings',{group:'The six lives',hours:0,hint:f.met.filter(id=>id[0]===k).length+' of 6 heard. Reread any meeting.'},()=>{
    f.page=k;c.log('The '+colour[k]+' names bring up a faint memory of '+({B:'high voices in the rafters',G:'dust in summer light',R:'a warm bun in your pocket'})[k]+'.')
  })
}

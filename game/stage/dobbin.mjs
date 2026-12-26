// stage:solo records a two-row win with Dobbin playing both parts. A sale
// licences her at that house for that story. The inquest releases her to
// play any original. Her own script is a normal, editable local original.
const hats=['Flat cap','Bonnet','Tricorn']
const turns=[
  'She goes under the cap and comes up the other side of it.',
  'One ribbon has caught in the corner of her mouth. She gives it a little tug to change her expression.',
  'She turns the hat through one point. A small part of the audience turns with it.'
]
const answers=[
  [
    [2,'Yes. I’ve come to complain about the length of my childhood.'],
    [0,'Somebody’s been taking a day out of it every year. I have the dates.'],
    [1,'I want them back all in a row, please. Tomorrow would be convenient.']
  ],[
    [1,'Yes. But when you shout the name I want you to leave off the last bit.'],
    [0,'The bit that goes on all the bills. It’s my father’s. He’s old enough to come and get it himself.'],
    [2,'Just shout the first bit. I want to see who comes running.']
  ],[
    [0,'Yes. I’ve got a very good idea for getting older. You need two mirrors and a friend.'],
    [2,'Come over here and look between them. There we are. A hundred of us, right down to the dot.'],
    [1,'Now we leave the last two in there to do the growing. Shall we go and get our feet wet?']
  ],[
    [0,'Yes. I’d like to leave my birthday here until I come for it.'],
    [1,'It’s on Thursday. I’ve got to work both halves of Thursday.'],
    [2,'I’ll take it on the first fine day. Stand back, please. That’s today.']
  ]
]
export function birthday(f,town){
  const replies=answers[f.lastFire]||answers[3]
  return {source:'original',dobbin:true,name:'Eleven on Thursday',town,roles:['The little clerk','A girl her own age'],
    setting:'The office of Lost Time. A low window. Two girls facing one another, the same height to a hair.',
    cuts:[0,0,0],text:[[0,'Have you got business here, miss?'],replies[0],[1,'I’m afraid you’ll have to tell me a little more than that.'],replies[1],
      [2,'And what would you like me to do about it?'],replies[2]]}
}

// A physical hat determines the distance between deliveries on the WGF
// wheel. The second line gets no pending signature from the first.
function pair(g,hat,tone,plan){
  const reply=(tone+hat)%3
  const a=plan(g,[tone]),b=plan({...g,beat:g.beat+1,hand:null},[reply])
  return {tone,reply,hat,a,b,keep:a.spend<0||b.spend<0}
}
export function soloScene(g,lines,mood,score){
  return ['Dobbin in both parts · scene '+(g.beat/2+1)+'/3 · '+hats.filter((_,i)=>!(g.hats&1<<i)).join(' / '),
    lines.slice(g.beat,g.beat+2).map(l=>l.text+' ('+mood[l.note]+')').join('\n'),score,
    'Pick a hat and a pair of deliveries. Cap repeats the mood. Bonnet turns W → G → F → W. Tricorn turns backwards. Each hat goes once. If the house joins in on either line, keep the hat.'+
    '\nW wit, G grief, F fire. Win two rows. Matches earn 3 as written, 2 changed, 1 remembered.'+
    (g.hand?' Dobbin signs the first line in '+mood[g.hand[0]]+'.':'')].join('\n\n')
}
export function soloActions(c,add,g,lines,mood,seats,plan,review){
  hats.forEach((name,i)=>{
    if(g.hats&1<<i)return
    mood.forEach((lead,k)=>{
      const {tone,reply,a,b,keep}=pair(g,i,k,plan)
      const gains=a.gain.map((n,j)=>n+b.gain[j])
      const hint=seats.map((s,j)=>s+' +'+gains[j]).join(' · ')+(keep?' · Keep the hat.':'')
      add('hat'+i+k,name+' · '+lead+' → '+mood[reply],{group:'Dobbin’s turn',hours:0,hint},()=>{
        const start=g.beat
        if(!keep)g.hats|=1<<i
        g.log.push({tones:[tone],note:a.note,gain:a.gain,hat:i},{tones:[reply],note:b.note,gain:b.gain})
        g.scores=g.scores.map((n,j)=>n+gains[j])
        g.beat+=2
        c.log(lines[start].text+'\n\n'+turns[i]+(g.hand?' She signs with her free hand.':'')+'\n\n'+lines[start+1].text+
          (keep?'\n\nThe house takes a line. She catches the hat before it lands.':'')+'\n\n'+hint)
        g.hand=null
        if(g.beat===6)review(c,g)
      })
    })
  })
}

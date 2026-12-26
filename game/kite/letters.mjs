// The postmaster under the lip has three letters. Bringing the actors to
// the same stage is a route-planning task, independent of the ordinary mail.
const cast={
  kiteSay:['The mother','There is a cage in the best room at Sayfair with the word “mother” written on the cover. A woman inside it is tearing up old newspapers.',
    'She reads about the pigeons and asks for a moment alone. When you come back she has made a little white bird out of the letter. “My daughter always folded the wings the wrong way. She’d tuck them in like a pair of arms.”'],
  kiteBlush:['The rain','The man who plays the rain kneels by the oven. Every time he speaks a little grey steam comes out of his hair.',
    'He has played a cloud for forty years. The man in the letter was his father, who once went into a burning theatre with two buckets and came out with a child in each hand. “I can bring her rain,” he says. “I can’t bring her him.”'],
  kiteSupper:['The basket man','Somebody in a top hat is sleeping in the basket beside Linn. One hand keeps turning the handle of an invisible winch.',
    '“Everybody came to look. We floated lanterns from here to the black side of the moon.” He takes the postmaster’s letter between finger and thumb like something it will hurt him terribly to drop.']
}
const waiting=r=>Object.keys(cast).filter(id=>!r[id])
export function lettersText(c){
  const f=c.f,r=f.reunion
  if(!f.belly?.bag||r?.end)return ''
  if(!r)return 'Three dead letters for Room Eight at the Apron.'
  const list=waiting(r)
  if(!list.length)return 'All three actors have agreed. Give Kettle a route calling at Sayfair, Blush, Supper and the Apron, then put on the play at the Apron.'
  return 'Room Eight · Seek the cast at '+list.map(id=>c.place(id).name).join(', ')+'.'
}
export function letters(c,add){
  const f=c.f,r=f.reunion,group='Room Eight'
  if(!f.belly?.bag||r?.end)return
  if(!r){
    if(c.at==='kiteApron')add('room','Try the door of Room Eight',{group,hint:'Deliver the letters from Under.'},()=>{
      f.reunion={}
      c.log('The door is an inch thick and stands up all by itself. There is a slot for letters, worn smooth almost to the floor. The woman who looks after the scenery bursts into tears.\n\n“Those were the children we lost when the theatre went up. We thought the whale had eaten them.” She turns the door round. On the other side is the cast list of a play called Room Eight. The actors are scattered all over the Wheel.')
    })
    return
  }
  const id=c.at,person=cast[id]
  if(person&&!r[id]){
    const friend=id==='kiteSay'?f.bird:id==='kiteBlush'?f.fired:f.friend||f.verdict==='lease'
    add('actor','Read to the '+person[0].slice(4),{group,hours:friend?0:2,hint:person[1]},()=>{
      r[id]=true;c.xp('heart');c.log(person[2])
    })
  }
  if(id!=='kiteApron'||waiting(r).length)return
  const path=f.whale?.path||[]
  const ready=[2,20,35,15].every(p=>path.includes(p))
  if(f.best<=16&&f.whale&&!ready)add('raceChart','Teach Kettle the postman’s round',{group,hint:'Replace her route with a 14-hour circuit of all five docks.',disabled:f.whale.berths.length||f.lesson?'Clear the seats and any lesson first.':''},()=>{
    f.whale.path=[5,7,8,20,22,23,35,25,26,14,2,3,15,3]
    f.whale.start=c.hour+1-10
    c.log('She follows the holes in your ticket with one attentive eye. At every stamp she snorts a little puff of steam.')
  })
  const disabled=ready?'':'Teach Kettle one route through the Apron, Sayfair, Blush and Supper.'
  for(const [key,title,hint] of [
    ['rain','Play the original ending','The children take flight. Two more seats on the promenade.'],
    ['inside','Give the children the stage','The actors follow them inside. Learn to launch from Kettle anywhere.']
  ])add(key,title,{group,hint,disabled,hours:path.length},()=>{
    r.end=key
    c.mark('letters','Answered three letters a lifetime late')
    c.xp('heart',3);c.give('coin',14)
    c.log('It takes a whole turn of the wheel to gather them. In the audience sit a postmaster, a young woman from the tooth market and a pigeon keeper with two fat birds on his lap.\n\n'+(key==='rain'?
      'The basket rises on a thread of almost invisible silk. In a perfect fall of stage rain the children step out and walk on air. From somewhere high in the flies a ninety-three-year-old voice says in astonishment, “I remember this.”':
      'The postmaster gets up to correct a small point of detail. They give him the stage. Long after the actors have gone below for supper, the people of Under are still up there, building a town out of boxes.'))
  })
}

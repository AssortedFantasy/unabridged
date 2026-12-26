// Companionship is per partner. The kiss is explicitly offered, never
// presumed from a surf ride, a conversation or a gift. Winter is open
// to friends too. letter:replySummer is a second way to send for winter.
import {people} from './surf.mjs'
import {summerPost} from './away.mjs'
import {kitchen,kitchenScene} from './kitchen.mjs'
import {sitters,portraitScene} from './portrait.mjs'

export const startCompany=()=>({
  love:'',talk:'',between:{c:'',t:''},walked:{},winter:{},away:{},
  bake:null,served:[],camera:null,portraits:[],kept:'',cool:0
})
const voice = {
  c:{
    start:'Clary is fifty-one. She has brought a dry pair of drawers in a bag and no intention of putting them on until she’s good and ready. She sits in a patch of sea pinks, puts a fritter on each knee and offers you the choice.\n\n“Pick carefully. One of them has a question in it.”',
    a:['Take the one with a hole',
      '“Who would you most like to have seen you on the board?” You look through the hole at Clary.\n\n“And who was at the back of the board, you goose? Oh.” Her ears go pink. “I don’t see a blessed thing up there. I’ve got sand in my eyes and a very fine view of your heels.”'],
    b:['Trade her both for a story',
      '“One year I ate a peach every day in bed. There was a tree outside the window and my husband used to throw them up. The last year before we parted he went round with a basket, picking out the seven best on Sunday evening. I couldn’t stand it. I had to go.”\n\nShe looks at you. “I don’t know if I’ve told that quite right. It was the way he knew which seven I’d like.”'],
    after:'She pours herself out like a great cat on the warm sand. “There’s nothing I like so much as this part. After a swim, before you know how hungry you are.”',
    kiss:'“Yes. But I ought to warn you I’ve just had a pickled onion.”\n\nThere’s a salt crust like sugar on her upper lip. You spend some time finding out what’s underneath it. She puts two fingers in the hollow at the base of your neck to feel how fast you’re going. “Good Lord,” she says, delighted.',
    friend:'Clary empties the last crumbs into your palm. “Good. I’d been wanting a friend who could swim properly. All my old ones paddle up to the waist, then go home and tell everyone they’ve had a dip.”',
    part:'“Right then.” Clary takes a deep breath, lets it out, puts the kettle on. “Will you still come with me to the sea?” You say you will. She puts a second mug on the table.',
    return:'You find a fritter with a hole in it wrapped up in your shirt. Looking through the hole you see Clary, looking back through another hole.',
    offer:'Clary has had an offer of a stall on the winter roads. “We could put the oven in an old bath on wheels. Follow the ships as they come ashore.” She looks across at the white shine of the sand. “Or see what it’s like here in the rain when everybody’s gone.”',
    road:'She goes immediately to work measuring your legs. “To see which of us goes in the shafts first.” You end up pulling together. In the dusk the smell of vanilla from your stove draws a long, patient tail of sailors out of the fog.',
    home:'You carry the last of the trestles in. Behind every one there’s a small square of summer, pale and dry on the wall. Clary has kept a bowl of apricots in brandy till this very minute.',
    close:'At bedtime you discover exactly how little room there is in a bed for two people with four cold feet. She takes yours between her shins and gives you hers to hold.',
    pal:'You play cards until you can no longer tell the red spots from the black. In the morning the bread has risen so far out of its bowl there’s a whole family of mice on the raft.'
  },
  t:{
    start:'Tonio has a private beach in a cigar box. A pinch of sand, a blue stone for the sea and two little figures joined by a wire. “I should have liked a third hand for this bit. Here, hold the sun.”\n\nHe is thirty-eight, there is a patch of grey about the size of a sixpence over one ear, and the sun is an apricot.',
    a:['Let the sun set',
      'Tonio puts a hand over the two figures and makes the sound of the sea in his throat. Very softly. You can hear the little dispatch boat going out, even the rattle of a rowlock.\n\n“When I lived in Lorn,” he says, “people used to ask how a man who talked so little made that much noise in his sleep.”'],
    b:['Take a bite out of the sun',
      'You bite. His face falls. Then he breaks into a laugh so whole and sudden that out of his mouth comes a little click.\n\n“A tooth. Don’t look. I had a tooth knocked out in the first ride of the season and I’ve got a spare one on a length of catgut. It slips out if I enjoy myself too much.”'],
    after:'He gives you the end of the wire. When you turn it the two figures dance apart. “What would you have them do?”',
    kiss:'“Oh,” says Tonio. He sits down so hard he raises a small cloud of sand. “Yes please.”\n\nYou bend to him. The point of his nose is cold. A little of the sweet dark fruit comes into your mouth. There’s a warm span of bare back just below his shoulder blades, exactly the size of your hand. You are both very still for a long time.',
    friend:'You give the wire a tight little twist. The two figures execute a superb double somersault. He takes the box back and spends a long time in silence, trying to get them to do it again.',
    part:'Tonio puts his paint rag in his pocket and walks with you all the way down the beach. On the way back he says, “I’ll be quite sad about it for a bit, you know.” You walk the length of the beach again.',
    return:'You are on the beach of the cigar box again. Someone has added a very good likeness of your nose, in bread.',
    offer:'Tonio spreads out two drawings. In one the side of a landship opens into a great picture frame. In the other there’s a studio, whitewashed, with a long window full of rain. “Nobody’s bought either yet. Will you go halves with me in a winter?”',
    road:'You ride out on the back of a ship called The Misspent Youth. For a silver penny anyone in the crowd can put a head through a painted sun and be the first light of day on the snow.',
    home:'The winter sea makes a noise like heavy silk being torn in two. There are so few customers you each become the other’s favourite subject by default. In the spring you sell every picture in the place except two.',
    close:'He’ll be sleeping quite peacefully when a grin starts under his eyelids. You wake at the little click and can tell, even in the dark, which way he has turned towards you.',
    pal:'Tonio teaches you how to talk to the wind at the back of a chimney. You lose most of a wet afternoon to a conversation with an iron pot in the next house.'
  }
}
function pact(c,p,key){
  const f=c.f,v=voice[p]
  f.winter[p]=key
  c.mark('winter'+p,'Kept a winter with '+people[p])
  c.give(p==='c'?'seasideApron':'seasideSun')
  c.xp('heart',3)
  c.log(v[key]+'\n\n'+(f.love===p?v.close:v.pal))
  c.log(p==='c'?'She ties your share of the takings into the pocket of a new apron. “The road back here is open whenever you want it.”':'Tonio puts the miniature sun in your palm. It is perfectly ripe, and will stay so through every winter to come.')
  if(p==='c')c.give('coin',7)
  f.talk=''
}
export function companyScene(c){
  const f=c.f,p=f.mate
  if(f.bake)return kitchenScene(c)
  if(f.camera)return portraitScene(c)
  if(!p)return 'Choose a riding partner on Sugar Sand.'
  if(f.talk==='invitation')return voice[p].offer
  if(f.talk==='first')return voice[p].start
  if(f.talk==='second')return voice[p].after
  if(f.talk==='part')return 'Part as lovers? '+people[p]+' will still ride with you. A winter already shared stays yours.'
  return (p==='c'?'Clary has left her towel on a low bush. Half a dozen peaches are ripening in its creases.':'Tonio is sharpening the end of a stick with a little gold knife. When he finishes he draws a very fine line in the sand.')+
    (f.love===p?' You’re seeing each other.':f.between[p]==='friend'?' You’re friends.':'')+
    (!f.rooms.includes(p==='c'?1:2)?p==='c'?' Ask her for a lesson after you find the cake in the hotel.':' Restore the hotel portraits to sit for him here.':'')+
    (f.winter[p]?' One winter together, '+(f.winter[p]==='road'?'out on the roads.':'here by the sea.'):
      f.between[p]?' To share a winter, win a surf title together, '+(p==='c'?'serve a cake':'finish a group portrait')+' or receive a reply from the Banks.':'')
}
export function visit(c,add){
  const f=c.f,p=f.mate
  if(!p||!f.rode[p])return
  add('dunes','Walk the dunes with '+people[p],{group:'Sugar Sand',hint:'Take time together as friends or start a romance.'},()=>{
    c.move('seasideDunes')
    if(!f.walked[p])f.talk='first'
    c.log(p==='c'?'The sand is still warm where Clary has been lying.':'Tonio takes you round the point where even in a gale there’s a patch of still air.')
  })
}
function kiss(c,p){
  const f=c.f
  f.love=p;f.between[p]='kiss';f.talk=''
  c.log(voice[p].kiss)
  c.mark('kiss'+p,'Kissed '+people[p]+' on the dunes')
}
export function company(c,add){
  const f=c.f,p=f.mate,v=voice[p],who=people[p]
  if(f.bake)return kitchen(c,add)
  if(f.camera)return sitters(c,add)
  const walk=()=>add('backSand','Walk back to Sugar Sand',{hours:0,group:'Travel'},()=>{
    f.talk='';c.move('seasideSand')
    c.log('Your footprints fill with water behind you.')
  })
  if(!p)return walk()
  if(f.talk==='first'){
    for(const k of ['a','b'])add('say'+k,v[k][0],{hours:0},()=>{
      f.walked[p]=k
      f.talk='second'
      c.log(v[k][1])
    })
    walk();return
  }
  if(f.talk==='part') {
    add('part','Tell '+who+' you want to be friends',{hours:0},()=>{
      f.love='';f.between[p]='friend';f.away[p]=f.rides;f.talk=''
      c.log(v.part)
    })
    add('together','Stay together',{hours:0},()=>{f.talk='';c.log('You sit for a little longer, soaking up the last of the heat.')})
    return
  }
  if(f.talk==='invitation'){
    for(const k of ['home','road'])add('choose'+k,k==='home'?'Stay on the beach':'Take to the winter roads',{hours:8,hint:'Keep this winter together. Choose once per partner.'},()=>pact(c,p,k))
    add('later','Decide another day',{hours:0},()=>{f.talk='';c.log('There is plenty of summer left.')})
    return
  }
  if(!f.between[p]){
    add('friend',p==='c'?'Share the fritters as friends':'Make the little friends dance',{hours:0,hint:'You can still ask for a kiss later.'},()=>{
      f.between[p]='friend';f.talk='';c.log(v.friend)
    })
  }
  if(!f.love&&f.away[p]!==f.rides)add('kiss','Ask to kiss '+who,{hours:0,hint:'Begin a romance. See one partner at a time.'},()=>kiss(c,p))
  if(f.talk==='second'){walk();return}
  if(f.love===p) {
    add('private','Find a quiet patch of sand',{hint:'Rest together and recover 6 health.'},()=>{
      c.heal(6)
      c.log(v.return)
      c.log(p==='c'?(f.walked.c==='a'?'“I see you now,” she says through the hole.':'She offers you a peach. It has the single most luxuriant bruise you’ve ever seen.'):
        f.walked.t==='a'?'His head in your lap, you listen to the little dispatch boat coming home.':'“Hold this,” he says, putting his tooth in your pocket. “I mean to enjoy myself.”')
    })
    add('discuss','Talk about parting',{group:'Together',hours:0,hint:'Ask before ending the romance.'},()=>{f.talk='part';c.log('The wind dies away.')})
  }
  if(f.between[p]&&!f.winter[p]&&(f.won[p]||(p==='c'?f.served:f.portraits).length||c.done('letter:replySummer')))
    add('winter','Make plans for winter',{group:'Together',hours:0},()=>{f.talk='invitation';c.log('The question has been coming all afternoon.')})
  summerPost(c,add)
  if(p==='c'&&f.rooms.includes(1))kitchen(c,add)
  if(p==='t'&&f.rooms.includes(2))sitters(c,add)
  walk()
}

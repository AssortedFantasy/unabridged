import {origin} from './incense.mjs'
import {kept} from './storm.mjs'

// The city in Doru's throat is built of the mornings he took from me.
// Each self knows one note and calls for another. A true answer makes
// the next word free. All six unspent selves can interrupt the round.
// id / note / wants / mortal name / title / entry / joining / deed
const choir={
  wolf:[0,1,'He that Stayed','the shield that held','He is sitting on a low wall with the bright hair of a dead horse falling over his knees. “We waited for you to come back. We went on waiting till the whole field grew a hand high through the chinks in our coats.”','He puts his back to mine. I feel a trickle of dry earth run down my neck. It is coming out of his heart.','lists:champion monk:school arena:champion'],
  sea:[1,0,'She that Sailed','the drowned sailor','She comes up over a rail that was never built, with the water standing in her eyes as it stands in clear glasses. “How many miles to the place where you are absolutely certain you’re going to die?”','She leaps clean over my head and hooks her knees about the great god’s lip. Haul away, sister! Haul till the sky comes round!','sail:circuit void:kin wheel:queen'],
  door:[2,1,'Keeper of the Small Door','the key that turned','I see the body I would have had after fifty years of letting strangers in. The right foot a stump. The hair like the stuffing of a chair. “You come up here on your own?” says my old mouth.','There is a stranger’s knock from the far end of the throat. The old one opens the door. An ocean of little lights pours into the room.','key:house deeds:home march:host'],
  moon:[1,2,'Winter Daughter','the daughter of snow','She comes in through a crack in the wall. All her fingers have grown to the same length and her thumb is halfway up the white forearm. “I climbed till I came down the other side of the moon.”','She lays one of her strange hands over my eyes. I see the underside of every white thing in creation. One of them is a blade.','winter:backpay wyrm:ancient pilgrim:ridge'],
  red:[0,2,'The Good Thief','the rope that broke','They hanged me at nineteen. I see the boy swinging by his long red scarf with a whole green apple sticking out of his mouth. He turns it in his teeth. “Look what else I’ve got.”','Out of his own breast he pulls a handful of gold hair with the scalp still on it. It has the smell of Doru. There is a hole in the crown as wide as the road.','heist:quiet gaol:escape silk:strike'],
  bee:[2,0,'The One with the Hundred Children','the unwalled house','Down from the loft I come arm over arm on a rope of little hands. By the time my feet strike the floor there are people in all the windows. “You are the only one I haven’t had a chance to feed.”','I have the hot milk in my belly. With the back of my wrist I take the cream off my mouth and anoint the lintel of the house where all my children will be born.','core:home shrine:midwives pack:heir']
}
const notes=['IRON','SALT','BREATH']
const orders={
  siege:['wolf','sea','red','bee','moon','door'],
  mill:['door','red','moon','bee','sea','wolf'],
  field:['bee','sea','wolf','moon','door','red'],
  cell:['red','moon','bee','wolf','door','sea'],
  court:['bee','wolf','moon','door','sea','red'],
  chart:['moon','door','red','bee','sea','wolf'],
  open:['door','red','wolf','sea','bee','moon']
}
const tracks=['wolf','sea','door','moon','red','bee']
const type=k=>choir[k][0]
const ask=k=>choir[k][1]
const call=k=>choir[k][2]+' · '+notes[type(k)]+' → '+notes[ask(k)]
const match=(s,k)=>s.note===type(k)
const memory=(c,k)=>choir[k][6].split(' ').some(d=>c.done(d))
const breath=c=>2+Number(c.rank('heart')>=4||c.trait('spirit')>=3)+Number(c.f.origin==='court')+Number(c.done('pilgrim:deathbed'))
const safe=c=>kept(c.f,'O')||c.job==='oracle'||c.done('library:reader')
const song=s=>s.wait.map(k=>notes[type(k)]+'→'+notes[ask(k)]).join(' · ')
function cue(c) {
  const f=c.f,list=orders[f.origin]||orders.open
  f.canon={wait:[...list],note:type(list[0]),sung:[],strain:0,held:false,mask:false,flaw:0,chorus:0}
  c.log('His tongue comes out of his head and goes down into the middle of the city, a road of wet coral. I run up it, trampling the little houses of taste. In the pink arch above me I hear somebody give the cry.\n\n“'+f.cry+'!”\n\nOut come the people I might have been. All my good, hot, unused lives! Doru has kept them in the soft part at the back of his throat. He is chewing on them still.')
}
function echoes(c,s,k) {
  return s.sung.length===2&&!s.mask&&!safe(c)
}
// On the third answer the tongue turns end for end. Matching, a keeper
// of a particular deed, or the throat's first summons can call a middle
// voice. Out-of-tune choices are allowed until strain exceeds breath.
function plan(c,s,k){
  const middle=k!==s.wait[0]&&k!==s.wait.at(-1)
  const kin=memory(c,k),harmony=match(s,k)
  const cost=Math.max(0,Number(!harmony)+Number(middle&&!kin&&c.job!=='folio')-Number(kin&&!harmony))
  const left=s.wait.filter(j=>j!==k)
  const echo=echoes(c,s,k)
  if(echo)left.reverse()
  const note=echo?type(k):ask(k)
  return {cost,harmony,middle,kin,left,note,echo}
}
const lead=(f,s,k)=>s.sung.length===0&&k===s.wait[0]?'A voice with the shape of '+origin({f})[1]+' comes up out of the dark. ':''
function reply(c,s,k,p) {
  const f=c.f,[,,name,,entry,line]=choir[k]
  const prefix=lead(f,s,k)
  s.strain+=p.cost;s.wait=p.left;s.note=p.note;s.sung.push(k)
  if(!p.harmony)s.flaw++
  if(p.kin)s.chorus++
  c.log(prefix+entry+'\n\n“'+f.cry+'!” '+line+(p.echo?'\n\nHe twists his tongue! The cry I called comes back. '+notes[p.note]+', again!':''))
  if(!s.wait.length)c.log('I have all my possible souls drawn up on the red bridge of his tongue. Now I see another. The one he would most like to keep. Me, as I was at '+origin(c)[1]+'. My face before I learned what was waiting behind the light.')
}
export function mouthScene(c) {
  const f=c.f,s=f.canon
  if(f.voice)return 'I have cut the word of command out of Doru. I stand in a mighty red quiet and hear each individual tooth singing in its sleep.'
  if(!s)return 'All the houses on this street are the house where I grew up. At each door a different dead man or woman gets to the head of the steps just in time to see me run by.'
  if(!s.wait.length)return 'The last life is my own. '+(s.flaw?'The others are watching.':'The whole round sings true.')+' I see '+origin(c)[4]+'.'
  return 'Call '+notes[s.note]+' · strain '+s.strain+'/'+breath(c)+' · '+s.flaw+' broken answers.\n\n'+song(s)+'.\n\nEach voice sings the first word and calls for the second. Match the call to keep the round true. A mismatch costs one strain, choosing between the ends costs one more. '+(safe(c)||s.mask?'The echo is dead.':s.sung.length>=3?'The echo has passed.':'On the third voice his tongue reverses and calls its first word again.')
}
function free(c,mode) {
  const f=c.f,s=f.canon,p=origin(c)
  f.voice=mode;f.harmony=s.flaw===0;f.canon=null
  c.give('wrSong');c.mark('mouth','Brought all my lives out of his mouth')
  c.xp('heart',3)
  c.log('I go up to the one I was and I seize my head in both hands. “'+p[2]+'!”\n\n'+p[3]+'\n\n'+p[5])
  if(mode==='host')c.log('I put a foot in each of my shadows. One by one they come up in me. Fourteen feet on the road, fourteen hands to do it with. The great tongue in my grip is a ribbon of meat. I tear it straight out of his head.')
  else c.log('I open my arms. They come down them like children sliding down a banister. I throw my dead lives across the rooftops. Go where I couldn’t go! Have the children! Open the door! The whole city of a sudden is alive with my shout.')
  if(f.harmony) {
    c.give('wrTimbrel');c.mark('round','Sang the whole unbroken round')
    c.log('There is no seam in the sound we have made. I stretch the sound over the gold hoop of the tongue and beat on it as I go. The true round will break through his last silence.')
  }
  if(s.chorus>=2) {
    f.twin=true;c.mark('twin','Tied two lives to their true histories')
    c.log('I had been to two of these worlds before. I have a double there. In the last fight that one will put a hand under my elbow when I tire.')
  }
}
export function mouth(c,add) {
  const f=c.f,s=f.canon,group='The six voices'
  if(f.voice)return
  if(!s) {
    add('sing','Take a running leap at his tongue',{group,hours:0},()=>cue(c))
    return
  }
  if(!s.wait.length){
    add('host','Take all my lives into me',{group,hint:'Double the first wound I give each part of him at the crown.'},()=>free(c,'host'))
    add('loose','Let every life go free',{group,hint:'They will give the city two more chances to withstand him at the crown, and live here after his death if Amar stands.'},()=>free(c,'loose'))
  }
  for(const k of s.wait){
    const p=plan(c,s,k),ends=p.middle?'Inside':'Edge'
    const hint=ends+' · '+(p.harmony?'true':'broken')+(p.kin?' · your deeds call this life for free':'')+(p.echo?' · echo reverses the line':'')+'. Next '+notes[p.note]+'.'
    add('note'+k,call(k)+' · '+p.cost+' strain',{group,hint,hours:0,disabled:s.strain+p.cost>breath(c)?'Out of breath. Draw on the city or restart.':''},()=>reply(c,s,k,p))
  }
  if(s.wait.length&&s.sung.length<3&&!safe(c)&&!s.mask&&(f.rain||f.fist||c.rank('lore')>=4))add('echo','Stop his echo',{group:'In the throat',hours:0,hint:'The third voice will call normally. Uses a broken Hand, the rain or Lore 4.'},()=>{
    s.mask=true;c.log('I find a cleft in the roof of his mouth. I put my back to it and the last syllable dies in the folds of my coat.')
  })
  if(s.strain&&!s.held&&s.wait.length)add('lung','Draw on every chest in Amar',{group:'In the throat',hours:0,hint:'Clear strain once. Keep the order and broken answers.'},()=>{
    s.strain=0;s.held=true
    c.log('Down there they all put their heads back and blow together. I ride up the back of the noise with my lungs open to the world.')
  })
  if(s.sung.length)add('restart','Call my lives back to the beginning',{group:'In the throat',hours:0},()=>cue(c))
}

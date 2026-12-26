// Gown’s legal status controls which side of the post can be ridden. The
// other house runs a mail service. Existing endings are never rewritten.
import {houses} from './shared.mjs'
const outcome={
  buy:['Buy out the white mare','You ride Gown. The shadow works for the bank. Veil will lend you their secret.',
    'You put down the price of a good pair of boots. A man puts the reins of a horse into your hand. One of these things feels more ridiculous than the other. “She was very particular,” says the man, “that it should be you.”\n\nThe shadow puts her chin on Viol’s shoulder as he counts out her first pay packet. She can see right through his hand. Very little gets past her.'],
  post:['Have Gown sworn in as postmistress','Ride the shadow. The mare earns you free passage and a favour at Reed.',
    'They stand the mare on a little wooden step to take the oath. At the third question she turns and deposits an enormous, excellently formed pile of dung at the clerk’s feet. The clerk has the presence of mind to stamp it and get out of the way.\n\nThe first letter comes to you the following morning. A little square of complete darkness falls out. Outside on the water a pair of eyes come open.'],
  pair:['Put both prisoners in the witness box','Both can be ridden. Their joint testimony earns you a secret at Pike and Fig.',
    '“Raise your right hand,” says the clerk. The mare balances for an instant and then lifts a forefoot. At precisely the same instant her shadow lifts the other one.\n\n“Other defendants are required to be of one mind,” objects a gentleman in a little grey wig. “Well,” says the clerk after some thought, “if it comes to that most of them are required to be men.” The witnesses sign deep into the deal table. Two separate marks.']
}
export const courtItems={
  mirrorGown:{name:'Gown, the white mare',slot:'mount',tags:'horse mount',traits:{speed:3,haul:3,guard:1},desc:'She lets you take the old post roads in the wood. She likes her apples in quarters.'},
  mirrorNight:{name:'Gown’s shadow',slot:'mount',tags:'horse mount',traits:{stealth:3,spirit:2,sail:1},desc:'Steps between reflections in the wood. Like a real horse, she leaves hoofprints. Unlike a real horse, she sometimes comes back to read them.'}
}
export const hearingInit=()=>({hearing:false,speechMare:false,speechBlack:false,caseClosed:false,verdictRead:false})
function disposition(c){
  const f=c.f
  if(f.end==='free')return 'The windows are empty. Six former substitutes have taken the judges’ bench and a seventh is selling nuts in the gallery.'
  if(f.crowned)return [
    'Rian’s portrait looks down at a row of judges whose chief qualification is an extraordinary resemblance to himself.',
    'There are two judges. The lawyers have spent the morning trying to establish which one they bribed.',
    'All afternoon the public gallery has been taking it in turns to be the judge. A man with a sack of leeks is on at the moment.'
  ][f.draft[2]]
  return 'The old king keeps a judge folded into the back of a watch. Viol gets him out with tweezers and sits him on the bar.'
}
export function hearingScene(c){
  const f=c.f,p=f.petition
  if(!f.hearing)return
  const holder=f.receipt.find(t=>t.i===3)
  if(f.sentence)return outcome[f.sentence][0]+'. '+outcome[f.sentence][1]+' Equip your mount in the wood and visit a house to use the post.\n\n'+
    (f.caseClosed?'The court is in recess.':f.end?'A letter bearing the great seal has arrived.':'Bring news after you and Tuesday have parted.')
  return disposition(c)+'\n\nGown’s evidence '+p.clues.length+'/2 · Shadow’s wishes '+p.songs.length+'/2 · best apple haul '+p.apples+'/2'+
    (holder?'\nSnap will call for '+holder.sign+'.':'')+
    '\n\nHear both prisoners, then choose a permanent settlement. You can ride again to collect more evidence and wishes. Two apples must come from the same ride.'
}
function signature(c,id){
  const f=c.f
  f.sentence=id
  c.log(outcome[id][2])
  if(id!=='post')c.give('mirrorGown')
  if(id!=='buy')c.give('mirrorNight')
  if(id==='buy')f.secrets.Veil=1
  if(id==='pair'){f.secrets.Pike=1;f.secrets.Fig=1}
  if(id==='post'){f.secrets.Reed=1;f.pass=true}
  c.mark('appeal','Appealed a sentence on horseback')
  c.mark('gown'+id,outcome[id][0])
  c.xp('heart',2)
  const sign=f.receipt.find(t=>t.i===3)
  if(sign)c.log('Snap calls for '+sign.sign+' from the steps, three times in a perfectly clear voice. Halfway through the third call you hear him give a little hitch of delight. His wife has come to fetch him.')
  if(c.state.flags.mirrorland)c.log('At the burnisher’s shed, Ida will know how to put one of these horses to grass in a handglass. Wear the glass on the Antler Stair.')
}
function finalLetter(c){
  const f=c.f,house=f.vows?.hand
  const who=house?houses[house].name:'the court'
  f.caseClosed=true
  c.log('A letter from '+who+'. The seal is a quite unmistakable hoofprint.\n\n'+({
    citizen:'“Last night the door went. I stood there in the dark in my shirt with a poker in my hand. There was Tuesday, dripping wet from a long ride, asking whether there was anything one citizen could do for another. If you’re reading this, the answer was yes.”',
    road:'“Your friend has been sending money home for a horse they heard was in trouble. Some of the coins are made of wood. One appears to be able to fly. Could you call round and find it a cage?”',
    whole:'“The doctor came down to the stables at seven and wasn’t out again till two. I asked whether it was a difficult birth. He said, No, perfectly normal, except that it’s next Thursday and we’re all to come.”'
  })[f.twist])
  if(house)c.log(({
    Pike:'A postscript in Linn’s blunt hand. “You left a hair on the pillow. Have traced it as far as the stable. Kindly explain.”',
    Fig:'A circle of flour on the paper marks the place where Lace put down a very small cup of coffee. “Come for breakfast. Bring both appetites.”',
    Veil:'Viol’s signature on the reverse is ordinarily worth sixpence. This time it is followed by the words “even when you snore.”'
  })[house])
  c.mark('foal','Found a fourth hoof in the future')
}
export function hearings(c,add){
  const f=c.f,p=f.petition
  if(!p||f.ride)return
  if(!f.hearing){
    add('appeal',f.sentence?'Visit the courthouse':'Open the hearing',{hours:0},()=>{
      f.hearing=true
      c.log(f.sentence?'At a little desk just inside the door a clerk is carving a wooden apple.':'Snap unfolds a piece of paper as big as the courthouse. A wet black nose puts a hole through the middle of it.')
    })
    return
  }
  add('adjourn','Back to the stable',{hours:0},()=>{f.hearing=false})
  if(f.sentence){
    if(f.end&&!f.caseClosed)add('postscript','Break the great seal',{hours:0},()=>finalLetter(c))
    return
  }
  if(!f.speechMare)add('mare','Let Gown give evidence',{hours:0},()=>{
    f.speechMare=true
    c.log('The mare walks the long room very slowly. Once, twice, three times she stops at a mark only she can see. Job lays his whip on the floor in front of her. She stops for the fourth time and puts her foot on it.')
    c.log('“Oh,” says the little groom. “I thought you’d thrown him. But you were doing just what he told you to.”'+(p.clues.includes('arrow')?' Snap sets the feather at an angle between the boards. It points up at the gallery.':''))
  })
  if(!f.speechBlack)add('wish','Ask the shadow what she wants',{hours:0},()=>{
    f.speechBlack=true
    c.log('“Out,” says a voice from somewhere under your own feet. “Out from under her. Not away from her. I’d quite like to look her in the face.”'+
      (p.songs.includes('hoof')?' You show her the print full of flowers. There is a long sucking noise. “That one.”':''))
  })
  if(f.speechMare&&f.speechBlack){
    for(const [id,[name,hint]] of Object.entries(outcome)){
      const disabled=id==='pair'&&(p.clues.length<2||p.songs.length<2)?'Need two pieces of evidence and two wishes.':
        id==='post'&&p.apples<2?'Bring two apples from one ride.':''
      add('plea'+id,name,{hint:'Permanent. '+hint,disabled,cost:id==='buy'?{coin:6}:{}},()=>signature(c,id))
    }
  }
}

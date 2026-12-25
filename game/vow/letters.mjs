import {singer,skill,ears} from './country.mjs'
import {word,name,lovers} from './hours.mjs'
const desk='The folded letter'
const bed='Behind a second door'
const room='The third person'
const text=(f)=>f.note||'I cannot endure another day in which nothing happens.'
const secrets=[
  [
    'I have an old habit of pretending to be cold. People will take you in their arms for that. You must have seen me do it a hundred times.',
    'I thought you would be like me. Fancy keeping a letter under my pillow to see if anything would come out of it in the night.',
    'I have a red dress which I have never worn in public. I am telling you this to make myself write something perfectly ordinary.',
    'I take your meaning very well. I am able to act upon it. Do give me leave to say the latter myself.'
  ],[
    'I thought I was quite done with desiring anybody. You have inconvenienced me more than I can tell you.',
    'You will be kind enough to allow me to be a man on this occasion. If the sight of a bottle of physic will be painful to you, hide it.',
    'There is a place in this house in which two people may sit a whole afternoon and nobody the wiser. I should like to show you the place.',
    'I have put my name at the bottom. I am in my senses and understand you and intend to try to persuade you to come and see me.'
  ]
]
const meet=[
  'She stood in the little room between the door and the bed. Her hair was dressed very high in the old fashion. To reach my face she had to take her shoes off and stand on the bottom rail of the bed. I remember that, God forgive me, better than I remember the face of my own father.',
  'He came in on his own feet, in the blue coat I had once seen hanging on a nail by the bed, looking ten years older upright and so handsome I could not get over the sill for looking at him. “You had much better come in,” he said. “I’m going to have to sit down.”'
]
const yes=[
  'With her mouth against the joint of my jaw she asked me a question. I answered her aloud. I was astonished at the volume of my own voice. Yes. I had always been under the impression the word would have to be torn out of me.\n\nAt noon we heard the orchard hands go down the road for their dinner. When I woke again she was sitting in bed in the red dress, doing the little buttons up from the bottom.',
  '“You are shaking,” he said. I wanted him with such a pretty, furious animal want that I began to laugh at the question of who was shaking. He touched the corners of my mouth with his thumbs. It was perfectly understood between us then.\n\nAt evening we were still awake. My hand had gone to sleep in his and he was going through the fingers patiently, one by one, restoring each of them to life.'
]
const friends=[
  'I put on a little pair of spectacles I found on the shelf. She had to laugh. The whole wicked edifice on which we were standing came down at the sound. It left us sitting side by side at the edge of a bed in our good clothes, with our hands together.',
  'He had brought a paper of black cherries. I began to eat them. He went on for a little while looking very hard at my mouth. Then he put the bowl between us and we spent the afternoon shooting stones out of the window.'
]
const fury=[
  'Luc asked me how long. I answered the literal question. He looked away. “I meant,” he said, “how long have you been coming up those stairs to see her?”',
  'Sabine had a comb between her teeth. She bit it so hard that one of the little white teeth came off in her mouth. She put it carefully in the dish beside her and asked where I had washed afterwards.'
]
const grace=[
  'He would like me to know he once slept with a man all the way from the islands to the mouth of the Orr. He had not thought it a thing that would make any difference whatever to the regulation of Sabine’s affections. He sat for a long time on the stairs trying to make it so.',
  '“The part I find hard,” she said after a while, “is how happy he is when he comes in from you. It costs me such an effort to make him happy. Will you tell me what you do?”'
]
const kept=[
  'She took me down to the water by a path through the blackthorn. All the way we had to walk one behind the other. All the way the twigs she had let go came back and touched me lightly across the mouth.',
  'On the night he couldn’t sleep he taught me the names of the rooms in the first house he ever lived in. We got through three whole floors and a laundry. At the end of it I knew how to find him in the dark.'
]
function betrayed(c,how) {
  const f=c.f
  f.published=how
  c.log((how==='cousin'?'Luc’s cousin sent word before we had finished dressing. ':how==='rumour'?'We were seen. Somebody who knew me by name turned round and came back to make absolutely certain. ':'I went down to the kitchen to do it, as if the size of the room would make it a smaller thing. ')+
   fury[f.want]+'\n\n'+(how==='told'?grace[f.want]:'There was no question of forgiveness. The terrible vulgarity of it, to have it spoken of in the road first! I shall not try to get that look out of my memory.'))
  c.mark('jealous','Looked the injured spouse in the face')
}
export function lover(c,add){
  const f=c.f
  if(f.chapter!=='summer'||f.want===null)return
  const who=name(f),both=f.want===2
  if(!f.note) {
    add('letter',both?'Put down what I would ask of them':'Write privately to '+who,{group:desk,hours:1,
      input:{label:'What do you write?',initial:both?'I wish there were a chair here I could call my own.':'I cannot endure another day in which nothing happens.',limit:128},
      hint:'Use your own words. Keep the letter or send it.'},words=>{
      f.note=words||(both?'I wish there were a chair here I could call my own.':text(f))
      c.log('I copied it out once with a steel point, once with a feather, once with the end of a burnt stick. It looked most nearly like the truth in the dirt.\n\n“'+text(f)+'”')
    })
    return
  }
  if(!f.sent&&!f.spoke){
    add('send','Send the letter',{group:desk,hours:1,hint:'Receive an answer on your next rest. A meeting is no promise.'},()=>{
      f.sent=true
      f.author=ears.indexOf(skill(c))
      c.log('The girl stood just inside the door waiting for me to have done being a fool. In the end I had to put the paper down on the bare boards and step away before I could let her take it.')
    })
    add('fold','Keep it in my pocket',{group:desk,hours:0,hint:'No courtship. You may still be friends.'},()=>{
      f.spoke='fold'
      c.log('I folded it into the lining of the pocket in which I have the habit of warming my hand. It will last a little while there, like everything else I have warmed.')
    })
  }
  if(f.reply&&!f.spoke) {
    if(both&&c.at==='inn')add('third','Sit down with them for the winter',{group:bed,hours:2,hint:'Make a place for yourself in the household.'},()=>{
      f.spoke='kin'
      c.mark('chair','Found my place at the little table')
      c.log('My name had been cut under the seat and the shape of me measured in the cushions. He was in a rage about the height of it. She stood there telling him that the very same chair had been quite good enough for his mother. I sat down in it. I have been happier perhaps on one or two occasions. I have never been so content.')
    })
    if(!both&&c.at==='vine'&&f.roof){
      add('yes','Go to bed with '+who,{group:bed,hours:5,hint:'Begin an affair. '+(f.roof===3?'Luc’s cousin will tell the other spouse immediately.':'The secret will be yours to keep unless you meet openly.')},()=>{
        f.spoke='yes'
        c.mark(f.want?'luc':'sabine','Met '+who+' at the little house')
        c.log(meet[f.want]+'\n\n'+yes[f.want])
        if(f.roof===3)betrayed(c,'cousin')
      })
      add('no','Ask for friendship',{group:bed,hours:3,hint:'Keep faith with the other spouse.'},()=>{
        f.spoke='no'
        c.mark('quiet','Sat on the edge of the bed')
        c.log(meet[f.want]+'\n\n'+friends[f.want])
      })
    }
  }
  if(f.spoke==='yes') {
    if(!f.published&&c.at==='inn')add('tell','Tell '+lovers[1-f.want]+' myself',{group:room,hint:'Lose the secrecy of the affair. Hear what your lover cannot tell you.'},()=>betrayed(c,'told'))
    if((c.at==='vine'||c.at==='free'||c.at==='green')&&c.hour>=f.nextMeeting){
      const danger=!f.published&&c.at!=='vine'&&(c.fame>=8||!f.hide)
      add('kiss','Keep an appointment with '+who,{hours:3,group:bed,hint:'Recover 8 health. '+(danger?'Someone will recognise you.':'A private hour together. Leave a day before the next meeting.')},()=>{
        c.heal(8)
        f.nextMeeting=c.hour+24
        f.met=true
        c.log(kept[f.want])
        if(danger)betrayed(c,'rumour')
      })
    }
    if(f.published&&!f.peace&&c.at==='green'){
      const cheap=f.published==='told'||f.interceded||c.job==='house'
      add('peace','Wait at the well for the other one',{hours:cheap?1:6,group:room,hint:'Make terms. '+(cheap?'You can speak to one another.':'It will take a long wait, and the injury will still be there.')},()=>{
        f.peace=true
        c.log(f.want===0?'“There’s a little spot at the base of her neck,” he said, “where the hair comes down in a point. If you could tell me you had never seen that, I could believe you were a better friend to me than you’ve been.” I said I couldn’t. He let me help him home.':
          'All she wanted of me was an account of his feet. Did they get cold the moment he lay down? Did he want something under them? In the end we settled upon a small pillow out of the old carriage. How gravely, how companionably we carried it up the hill!')
      })
    }
  }
}
export function reply(c){
  const f=c.f
  if(!f.sent||f.reply||f.chapter!=='summer')return
  f.reply=true
  c.log('I woke with a sheet of very thin paper loose against my cheek. It had lain there long enough to take an exact impression of the little folds under my eye.\n\n“'+text(f)+'”\n\nAnd below in another hand,\n\n“'+(f.want===2?'We had already thought of it. There is a little chair of Luc’s mother’s. Won’t you come down?':secrets[f.want][f.author]+' When Sabine has her room, come to the house in the Cantons.')+'”')
}
export function repeat(c){
  const f=c.f
  if(!f.note)return ''
  return '“'+text(f)+'”'+(f.reply?'\n\n“'+(f.want===2?'We had already thought of it.':secrets[f.want][f.author])+'”':'')
}
export function affection(c){
  const f=c.f
  if(!f.note)return f.want===2?'I could write to both of them.':'I could send a private word to '+name(f)+'.'
  if(f.sent&&!f.reply)return 'I must sleep before I hear from them.'
  if(f.reply&&!f.spoke)return f.want===2?'There’s a chair at the Fox.':'We can meet in the Red Cantons once Sabine has a room.'
  if(f.spoke==='yes')return !f.published?'I have never told '+lovers[1-f.want]+'. I could still do it at the Fox.':!f.peace?'One of us has to come to the well on the Green.':'We can speak again.'
  return ''
}

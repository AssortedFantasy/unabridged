// The wedding is a past event only for a singer. A later caller inherits
// the late cantor's papers. The lovers address that caller in their own right.
import {singer,skill,occupation,ears} from './country.mjs'
export const lovers=['Sabine','Luc']
export const word=[
  ['Take the pain','If you are hurt in the dark I shall know it in my body. What I can bear of it I take.','A first wound on any day gives back up to 4 health.'],
  ['Never shut the door','When you come to me I shall open, even if it be my last night on the earth and somebody else beside me.','Rest under another roof for a daily loaf of bread.'],
  ['Keep a true account','If you forget me I shall tell you what passed between us. If I forget you I shall put my name in your hand.','The first new deed each day also earns ink.']
]
export const name=f=>lovers[f.want]||'neither of them'
export const returning=f=>f.chapter==='summer'||f.chapter==='watch'||f.chapter==='sea'
const album='The wedding morning'
const diary='Unsent letters'
const night='The room upstairs'
const kinds=[
  'A curl on the cheek. A pair of lips forming words at my shoulder in absolute silence. I wanted her. My dear, I wanted her so badly I conceived an entire life for us between her first step down from the altar and the second.',
  'The fine hair just behind his ears. The long, indolent line of the body in bed. The sex of an invalid is a matter upon which I have heard the most atrocious nonsense. I could have eaten him up, poor man, wrists first.',
  'What I wanted was the life of the house. The crossed knives on a plate. Somebody at the door with a lamp when I came in and somebody else to call out across the stairs, “Is that you?” To confess to that hunger cost me more than I had expected.'
]
function place(c,part){
  const close=singer(c)
  return [
    close?'I sang for them. I was twenty-seven, old enough to have learnt the uses of a deep breath. Sabine was thirty and the fairest creature in mourning I have ever seen. Luc had been married once before and had grown very ill in the course of it.':'I was summoned to the Fox by a woman called Adela who had made a living all her life in the singing of other people’s vows. By the time I got there she had been dead twelve hours. Under the cup by the bed, a history in her hand of the marriage of Sabine and Luc.',
    close?'When Sabine had to speak, two little spots jumped out in the hollow above her stays. Nothing came. I said the words for her. When Luc had to answer he put his lips to a cloth. I had a little of his blood on my thumb while I answered for him too.':'She was too shy and he was too ill. Adela took both their parts. For the whole wedding, from the giving of the ring to the last blessing over the bed, it was the same mouth, the same flesh at work upon the air.',
    close?'I have done this twenty times. A hundred. God help me, I know to a penny what to charge.':'I am a '+occupation[ears.indexOf(skill(c))].toLowerCase()+'. I have known for some time that the most profitable part of my profession would have to be done without a fee.'
  ][part]
}
export function intro(c) {
  c.f.chapter='rite'
  c.log([place(c,0),place(c,1),place(c,2)].join('\n\n'))
}
function say(c,i) {
  const f=c.f
  f.word=i
  f.chapter='dawn'
  c.give('vowBand')
  c.log((singer(c)?'I put my tongue to the sore place in my cheek and said it a second time.':'On the back of the page the same thing had been written out again with tremendous force.')+
    '\n\n“'+word[i][1]+'”\n\n'+(singer(c)?'I kept the little black band of hair they gave me. I kept it in a purse with a piece of sweet wood.':'When I opened the purse at the foot of the bed a little black band of hair slid out and curled on itself in my hand.')+
    '\n\nI was to see Sabine by the well on Brackenford Green. I had an idea I might ask her what it felt like to have another person married in one’s place.')
}
export function morning(c,add){
  const f=c.f
  if(f.chapter==='rite')word.forEach(([label,line,gift],i)=>add('word'+i,label,{group:album,hours:0,hint:'“'+line+'” Wear the hair ring to keep it. '+gift},()=>say(c,i)))
  if(f.chapter==='dawn'&&c.at==='green')add('well','Let her turn my hand over',{group:album},()=>{
    f.chapter='bed'
    c.log('Her hands a great deal warmer than mine. A faint violet down under the nose. She turned my hand over like a letter she expected to get money out of.\n\n“On the morning after, I woke quite early. Luc was sitting up looking down at me. He had been crying in the night. I asked him if he would have a little tea.”\n\n'+
      ['“I was carrying it back when the first pain took me. In my chest, here. I had blood in my mouth and he could breathe again.”',
       '“He laughed. ‘I heard you open the door to him,’ he said. When I came down the door was standing wide. All the bolts were right home through the wood.”',
       '“He asked me who I was. When I put my name in his hand, there was a name already written there.”'][f.word]+
      '\n\n“Then in '+(singer(c)?'your voice. Exactly in your':'Adela’s voice. Oh, the very old')+' voice he said, ‘Come up. I’ve left my door on the latch.’”\n\nThey were at the Fox now, in the room where the bed has one post blacker than the rest.')
  })
  if(f.chapter==='bed'&&c.at==='inn')add('turn','Turn the handle on the black bedroom',{group:album},()=>{
    f.chapter='want'
    c.log('He lay under a red coverlet. There was a glass of water on the table and in the bottom of it a little round thing like the gold of a very small eye.\n\n“'+c.name+'?” he said. “I told her it was an illness of the nerves. I wish you’d seen the look she gave me.”\n\nHe had a great deal of ordinary life in him yet. I had imagined something much more convenient.\n\n'+
      (singer(c)?'I shall have to set down here an indecency which goes back to the very morning of the wedding.':'I had come up intending to discharge a small obligation to a dead woman. I had been in the room less than five minutes when I knew I should have to find a better excuse to stay.'))
  })
  if(f.chapter==='want'){
    ;['I wanted Sabine','I wanted Luc','I wanted a home'].forEach((label,i)=>add('want'+i,label,{group:album,hours:0,
      hint:i===2?'Stay with them as a friend.':'Allow a courtship. You can stop short of an affair.'},()=>{
      f.want=i
      f.chapter='summer'
      c.log(kinds[i]+'\n\nThree things asked of me that afternoon. Luc wanted his glass taken to the Cloth Market, secretly. Sabine asked me if I could walk with her in Hartwood. Under my door that night, a little slip of paper on which someone had written, “If ever you are by the old keep, ask for the book of first marriages.”')
    }))
  }
}
const clue={
  sing:'The fellow who sells the little gold dragees recognised my voice. “She couldn’t do anything for him either,” he said. It was a minute before I understood he meant the first wife.',
  hand:'I had known that sediment in another house. I remember how we used to stand still in the sickroom until the bed ceased to heave. We had thought it the man moving. It was the water, far below the bed.',
  house:'I went in the back way to the rooms over the shop. There they make the little gold things up by the dozen. A woman in a brown shift was working them between her breasts for warmth.',
  oath:'The paper round the box was a little oath in itself. A man signs for each one. I had Luc’s name in the old hand, quite firm, long before the wedding.'
}
export function bedside(c,add){
  const f=c.f,hand=c.job==='hand'
  if(f.chapter!=='summer')return
  if(c.at==='market'&&!f.cause) add('glass','Show the dregs from Luc’s glass',{group:night,hours:1,hint:'Where did he get the little gold eye?'},()=>{
    f.cause=true
    c.log(clue[skill(c)]+'\n\nA mariner’s remedy from the Pith Sea. A small gold bladder blown out of the stuff that lies between a pearl and the wall of the shell. It has no virtue whatever except while it is in the mouth of somebody who loves you.\n\n“Somebody had better tell Mr Luc he’s swallowed it.”')
    c.xp('lore')
  })
  if(c.at!=='inn')return
  if(f.cause&&!f.exam){
    const easy=hand||c.rank('lore')>=3||c.done('kin:rounds')
    add('attend',hand?'Find the second beat':'Sit the night out with Luc',{group:night,hours:easy?2:5,
      hint:easy?'You have an ear for changes in a sickroom.':'Give him the better part of a night. Lore 3 or a surgeon’s practice shortens it.'},()=>{
      f.exam=true
      c.log('He put my hand under his shirt. Two beats in the hollow of his ribs. The first frightened me with its haste. The second I had known since the first time I woke in the night and found myself alive. It kept time exactly with my own.\n\n'+
        (hand?'I asked him to turn a little to the left. At once I saw how I could get the little bladder out without breaking the skin. All I needed was his permission.':
        'I sent down for an older practitioner. She felt them together, took her hand away, put it back. “One of you’s going to be rather lonely when that comes away.”')+
        '\n\nHe asked me whether I believed there was such a thing as a disease of fidelity. I ought to have been able to laugh.')
      c.xp('heart',2)
    })
  }
  if(f.exam&&!f.care){
    const settle=path=>{
      f.care=path
      c.mark('pulse','Heard the extra beat in Luc’s breast')
      c.log(path==='free'?
        '“It is my heart,” I said, “and I have been wanting it.” He inclined his head.\n\nWhen at last the little gold thing lay in the glass it began to move round the rim with a dry thin sound. Luc took in one whole beautiful breath of his own and was sick over the edge of the bed. I should like to have seen the angels come up that stair just then.':
        path==='lend'?'I said he was welcome to every beat so long as he needed it. The very instant the words were out I felt that immense rush a person feels at the first drop of the road downhill. He sat up like a boy.\n\nI had to ask him to help me to the chair. I shall have to say the rest of it sitting down.':
        'He took a mouthful of water and dealt with the matter himself. That cut us both. I took the glass away. By the time I got back the lamp was out and he was breathing in a dreadful low whistle.')
    }
    const cost=hand?{}:c.has('vowLint')?{vowLint:1}:{coin:5}
    add('take','Help him give it up',{group:night,hours:2,cost,hint:'Restore his own pulse. A surgeon’s mate can do it without help.'},()=>settle('free'))
    add('lend','Let the double heartbeat go on',{group:night,hint:'Give Luc your strength. Lose up to 5 health now. Guard will be less effective while he depends on you.',
      disabled:c.hp<=5?'Too weak to share.':''},()=>{
      c.hurt(5)
      settle('lend')
    })
    add('self','Leave the glass within reach',{group:night,hint:'He wants to do it alone. The fever may come on faster.'},()=>settle('alone'))
  }
  if(f.care&&!f.fed) add('feed','Eat supper on the bed',{group:night,cost:{bread:1},hint:'Gain time for the fever watch.'},()=>{
    f.fed=true
    c.log('“We shall never get the crumbs out,” I said. In answer he took a crust in each hand and rubbed the two together above the sheets until there was nothing left in his fingers. Sabine laughed so hard she had to put her face down in the red coverlet.')
  })
}

export function shelter(c,add) {
  const f=c.f
  if(f.chapter!=='summer')return
  const host=c.job==='house'
  if(c.at==='woods'&&!f.walk)add('walk','Take the left path with Sabine',{group:'A house apart'},()=>{
    f.walk=true
    c.log('We climbed through the beech roots. When she fell back I put out a hand. She took the arm above it and kept it pressed against her side as we went on climbing.\n\n“Sometimes he looks at me in my shift, in the morning, when I have done my hair, at the very hour I used to have the great satisfaction of seeing I pleased him. All he has to say is that I ought to eat a little fat.”\n\nShe had been to look at a house in the Red Cantons. She described the rooms to me. She went to considerable pains to describe a door between two of them.\n\n'+(host?'I knew the door. I had ordered the lock repaired myself.':'There was to be one key. She asked whether I would go and get it.'))
  })
  if(c.at==='vine'&&f.walk&&!f.roof){
    const arrive=type=>{
      f.roof=type
      c.mark('room','Found a room of Sabine’s own')
      c.log([
        'It has a narrow bed and a little door on to the lane. I tried the lock from outside and in. I have put her money back in the bottom of her purse. I should like to have something of mine in the room, even if it is only the hire of it.',
        'Above the press house a widow let us into her own apartment. How well I know the expense to which women will go to give other women some privacy! Between the two rooms she had hung a rug and put out a little table with a vase on it in case anybody should come in.',
        'The house belonged to a cousin of Luc’s. He made a great show of looking me over, asked which room I intended to take and put down three names in the book. I was suddenly very much afraid of the thing we had given him to think about.'
      ][type-1])
    }
    add('rent','Pay for the little house',{group:'A house apart',cost:{coin:6},hint:'Give Sabine privacy and the choice of a refuge.'},()=>arrive(1))
    add('guest','Ask another woman to put her up',{group:'A house apart',cost:host?{}:{vowLatch:1},hint:'A keeper of open doors can arrange a private room freely.'},()=>arrive(2))
    add('family','Sign in at Luc’s cousin’s house',{group:'A house apart',hint:'Free board. Word of any affair will reach the other spouse.'},()=>arrive(3))
  }
  if(host&&c.at==='vine'&&f.roof===3&&!f.published){
    add('screen','Make up a second bed',{group:'A house apart',cost:{cloth:1},hint:'Give the cousin a different story. Secure the room before a meeting.'},()=>{
      f.roof=2
      c.log('I hauled the mattress down the steps myself. It suited him so well to see me sweating and red with the effort that he forgot to watch the door through which the other two went out.')
    })
  }
}

export function testify(c,add){
  const f=c.f,witness=c.job==='oath'
  if(f.chapter!=='summer')return
  if(c.at==='ruin'&&!f.banns) add('page','Ask for the book of first marriages',{group:'At the old keep',hours:2},()=>{
    f.banns=true
    c.log('Luc of the Vine Road to Evelin, daughter of a man who made cords of gut for the stringing of instruments. Both of full age. Both able to speak for themselves. Underneath, in a very small hand, the date of her departure from the house.\n\nHer departure. Not one word of a burial.\n\n'+(witness?'I got the old man who kept the key to turn the book on its side. The next page had been laid on the wet ink and had taken an impression of the address.':'A loose slip had come down into the gutter of the book. An address in the arcades of Lorn.')+' And the letter E, made with a loop across it as if somebody had been coming back to cross it out.')
  })
  if(c.at==='free'&&f.banns&&!f.evelin)add('eve','Go up to the instrument maker’s rooms',{group:diary,hours:1},()=>{
    f.evelin=true
    c.log('“He does it by lying very still,” she said, after a civil enquiry about the road. “You think, I shall sit with this man a quarter of an hour. Then the maid comes in and lets the light in and you have been married to him eight years.”\n\nShe had gone to sea. He had signed a release on the back of her passage money. There had been nothing in the agreement about ceasing to be in love.\n\n“Does he still have the little gold thing? Oh, my God. Has he found somebody else to keep it warm?”')
  })
  if(f.evelin&&!f.testimony&&c.at==='free'){
    const sign=which=>{
      f.testimony=which
      c.mark('first','Read Evelin’s first contract')
      c.log(which==='truth'?'She laid the paper against the window and I made out another line coming up from behind. “For so long only as both shall desire it.” Luc and Evelin had subscribed to that. I had never seen the words on a wedding paper before. Below, in a more recent hand, was Sabine’s name.':
        'She would let the sea take the paper if I would never mention her name in that room again. I tore the first scrap off. She tore another. Soon the table was as white as a tree in bloom.')
    }
    add('copy','Get the exact words',{group:diary,hint:'A witness needs no ink. A sealed impression will serve as well.',cost:witness?{}:c.has('vowSeal')?{vowSeal:1}:{ink:1}},()=>sign('truth'))
    add('burn','Help her bury the evidence',{group:diary,hint:'Keep Evelin out of their marriage. You forfeit the written release.'},()=>sign('ash'))
  }
  if(witness&&f.testimony==='truth'&&!f.release&&c.at==='ruin') add('release','Read all three names into the quiet',{group:diary,hours:1,hint:'Release any of the three who wish to go their way. No disclosure required.'},()=>{
    f.release=true
    c.log('I tried the words several times, first in the east end, then in the west, then standing outside the door. At last the voice ceased to come back at me and I was able to say to each of them in turn, “If you should wish to go you may do it without asking.”')
  })
}

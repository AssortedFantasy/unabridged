import {ids,name,choose,back,links} from './house.mjs'
import {familyInit,familyItems,familyAway,letterView,letter,watchView,watch} from './family.mjs'
import {copperInit,copperItems,copperAway,copperView,copper,parcel,steamView} from './copper.mjs'
import {loftInit,loftItems,loftAway,loftView,loft,birdText} from './loft.mjs'
import {danceInit,danceItems,danceAway,danceView,dance,danceEnd} from './dance.mjs'
export const livesInit=()=>({...familyInit(),...copperInit(),...loftInit(),...danceInit(),acts:ids.map(()=>0),boon:ids.map(()=>'')})
export const livesItems={...familyItems,...copperItems,...loftItems,...danceItems}
export function livesAway(c,add){
  if(!c.f.signed)return
  familyAway(c,add);copperAway(c,add);danceAway(c,add);loftAway(c,add)
}
export function livesEnd(c,results){
  const f=c.f
  if(f.acts[0]===3&&f.posted<f.week){
    f.acts[0]=4;c.log('A stiff roll of sea paper waits by Eska’s plate.')
  }
  danceEnd(c,results)
}
const doors=[
  ['Eska is teaching an old man to write his name by running a finger along the cuts in a piece of wood. She waits until he is out of sight before opening the drawer containing the letters.',
   'A clean fish knife rests on the sill. Eska has put away her pen. You hear her mouthing the words of a song.','The letter to Piri','Read or write at Eska’s desk'],
  ['A small girl with a white nightshirt on over all her other clothes puts her finger to her lips. Behind her, in a bed with a picture of a woman in a green coat hanging over it, her father is fast asleep.',
   'He has tied a little bell to each of Polly’s ankles. She walks on her hands when she wants to get away from him.','Polly’s bedtime','Look in on Polly'],
  ['“Wipe that spot on your chin.” Una catches you looking back at the door with a hole in the shape of a heart. “Tess and I did business together once. There are still two pans over that fire.”',
   'A length of knotted string hangs out of the window. From below comes a rattle of spoons and Una has the pot off the stove before you can say good morning.','A share in the kitchen','Work the copper'],
  ['Tess is trying on a customer’s evening gloves. They are a good half inch short of her fingers. “A woman who never washed a sheet in her life.” She sighs happily. “On the other hand, that’s my living.”',
   'Two clean shirts sail out over the edge of the gallery, flapping like men on their way down. “Grab them,” Tess calls. “I’m running out of pegs.”','The laundry account','Work the copper'],
  ['“Mind the middle of the room. I waxed it myself.” Your foot goes out from under you. Rook twirls you to safety with an ease that suggests he keeps that patch like that on purpose.',
   'A woman in a fishmonger’s apron is learning the great slow sweep that opens a court ball. Rook lets you through without missing a step.','A course of three dances','Call the dancers'],
  ['Len has lived here all his life. He shares a little wooden box with an alarm clock. Everything else in the room, including the best part of the bed, is devoted to pigeons.',
   'Len makes the sound of a bird coming in with the wind against it. It is some time before you realise the bird is in his mouth. He spits out a silver whistle.','The pigeon races','Enter a bird']
]
const show=[letterView,watchView,copperView,copperView,danceView,loftView]
const run=[letter,watch,copper,copper,dance,loft]
export function atDoor(c){
  const f=c.f,i=f.who
  return doors[i][Number(c.time>=17||c.time<6)]+'\n'+(f.acts[i]===9?'Settled in. ':'')+(f.good[i]?f.good[i]+' full suppers. ':'')+(f.acts[i]===0?doors[i][2]+'.':'')
}
export function visitStory(c,add){
  const f=c.f,i=f.who
  if(f.acts[i]===0)add('meet'+i,doors[i][2],{hours:0,group:'Life at home',hint:'Get to know '+name(i)+'. You can return to their story at any time.'},()=>{
    f.acts[i]=1;f.page='business';c.log([
      '“If I put certain words in the wrong order she’ll know I’m lying. I haven’t seen my daughter in eleven years. I can still hear her say, ‘Don’t do that thing where you sound like a person in a song.’”',
      'Dar sits up in bed and takes a torn piece of paper from under his pillow. “I’ve been making arrangements for Polly. If we can get through these six nights I can say goodbye to that shift for good.”',
      'Una lifts the lid off the steam jacket. There is a space below it for another pan. “Separate waters, same heat. We made a pretty penny when Tess and I were in business.”',
      '“You can run the wash on the very same fire as the kitchen. The trick is to find a job for each of us at the same temperature.”',
      'Rook claims he can teach anyone on two legs to dance. He is visibly dismayed when all his neighbours show up at once.',
      '“I can get a bird home from anywhere within nine hours of this window.” Len looks down at his hands. “What I need is somebody with good legs to carry it the other way.”'
    ][i])
  })
  else choose(c,add,'business',doors[i][3],'business',doors[i][2]+'.',()=>{},'Life at home')
  if(i===3)parcel(c,add)
}
export const businessView=c=>show[c.f.who](c)
export function business(c,add){
  const f=c.f
  run[f.who](c,add)
  choose(c,add,'door','Back to '+name(f.who)+'’s door','visit')
  back(c,add)
}
export function steam(c,add){choose(c,add,'business','Back to the pans','business');back(c,add)}
export const steamRules=()=>steamView
export function errands(c){
  const f=c.f
  return [
    f.acts[0]===2?'Take Eska’s letter to the Lettered Coast.':f.acts[0]===4?'See Eska for Piri’s reply.':'',
    [2,3].includes(f.acts[1])?'Find Venn in the Ninth Borough.':f.acts[1]===4?'Tell Dar about Venn.':'',
    f.parcel?'Show the work in the Show Flat at the Draper’s Yard.':f.linen&&!f.commons.includes('sun')?'Take the linen to Tess.':'',
    f.dances.length&&f.tour!==f.week+1?'Your dancers can play the Free City of Lorn.':'',
    birdText(c)
  ].filter(Boolean).join(' ')
}

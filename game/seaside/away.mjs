// One letter per shared winter, independent of the optional island office.
// Record only public road stops while invited. A change of relationship
// before the reply arrives changes its ending, never the player's message.
import {people} from './surf.mjs'

export const awayInit=()=>({postbag:null,letters:{},souvenir:{}})
const namePlace=(c,k)=>c.place(k).name
const speaking=(f,p)=>f.love===p
function answer(c){
  const f=c.f,{p,stops,question}=f.postbag
  const [a,b,d]=stops.map(k=>namePlace(c,k))
  const home=f.winter[p]==='home',dear=speaking(f,p)
  const text=p==='c'?
    'Dear '+c.name+',\n\nI have your note. “'+question+'” I read it at the stove and burnt three fritters. I put them in the window with three labels, '+a+', '+b+' and '+d+'. Somebody bought the lot. It turns out you can sell anything here if you tell people it came a long way.'+
    (home?' The apricots have come up under the back step. In another ten years we’ll have to go round by the front.':' That bath is still a good cart but it’s a very poor bath now. I have to sit with one cheek over the hole.')+
    (dear?'\n\nI save up the things I want to say to you in bed. I save them all day and by the evening I can’t remember a single one except come here.':'\n\nI have a very good story about a gentleman who came in to be married and took home a pudding. Remind me to tell it to you when I see you.')+
    '\n\nClary. There’s a piece of paper round this that you can eat. This IS the piece of paper, so read it first.':
    'Dear '+c.name+',\n\n“'+question+'” I have your note clipped up in front of me. Your writing looks wonderfully like a line of people running for a boat.'+
    (home?' On the back wall of the studio I’ve begun a picture of the beach in winter. Everything is finished except the sky.':' We put the frame up on a hill the other day, with nothing in it. The money we made! You’d think nobody had ever seen a view.')+
    '\n\nI tried painting the road from '+a+' to '+b+' as it would look from '+d+'. There are considerable difficulties of perspective. I’ve made you very large.'+
    (dear?'\n\nWhen you get back I want you to show me where I went wrong with the mouth. Several times if you can spare the time.':'\n\nYou can have the original if you like. Use the lid of a biscuit tin for a frame.')+'\n\nTonio.'
  f.letters[p]={text,stops,dear}
  f.postbag=null
  c.log('A small white bird lands on your shoulder, shifts its weight pointedly to the other foot and waits until you notice the envelope.')
  c.log(text)
  c.log('Keep the letter. You can read it again and arrange a welcome on the dunes with '+people[p]+'.')
}
export function roadPost(c){
  const card=c.f.postbag
  if(!card||c.at.startsWith('seaside')||card.stops.includes(c.at))return
  card.stops.push(c.at)
  if(card.stops.length===3)answer(c)
}
export function awayNote(f){
  if(f.postbag)return ' Letter to '+people[f.postbag.p]+' · '+f.postbag.stops.length+'/3 road stops outside Sugar Sand.'
  const home=['c','t'].filter(p=>f.letters[p]&&!f.souvenir[p]).map(p=>people[p])
  return home.length?' On the dunes · a welcome from '+home.join(' and ')+'.':''
}
export function summerPost(c,add){
  const f=c.f,p=f.mate,clary=p==='c',who=people[p]
  if(!f.winter[p])return
  if(!f.postbag&&!f.letters[p])add('farewell','Leave a note for '+who,{hours:0,group:'After winter',input:{label:'Your parting words',limit:75,initial:'Write to me while I’m away.'},hint:'A personal reply after three different road stops beyond Sugar Sand. Once each.'},line=>{
    f.postbag={p,question:line||'Write to me while I’m away.',stops:[]}
    c.log(clary?'You tuck the note in the vegetable pocket of her apron. Something in there is very nearly ripe.':'You leave the note on the easel, where the wind tries to read the whole of it at once.')
  })
  const card=f.letters[p]
  if(!card)return
  add('reread','Read '+who+'’s letter again',{group:'After winter',hours:0},()=>c.log(card.text))
  if(f.souvenir[p])return
  add('returning',clary?'Bring her a new name for a cake':'Sit for the traveller’s portrait',{
    group:'After winter',input:{label:clary?'Name your cake':'Title of the portrait',limit:48,initial:namePlace(c,card.stops[2])},
    hint:'Name a keepsake on these dunes.'},title=>{
    f.souvenir[p]=title||namePlace(c,card.stops[2])
    c.log(clary?'She says the name a few times. “Good.” A thick layer of sugar on the board. She writes “'+f.souvenir[p]+'” in it with her finger and slaps down the dough. When she turns it over the letters are crisp as lace.':'He has put you at the very end of the world, on a low stool, with both your feet in the sea. The sky goes on to the edge of the paper and down the wall behind you. “'+f.souvenir[p]+'.”')
    if(clary)c.give('seasideSlice',3)
    else c.give('seasideMini')
    if(card.dear&&!speaking(f,p))c.log(clary?
      'There’s a little hesitation at the end of the day, pots washed and everything put away. Then Clary gives you the broom and takes the other one herself. You sweep your way out of the shop side by side.':
      'He asks you about the mouth again. You hand him the brush. “A little further up on the left.” He paints it so. From the edge of the world you give the pair of you a small, crooked smile.')
    else if(card.dear)c.log(clary?'“Come here,” she says. The words have been waiting for you all day.':'You correct him about the mouth. The first time you’re very careful about the wet paint.')
    else {
      c.log(clary?'The pudding was shaped like a bishop. You laugh so hard she has to begin again.':'The portrait fits the tin exactly. You hang it up where you can both see it from the stove.')
      if(speaking(f,p))c.log(clary?'“You know, I had a whole other ending to that letter.” She whispers it in your ear.':'On the back of the tin he paints the two of you as you are now, nose to nose.')
    }
    c.mark('home'+p,'Came home to '+who+' after winter')
  })
}

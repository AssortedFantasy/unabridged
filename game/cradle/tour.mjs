import {home,lines,change,said,forecast,prose} from './common.mjs'
import {stops} from './fairs.mjs'
import {bathState,bathScene,bathActions,gifts} from './baths.mjs'
import {album,family,menu,back} from './growing.mjs'
export const cart='cradleCart'
export const onRoad=f=>f.tour&&f.lists.length<6
export const site=f=>stops[Math.min(5,f.lists.length-(f.dinner?1:0))]
const isFull=f=>f.lists.filter(a=>a.length===4).length
const yes=(f,s,i)=>f.lists[s]?.includes(i)
const eve=f=>f.lists.length-1
const table=f=>[
  [
    '“I want one,” says Nel. It takes you a moment to realise she means the wedding. “Joss says everyone will expect children after. I don’t think I want those.”',
    ['Offer to make a gown together',{n:2},'“Both gowns,” she says. “She’ll want pockets. For the dog.”'],
    ['Tell her about becoming a parent',{pair:1,p:1},'You tell them it was a wet night and a very old bathtub. § has heard the story a hundred times and wants to hear it again.' ]
  ],[
    (yes(f,1,2)?'Silver’s letter is written in a painfully familiar hand.':'The mason leaves a forwarding address under a stone.')+' Bena’s brother has a family of his own now and doesn’t know how to tell them about you.',
    ['Have Bena draw you all',{b:2},'She includes herself. On the back of the picture she draws the little house and writes “We kept your bed.”'],
    ['Send the children over to meet him',{pair:2},'They come back with two small cousins who want terribly to see the cart. The taller one looks exactly like §.']
  ],[
    (yes(f,2,0)?'Jory’s hands are still damp. ':'Jory is tired from the lamps. ')+'“I know she’ll want to stay with you. You’ve raised a family together. Where do I fit in?”',
    ['Offer to take over the whole business',{jar:2},'“Only till she misses it.” Later Jory brings you the key to their spare room and makes a great show of explaining the intricacies of the latch.'],
    ['Make Jory a partner on the road',{b:1,pair:1},'She’s a good deal better with horses than any of you. By dawn she’s hung her own lamp on the back.']
  ],[
    (said(f,'p',7,0)?'He lays down a map. You recognise the folds. ':'')+'§ has an offer of a berth across the sea. He wants to go but he’s worried about leaving Nel with the whole weight of getting you and Bena through old age.',
    ['Send him on his way with a stake',{jar:-2,p:2},'He puts the money in his shoe. You find it in your own boot the next day with a note on the back of a timetable.'],
    ['Ask them to work out a rota',{pair:2},'They give you all of May to do exactly as you please and divide the ships of the world up between them.']
  ],[
    (yes(f,4,0)?'There are two old wooden shoes under the steps. ':'')+'“How long have you got?” asks §, very low. He’s noticed that your hair hasn’t changed colour once in eighteen years.',
    ['Tell him about the time outside',{p:1,n:1},'You tell them how little of it has passed. “You could meet my brother’s grandchildren,” says Nel. You have to put your head down on the table for a minute.'],
    ['Show them the stitches that hold you here',{pair:1,b:1},'Nine little islands. You go round the whole quilt, one hand after another, telling the stories behind the colours.']
  ],[
    '“Family meeting,” says Nel. “First item. ¤ has never, to my certain knowledge, had a bath.” They have the water ready. You know that expectant hush.',
    ['Ask them to wash your hair',{p:1,n:1},'He holds the jug high. She makes a lather. It is one of the strangest pleasures of your life to sit with your eyes shut and let the children do this for you.'],
    ['Splash them both',{pair:2},'You get them both square in the face. Nobody stays dry, not even Jory up a ladder with her good trousers on.']
  ]
][eve(f)]
function settle(c,s){
  const f=c.f
  f.lists.push(s.seen);f.bath=null;f.dinner=true
  c.log(prose(f,stops[s.i].dinner))
  if(s.seen.length===4)c.mark('full'+s.i,'A full house · '+stops[s.i].title)
}
function dinner(c,add){
  const f=c.f
  for(const [i,[label,e,result]] of table(f).slice(1).entries()){
    add('meal'+i,label,{hint:forecast(f,e),disabled:e.jar<0&&f.jar<2?'Need two savings.':''},()=>{
      change(f,e);f.meals.push(i)
      c.log(prose(f,result))
      c.move(site(f).at);f.dinner=false
      if(f.lists.length<6)c.log('The horses are away. Meet the family at '+c.place(site(f).at).name+'.')
      else{
        c.give('cradleBrush');c.mark('baths','A last bath for the family')
        if(isFull(f)===6){c.give('cradleCopper');c.mark('perfect','Never turned a bather away')}
        c.log('Jory gives you a long-handled brush to take home. Return to Damson Row and find out where everyone settles.')
      }
    })
  }
}
export const tourNote=c=>{
  const f=c.f
  if(!f.tour)return 'Both children grown. Launch the travelling baths at Damson Row.'
  if(f.dinner||onRoad(f))return 'Travelling baths · '+c.place(site(f).at).name+' · '+site(f).title+' · '+(f.dinner?'Stay for dinner.':f.lists.length+'/6 stops.')
  return 'Damson Row · '+isFull(f)+' full houses out of 6. Visit the children.'
}
const loading=f=>{
  const q=lines(f.quilt)
  const extra=[Math.min(2,q.bright)+(f.b>=8?1:0)+(f.rooms.includes('r')?1:0),Math.min(2,q.warm)+(f.rooms.includes('h')?1:0)]
  return 'Quilt, rooms and drawings · +'+extra[0]+' bells and +'+extra[1]+' logs per stop.'+
    (f.rooms.includes('v')?' Printed tickets earn 2 extra coin.':'')+(f.b>=4?' Bena can fan an extra log into life.':'')+(f.jar>=2?' Two savings buy two more logs.':'')+'\n'+gifts(f)
}
const closing=f=>[
  f.meals[0]===0?'Nel and Joss marry in matching dresses. Halfway through the vows a small dog puts its head out of a pocket.':'Nel and Joss throw a dinner to mark five years together. They do it every five years. There’s always a place for you.',
  f.meals[2]===0?'In Lorn, Bena keeps a little corner of the front room for drawing. Jory spends most of the evenings in it, pretending to read.':'Bena and Jory go on the circuit again in spring. For the first time Bena sleeps through the whole journey between towns.',
  f.meals[3]===0?'§ comes home after three years with a small fortune in his left shoe and his right one held together with string.':'§ works the coastal route. When he gets leave he writes first to his sister, who tells him what needs doing.',
  f.pair>=4?'Each knows where the other keeps a key.':'When one needs the other they still send word through you.'
].join('\n\n')
export function tourScene(c){
  const f=c.f
  if(c.at===cart){
    if(f.dinner)return prose(f,site(f).dinner+'\n\n'+table(f)[0])
    return f.bath?bathScene(c):site(f).start+'\n\n'+loading(f)+'\n\n'+site(f).rule
  }
  if(c.at!==home)return
  if(f.page==='book')return family(f)+'\n\n'+album(f)
  if(!f.tour)return family(f)+'\n\nSix stops with a bathhouse on wheels, starting at Orr Ferry. Bring water of the right temperature to the right people. The whole family will pitch in.\n\n'+loading(f)
  return f.lists.length===6&&!f.dinner?prose(f,closing(f))+'\n\n'+family(f):tourNote(c)+'\n\n'+loading(f)
}
export function tour(c,add){
  const f=c.f
  if(c.at===cart){
    if(f.dinner)dinner(c,add)
    else if(f.bath)bathActions(c,add,settle)
    else add('open','Open the baths',{hint:'Try as often as you like. The guest list is final when you settle.'},()=>{
      f.aid=c.done('kin:night')
      f.bath=bathState(f,f.lists.length);c.log('Bena hands you the fire irons. § pins the list up by the stairs.')
    })
    add('ashore','Step out of the cart',{hours:0,hint:'Keep your place.'},()=>{c.move(site(f).at);c.log('You go down the wooden steps.')})
    return
  }
  if(f.tour&&(onRoad(f)||f.dinner)&&c.at===site(f).at)add('cart','Climb into the travelling baths',{hours:0,hint:site(f).title},()=>{c.move(cart);c.log('A hand reaches out to pull you aboard.')})
  if(c.at!==home)return
  if(f.page==='book')return back(c,add)
  menu(c,add,'book','Read the family book')
  if(!f.tour)add('start','Hitch up the travelling baths',{hint:'Meet them at Orr Ferry.'},()=>{
    f.tour=true
    c.log('The horses start at the sound of the kettle whistling. The baths are out of the village before the steam has cleared. First stop, Orr Ferry.')
  })
  if(f.lists.length===6&&!f.dinner&&!f.closed)add('homecoming','Hang the keys on the doorpost',{hint:'Reopen the house for Sunday dinners.'},()=>{
    f.closed=true;c.mark('return','A place to return to')
    c.log(prose(f,'¤, they write on the envelope. There are three keys in it. One for each of the children’s front doors and one, very neatly cut, for yours.'))
    if(f.b>=8){
      c.give('cradleAlbum');c.log('The town printer is out of business. It’s Bena’s book in all the windows. She’s put you in the front.')
    }
  })
  if(f.closed&&f.supper!==c.day)add('supper','Have the family over',{hours:2,hint:'Once daily. Recover 8 health and take two bread.'},()=>{
    f.supper=c.day;c.give('bread',2);c.heal(8)
    const m=c.pick(f.quilt);c.log('Someone points to a square on the quilt. '+m.t+'. '+(m.m?'“'+m.m+'” ':'')+'By the end of the meal you have heard three different stories about that day.')
  })
}



// Rimhaven → seasideSand. copy opens Hotel Kiss, cup3 earns a sail sash,
// room3 frees Lolo & Nip, the two people made of salt water.
// surf.mjs: six strokes. hotel.mjs: each ribbon is also a walking route.
import {people,boards,surfActions,surfScene,visitorBoard} from './seaside/surf.mjs'
import {bathGoal,diveActions,hotelActions,hotelScene} from './seaside/hotel.mjs'
import {startCompany,company,companyScene,visit} from './seaside/company.mjs'
import {tourInit,deskTour,tourNote,outing} from './seaside/tour.mjs'
import {awayInit,roadPost,awayNote} from './seaside/away.mjs'
import {replays} from './seaside/tests.mjs'

function sand(c,add) {
  const f=c.f
  if(f.surf){add('resume','Climb back on the board',{hours:0},()=>{c.move('seasideWave');c.log('You recover your footing.')});return}
  for(const p of ['c','t'])if(f.mate!==p) {
    add('with'+p,'Ask '+people[p]+' to ride',{group:'Sugar Sand',hours:0,hint:p==='c'?'Clary can level the board once a ride. No romantic obligation.':'Tonio can reverse the waves once a ride. Switch partners freely.'},()=>{
      f.mate=p
      c.log(p==='c'?'Clary takes the stick of rock out of her mouth, inspects the end and puts it behind one ear. “A short word about standing on me. Very welcome, except for the left tit where I have a spot of sunburn.” She offers you a hand.':
        'Tonio takes your measure with a piece of string. “For the obituary,” he explains. “I like to get in early.” He is blushing so fiercely you take pity on him and laugh.')
    })
  }
  if(!f.mate)return
  visitorBoard(c,add)
  if(f.bill&&c.state.flags.letter?.sundayGuests?.length)return
  boards(c,add)
  visit(c,add)
  if(!f.history)add('history','Ask about the pink roof',{hours:0},()=>{
    f.history=true
    c.log('“Hotel Kiss. One hundred and six rooms, all with a view of the sea. Especially now.” Clary sticks her thumb in a little twist of paper and brings it out coated in yellow sugar.')
    c.log('“They built it on a shoal of copying salt. Step to the left, the water steps left. We did a number on a board every evening and the waves did it after us. Very pretty. Then the water learnt to turn over in bed. Nobody hurt, except in their pocket. I was down a perfectly good cake.”')
  })
  if(f.rides)add('lobby','Swim down to the Hotel Kiss',{group:'Sugar Sand',hint:'Bring your salt copy. No breath timer.'},()=>{
    c.move('seasideKiss')
    c.log('A door under the water gives a very satisfactory sigh and lets you in.')
  })
}
export default {
  id:'seaside',title:'The Hotel Kiss',
  guide:{at:'rim',text:'On Sugar Sand, take a stranger’s hand and ride the surf two to a board. The sea is watching closely.'},
  places:{
    seasideSand:{name:'Sugar Sand',links:['rim'],desc:'A white beach between the oyster sheds. Striped bathing tents breathe in and out. Beyond the breakers you can just see the pink tin roof of a hotel, with a cormorant standing on the chimney at a right angle.'},
    seasideWave:{name:'Two to a board',links:[],desc:'A long board of polished lemonwood. You take the front. There are two shadows under the wave.'},
    seasideDunes:{name:'The peach dunes',links:[],desc:'A summer table of driftwood laid for two. A stove at one end and a light easel at the other.'},
    seasideKiss:{name:'Hotel Kiss',links:[],desc:'The hotel lies on its side. You swim down the length of a banister. A guest has left his collar neatly buttoned round a newel post.'},
    seasideRoom:{name:'The sideways hotel',links:[],desc:'A web of bright lines on the ceiling divides the room into sixteen squares.'}
  },
  items:{
    seasidePrint:{name:'Last print of the season',tags:'paper art',slot:'charm',traits:{heart:3,spirit:2},value:42,desc:'At a distance a blue wave. Come closer and you can see the people.'},
    seasideStove:{name:'Walking stove',tags:'tool fire',slot:'tool',traits:{warmth:2},value:17,desc:'Wear on the road to bake a slice of the sky every six hours of walking between places.'},
    seasideAlbum:{name:'Honeymoon album',tags:'art book paper',slot:'tool',traits:{heart:2,lore:1},value:21,desc:'Six moving pictures. Orla at the pier post office can use a travelling album.'},
    seasideSlice:{name:'A slice of the sky',tags:'food cake sugar travel',value:4,desc:'The lightest ration in the world. Its paper wrapper adds greatly to the weight.'},
    seasideMini:{name:'Beach miniature',tags:'art painting gift',value:12,desc:'The sun shines straight through. Tonio remembers your latest inscription on the dunes.'},
    seasideApron:{name:'Clary’s good apron',tags:'cloth garment',slot:'body',traits:{craft:2,warmth:2},value:18,desc:'Three degrees of brown, from honey to the scorched caramel of the pockets.'},
    seasideSun:{name:'Tonio’s little sun',tags:'fruit light',slot:'offhand',traits:{sight:2,warmth:2},value:18,desc:'An apricot that has given light to the two smallest dancers in the world.'},
    seasideSash:{name:'Wedding sash',tags:'silk cloth prize',slot:'back',traits:{sail:2,speed:1},value:26,desc:'Sewn from the remnants of a pair of championship bathing costumes. It knows what the waves are up to.'},
    seasideSponge:{name:'Flying sponge cake',tags:'cake food sugar',value:7,desc:'The outside edge, with all the icing. Tied to your belt with a little string.'},
    seasideBrush:{name:'Tonio’s sable brush',tags:'art tool',slot:'tool',traits:{craft:1,focus:1},value:12,desc:'Does particularly fine work underwater.'},
    seasideBell:{name:'Glass cherry',tags:'glass charm',slot:'charm',traits:{heart:1,speech:2},value:20,desc:'A clapper from the bell in the Hotel Kiss. On occasion it says something quite uncalled for.'},
    seasideSnow:{name:'Currant snowball',tags:'ice fruit food',value:4,desc:'Made from best winter, the kind with a little pink in it.'},
    seasideParasol:{name:'Inside-out parasol',tags:'silk cloth waterproof',slot:'offhand',traits:{rain:3,spirit:1},value:16,desc:'A piece of sky with a handle. An excellent way of getting rain back into its cloud.'}
  },
  init:()=>({
    ...awayInit(),...tourInit(),...startCompany(),mate:'',history:false,surf:null,rides:0,ribbon:'',book:[],rode:{},won:{},best:[0,0,0,0,0],cups:[],
    desk:false,dive:null,long:false,rooms:[],bath:false,bill:false,posters:[],practice:null
  }),
  scene(c){
    const f=c.f
    switch(c.at){
      case 'seasideDunes':return companyScene(c)+(f.mate==='t'&&f.kept?' Latest miniature · '+f.kept:'')+
        (f.souvenir[f.mate]?(f.mate==='c'?' On the menu · ':' On the wall · ')+f.souvenir[f.mate]:'')
      case 'seasideSand':return !f.mate?'Clary Vale, a big woman with a plait the colour of a boiled lobster, sells fritters from a copper pan. Tonio Peat is painting a stormy sea on a piece of canvas in front of a perfectly good real one. Both are looking for someone to ride with.':
        people[f.mate]+' has the board ready. '+(!f.rides?'Try Little Spoon first. The water remembers the last six moves you finish.':f.trip?'A small voice from the neck of a flask asks how long it is till the next stop.':f.rooms.includes(3)?'Two salt people are waving from the windows of the hotel.':'A second pair of you are dancing in the shallows. Take your copy to the hotel.')
      case 'seasideWave':return surfScene(c)+(f.surf?.hotel?bathGoal(f):'')
      case 'seasideRoom':case 'seasideKiss':return hotelScene(c)
    }
  },
  actions(c,add){
    outing(c,add)
    switch(c.at){
      case 'seasideDunes':return company(c,add)
      case 'seasideSand':return sand(c,add)
      case 'seasideWave':return surfActions(c,add)
      case 'seasideKiss':
        add('surface','Swim back to Sugar Sand',{group:'Travel'},()=>{c.f.desk=false;c.f.practice=null;c.move('seasideSand');c.log('Water drains from your ears. The beach comes back with a rush.')})
        deskTour(c,add)
        return hotelActions(c,add)
      case 'seasideRoom':return diveActions(c,add)
    }
  },
  after(c,a,prev){
    if(c.at===prev.at||!a.id.startsWith('go:'))return
    if(c.f.postbag)roadPost(c)
    if(!c.wears('seasideStove'))return
    c.f.cool+=c.hour-prev.hour
    if(c.f.cool>=6){
      c.f.cool%=6
      c.give('seasideSlice')
      c.log('The little stove gives a piercing whistle. A warm slice of cake slides into your hand.')
    }
  },
  journal(c){
    const f=c.f
    if(!f.mate)return
    return 'Sugar Sand, off Rimhaven. '+(f.surf?'There is a ride in progress.':!f.rides?'Finish six gestures on Little Spoon.':!f.rooms.includes(0)?'Swim down to the Hotel Kiss with your copy.':!f.rooms.includes(3)?'Bring down the cake and restore the portraits. Ring the bell.':tourNote(c))+(f.cups.length?' Surf titles '+f.cups.length+'/4.':'')+awayNote(f)
  },
  needs:['letter'], // cross-replay only
  tests:replays
}



// Enter from Stillwater. river:boat (riverShaving), river:song (riverBarrel),
// river:born (riverScale), river:full, river:choir (riverEar). Aul uses the
// six pilots in history and the final wet/dry households in town.board.
// Only player-confirmed departures advance either local clock.
import {books} from './river/libretto.mjs'
import {ocean,oceanLog,street,rejoin,sailingTown} from './river/town.mjs'
import {deck,sing,reading,poem,freshSong} from './river/song.mjs'
import {startRun,sailing,onFish,accounts} from './river/roll.mjs'
import {tests} from './river/tests.mjs'

function yard(c,add){
  const f=c.f,g=f.history.length
  if(f.revise){
    for(let i=0;i<g;i++)add('erase'+i,'Rewind to '+books[i].title,{hours:0,hint:'Discard this crossing and all later ones, including the swim. Keep external rewards.'},()=>{
      f.history.splice(i);f.song=freshSong();f.run=null;f.read=f.revise=false
      c.move('riverDeck');c.log('The barrel runs backwards under your fingertips. The smell of the year comes up through the boards.')
    })
    add('leave','Keep the song',{hours:0},()=>{f.revise=false;c.log('The pawl drops back into place.')})
    return
  }
  if(!f.boat){
    add('name','Carve a name in the stern',{input:{label:'Name the ferry',initial:'Potato',limit:36},hint:'Play six generations of an old rowing song. You can step away at any time.'},word=>{
      f.boat=word||'Potato'
      c.log('“Go on then, '+f.boat+'. There never was a boat that could keep her own name to herself.”\n\nShe puts your hand to the crank. As it goes round there is a powerful smell of wood smoke and a sensation, altogether new to you, of having no bones but a hundred ribs.')
      c.move('riverDeck')
    })
    return
  }
  if(g<6)add('back','Turn the barrel · '+books[g].title,{hours:0},()=>{c.move('riverDeck');c.log('The little wheel begins to turn.')})
  else if(!f.town)add('open',f.run?'Go back under the water':'Wake the old woman',{hours:0,hint:'Swim home through six generations. Rehearse as often as you like.'},()=>{
    if(!f.run){
      startRun(f)
      c.log('“Open your hand,” you say.\n\n“What if I do, and there’s nothing there?”\n\nYou lay your ear against the wrinkled fingers. Inside is the sound of a ship being launched. The tumult of feet on the ways. The crack of timber giving under a terrible weight.\n\nYour gills open. There is no end to the amount of the world you can breathe in.')
    }
    c.move('riverSkin')
  })
  if(f.town)rejoin(c,add)
  if(!f.town){
    if(!f.tow&&g<6){
      const ready=c.rank('craft')>=3||c.trait('sail')>=2||!!c.state.bag.fenBoat
      add('tow','Rig a second steering line',{hint:'Two pulls each year. Free with craft 3, sail 2 or a Folding coracle.',cost:ready?{}:{rope:1}},()=>{
        f.tow=true;c.log(c.state.bag.fenBoat?'You unfold Elsewhere and run a line through her borrowed rowlocks.':'The second length of cord lies in the groove worn by the first.')
      })
    }
    if(!f.net){
      const gift=c.state.bag.afterGauze||c.done('fen:run')||c.rank('heart')>=4
      add('net','Tie two extra knots',{hint:'Two extra knots on the swim home. Free with Widow’s lace, heart 4 or a moon eel run.',cost:gift?{}:{cloth:1}},()=>{
        f.net=true;if(f.run)f.run.knots+=2
        c.log('The old woman worries the knots with her teeth until she is satisfied. “That’ll hold a house.”')
      })
    }
    if(g)add('rewind','Rework the song',{hours:0,hint:'Choose a year to play again. You’ll lose all later verses and any swim.'},()=>{f.revise=true;c.log('You lift the pawl.')})
  }
  if(g){
    add('poem','Sing the whole song',{group:'The barrel',hours:0},()=>c.log(poem(f)))
    for(let i=0;i<g;i++)add('book'+i,'Year '+(28*i)+' · '+books[i].title,{group:'The barrel',hours:0,hint:'Read this chapter again.'},()=>c.log(reading(f,i)))
  }
}
export default {
  id:'river',title:'I Was a Boat on the Min',
  guide:{at:'still',text:'Turn a windlass in the Pitch House. Steer a ferry for six generations and find out why an old woman keeps one hand closed.'},
  places:{
    riverYard:{name:'The Pitch House',links:['still'],desc:'A ferry on trestles in a shed of blackened wood. Inside the windlass a brass barrel set with little pins, like a music box. An old woman sits on the bench beside it with one hand closed. With the other she is trying a few notes.'},
    riverDeck:{name:'A long ferry on the Min',links:[],desc:'Two oars, an iron ring, a tooth of wood for every stroke of the song.'},
    riverSkin:{name:'The other side of the song',links:[],desc:'You have a coat of six great plates, and your mother’s taste for a long journey.'},
    riverTown:{name:'A street at sea',links:[],desc:'The animal moves like a continent in the bed of the river. A row of little birds settles along the seam of a fin.'}
  },
  items:{
    riverShaving:{name:'A curl from the first boat',tags:'wood charm',value:8,desc:'A child’s thumbprint in the grain. In Aul even a shaving can pass for a ship.'},
    riverBarrel:{name:'Barrel of the Min',tags:'brass tool art',value:25,slot:'offhand',traits:{heart:2,sail:1},desc:'Punched with the marks of six generations of rowers. Turn it in the Pitch House at Stillwater.'},
    riverScale:{name:'Plate of a young navy',tags:'scale armor waterproof',value:24,slot:'back',traits:{guard:2,rain:2,haul:2},desc:'A great smooth shield. On the inside, the floor plan of a house.'},
    riverEar:{name:'Pearl of six voices',tags:'pearl jewel',value:35,slot:'charm',traits:{speech:2,spirit:2,sail:2},desc:'Every voice in the pearl remembers a different day of the same year.'},
    riverApple:{name:'Apple from the high sky',tags:'fruit food charm',value:30,slot:'charm',traits:{vigor:5,focus:2,heart:1},desc:'A little bite out of it, and a fine white string tied round the stalk.'},
    riverKite:{name:'Pearl’s atlas',tags:'cloth paper sail',value:40,slot:'back',traits:{sail:3,sight:3,speed:2},desc:'An atlas of seven skies pasted to a frame of split cane. You have to put it up in a high wind to read it.'}
  },
  init:()=>({boat:'',history:[],song:freshSong(),high:0,tow:false,net:false,read:false,revise:false,run:null,town:null,air:ocean()}),
  scene(c){
    const f=c.f,g=f.history.length
    if(c.at==='riverYard')return f.revise?'Choose the first year to erase. Later crossings depend on it.':!f.boat?'“I need a boat,” she says. “Would you mind very much being one?”':f.town?accounts(f,f.town):f.boat+' · '+g+' of 6 crossings · '+f.history.reduce((n,h)=>n+h.knots,0)+' knots sung.'+(g===6?' The barrel won’t turn any further.':'')
    if(c.at==='riverDeck'&&g<6)return deck(f)
    if(c.at==='riverSkin'&&f.run)return onFish(c)
    if(c.at==='riverTown'&&f.town)return street(c)
  },
  actions(c,add){
    const f=c.f
    if(c.at==='riverYard')return yard(c,add)
    if(c.at==='riverDeck'||c.at==='riverSkin'){
      if(c.at==='riverDeck'&&f.history.length<6)sing(c,add)
      else if(c.at==='riverSkin'&&f.run)sailing(c,add)
      add('out','Return to the Pitch House',{hours:0,group:'Travel',hint:'Keep this moment intact.'},()=>{c.move('riverYard');c.log('You take your hands off the crank.')})
    }
    if(f.town&&c.at==='riverTown')return sailingTown(c,add)
    if(f.town)rejoin(c,add)
  },
  journal(c){
    const f=c.f,g=f.history.length
    if(f.boat)return 'The Pitch House at Stillwater · '+f.boat+'. '+(f.town?oceanLog(c):g<6?'Year '+(28*g)+' · '+books[g].title+'. Pair the six voices and choose a living caller.':f.run?'Swim home. '+(f.run.g+1)+' passages left.':'Wake the old woman.')
  },tests,needs:['after']
}

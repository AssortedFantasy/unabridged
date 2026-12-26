// Off frost. planet:chorus (all have spoken), grave, round, record, council.
// planetThought/planetSkin, planetPost, planetShard, planetFossil.
// World integration uses held imports from orbit, void and moth.
import {world,advance,plans,ringScene,standing,peoples,sites} from './planet/world.mjs'
import {embers,forecast,walkFire,steering,flames,fireScene} from './planet/embers.mjs'
import {post,roadScene,roads} from './planet/loam.mjs'
import {nets,netScene,fishing} from './planet/nets.mjs'
import {ice,iceScene,dig} from './planet/ice.mjs'
import {tests} from './planet/routes.mjs'

const rooms=['planetHearth','planetRoad','planetWeb','planetAlbum']
const sitesOfMind=[
  ['The grease fires','Bright fists of flame cling to the stone like limpets. Your body here is made of slow black smoke.'],
  ['The six-country post','Heat flows from a little brick stove on wheels. The postmaster hands you a pair of trousers with four legs.'],
  ['The inside of the sea','A long wet pull travels up your spine. Somewhere opposite a pair of gills opens. You can feel it.'],
  ['Album in blue','Two ancient sheets of ice turn the rock between them slowly to powder. Your borrowed eyes take a season to open.']
]
const views=[c=>fireScene(c.f),roadScene,c=>netScene(c.f),c=>iceScene(c.f)]
const stories=[flames,roads,fishing,dig]
const at='planetMantle'
const guide='Climb the old lamp tower and wake up as a small planet. Find out who lives on your skin.'
function awake(c){
  c.move(at)
  c.log('Your thumb slips under the wick. A moment of white pain. When you try to snatch your hand away a thousand miles of coast draw back from the sea.')
}
function manual(c){
  c.log('“Take a long breath. Let it out. That’s an age on your skin. One hour for me.”\n\n“Sun straight overhead makes 3°, one less each step either way. An age of good country grows life by one, two with a neighbour of the same kind at strength 2 or more. Bad country takes one away. When it gets to three, go down and introduce yourself.”\n\n“You can change the sky and the rock in the same breath. Hot seas lose one water to the first cool place east with room. You’ll see it all before it happens. If you go home I’ll put the lid back on.”')
}
export default {
  id:'planet',title:'The World That Wore You',
  guide:{at:'frost',text:guide},
  places:{
    planetTower:{name:'Lamp tower of the Pale Reach',links:['frost'],desc:'The keeper of the green beam stands on a stool cutting the wick with a pair of silver scissors. On the floor beside her is a perfectly ordinary suit of clothes with nobody in it.'},
    planetMantle:{name:'Under the mantle',desc:'You are round and warm. The weight of the mountains is curiously comforting.'},
    ...Object.fromEntries(rooms.map((id,i)=>[id,{name:sitesOfMind[i][0],desc:sitesOfMind[i][1]}]))
  },
  items:{
    planetThought:{name:'Private thought',desc:'A second opinion, very quietly, just behind the ear.',slot:'charm',traits:{sight:2,heart:1}},
    planetSkin:{name:'Shell cast of a traveller',desc:'Pearly white armour, soft where the knees bend.',slot:'body',traits:{rain:3,guard:2},tags:'shell waterproof'},
    planetPost:{name:'A dozen runners',desc:'A postal mount that unpacks itself to go to bed.',slot:'mount',traits:{speed:3,haul:2}},
    planetShard:{name:'Piece of Long Ice',desc:'Holds a strip of the world safe against decline for one age at a time.',slot:'offhand',traits:{focus:2},tags:'crystal'},
    planetFossil:{name:'Painted fossil',desc:'A cross section of a quiet afternoon, perfectly preserved.',tags:'stone art pigment',value:9}
  },
  init:()=>({...world(),...embers(),...nets(),...post(),...ice()}),
  scene(c){
    const f=c.f
    if(c.at==='planetTower')return f.name?'Your world is still here. Under the lid of the lamp you can just make out the coasts of '+f.name+'.':'“That’s Tebb’s best suit,” says the keeper. “He took the place of the little red sun in there. Been in twelve years. I can show you how. There’s a vacant world going round him.”'
    if(c.at===at)return [ringScene(f),forecast(f),f.friends.length?'Friends · '+f.friends.map(k=>peoples[k]).join(', ')+'.':''].filter(Boolean).join('\n\n')
    const k=rooms.indexOf(c.at)
    if(k>=0)return views[k](c)
  },
  actions(c,add){
    const f=c.f
    if(c.at==='planetTower'){
      if(!f.name)add('wake','Put a hand in the lamp',{input:{label:'Name your planet',initial:'Tamarind',limit:32},hint:'Only you can advance an age. Take off the world to return here.'},answer=>{
        f.name=answer||'Tamarind';awake(c)
      })
      else add('againWorld','Put on '+f.name,{},()=>awake(c))
      add('lesson','Ask the keeper how to be a world',{hours:0},()=>manual(c))
      return
    }
    if(c.at===at){
      if(!f.menu)add('age','Let one age pass',{group:'Next age',hint:'Apply the forecast. Each age lasts one hour at home.'},()=>{
        advance(c);walkFire(c)
      })
      plans(c,add)
      if(!f.menu){
        for(const k of f.heard){
          const i=standing(f,k)
          add('visit'+k,'Visit the '+peoples[k],{group:'On your skin',hours:0,hint:(i<0?'By memory':sites[i])+' · '+['Guide a funeral procession.','Carry letters around the world.','Catch a wandering thought.','Read the earth beneath a city.'][k]},()=>{
            c.move(rooms[k])
            c.log(i<0?'You go down through the hole they left behind into the last day you knew them.':'In '+sites[i]+' they have made you a body to walk around in.')
          })
        }
        steering(c,add)
        add('help','Recall the keeper’s lesson',{group:'Lamp',hours:0},()=>manual(c))
      }
      add('off','Take off the world',{group:'Lamp',hours:0,hint:'Return to the lamp tower. Time here stands still.'},()=>{
        f.menu='';c.move('planetTower');c.log('The world slips off your back. How little you weigh.')
      })
      return
    }
    const k=rooms.indexOf(c.at)
    if(k<0)return
    stories[k](c,add,i=>{
      if(f.friends.includes(i))return
      f.friends.push(i);c.xp('heart',2)
      if(f.friends.length===2){
        c.mark('council','Brought two peoples to the table')
        c.log('Two small chairs appear at the keeper’s table. A third, quite large, is on fire.')
      }
    })
    add('rise','Return to the mantle',{hours:0,group:'Leave',hint:'Keep your place here. Advance time or change the world.'},()=>{
      c.move(at);c.log('Your body goes limp. The world wakes up.')
    })
  },
  journal(c){
    const f=c.f
    if(!f.name)return
    return f.name+' · age '+f.age+'. '+(forecast(f)||(!f.heard.length?'Let three ages pass in the lamp tower at the Pale Reach.':f.friends.length+' of four peoples befriended. Return through the lamp tower at the Pale Reach.'))
  },
  tests
}

// The model in the Lorn tobacconist's window. masters:played, champion,
// treble, glass, watch, polly, folio, sunday. mastersStrip opens a guest
// connection to the Wheel. No clock ticks or passive costs.
import {boards} from './masters/ring.mjs'
import {people} from './masters/people.mjs'
import {matchScene,matchChoices,rules} from './masters/match.mjs'
import {smokeActions,smokeScene,stairActions,stairScene,finish,cupText,fairScene} from './masters/smoke.mjs'
import {benchActions,benchScene,copyBoard} from './masters/bench.mjs'
import {tankActions,tankScene} from './masters/tank.mjs'
import {tests} from './masters/replays.mjs'

export default {
  id:'masters',title:'Sunday Glass',
  guide:{at:'free',text:'Learn lamp bowls in the Lorn tobacconist’s window. Cut your own marbles and play for three rival clubs.'},
  places:{
    mastersSmoke:{name:'Smoke Parlour',links:['free'],desc:'A chain of golden pipes over a narrow door. In the window Lorn burns all its lamps at once. A woman in a lace apron tips a spoonful of tobacco into the chimney.'},
    mastersClub:{name:'Club Stairs',links:['mastersSmoke'],desc:'A silver cup sits under the gaslight. There’s a cat asleep in it.'},
    mastersBench:{name:'Grinding Room',links:['mastersSmoke'],desc:'You can tell how long they’ve been at it by the depth of the hollows in the floor.'},
    mastersTable:{name:'Lamp bowls',links:[],desc:'The rail is worn to the shape of a thumb.'},
    mastersTank:{name:'Under Sunday’s window',links:[],desc:'Half a mile of street beneath two feet of seawater. Small silver bubbles collect in the eaves.'}
  },
  items:{
    mastersPulley:{name:'Glass pulley',tags:'glass tool',slot:'tool',traits:{haul:2,focus:2},desc:'A quarter turn of the rail at a touch. Take it under the Wheel.'},
    mastersSpoon:{name:'Soup medal',slot:'charm',tags:'metal award',traits:{heart:2,warmth:2},desc:'Two teaspoons flattened and soldered together by kitchen hands.'},
    mastersBoat:{name:'Bell’s good glove',slot:'hand',tags:'leather award',traits:{sail:2,guard:1},desc:'Shiny with use on the inside of the palm.'},
    mastersMoth:{name:'Choir hood',slot:'head',tags:'cloth award',traits:{sight:2,guile:1},desc:'Hundreds of little moths have left lights in the cloth.'},
    mastersWheel:{name:'Fluting files',slot:'tool',tags:'metal tool',traits:{craft:1,focus:2},desc:'The thinnest of them rings like a wine glass.'},
    mastersLamp:{name:'Polly’s lamp',slot:'offhand',tags:'glass tool light',traits:{sight:2,spirit:1},desc:'A little spitting flame behind the lens. Eat your breakfast while it’s still warm.'},
    mastersHour:{name:'Clean plate',slot:'charm',tags:'glass award',traits:{lore:2,focus:2},desc:'Look straight through it and you can see the far end of the week.'},
    mastersBed:{name:'Pocket bed',slot:'back',tags:'furnishing brass',traits:{vigor:4,warmth:2},desc:'When you sleep it grows.'},
    mastersStrip:{name:'Pinhead strip',tags:'cloth uniform',desc:'A team shirt sewn with one turn of a single thread. Ask about it at the Wheel in the Sorrel Sea.'}
  },
  init:()=>({
    games:0,match:null,reading:false,last:null,results:people.map(()=>[0,0]),club:-1,cup:null,titles:[0,0,0],abort:false,
    procession:[],offset:0,fair:false,
    rack:['clay','clay','clay'],stock:['clay','wick'],work:'main',board:copyBoard(boards[0]),kit:false,blanks:0,
    cellar:false,puzzle:null,solved:[],clean:[],tried:{},street:[],streetOpen:false,pick:-1
  }),
  scene(c){
    const f=c.f,m=f.match
    if(c.at==='mastersTable'&&m)return f.reading?rules(m,people[m.enemy]):matchScene(m,people[m.enemy])
    if(c.at==='mastersSmoke')return f.fair?fairScene(c):smokeScene(f)
    if(c.at==='mastersClub')return stairScene(f)
    if(c.at==='mastersBench')return benchScene(f)
    if(c.at==='mastersTank')return tankScene(c)
  },
  actions(c,add){
    const f=c.f,m=f.match
    if(c.at==='steppe'&&f.ticket)add('chain','Follow the chain to Lorn',{hours:0,hint:'Return under Sunday’s window.'},()=>{c.move('mastersTank');c.log('A pair of scissors flashes in the water.')})
    if(!c.at.startsWith('masters'))return
    if(c.at==='mastersTable'){
      add('leave','Step away from the table',{hours:0,group:'Table',hint:'Keep your place. Return from the Smoke Parlour or stairs.'},()=>{
        c.move(m?.home||'mastersSmoke');c.log('Illi sets half a walnut shell over each ball.')
      })
      if(m)matchChoices(c,add,m,people[m.enemy],finish)
      return
    }
    if(m)add('resume','Resume against '+people[m.enemy].name,{hours:0},()=>{c.move('mastersTable');c.log('No one’s moved a thing.')})
    if(c.at==='mastersSmoke')smokeActions(c,add)
    if(c.at==='mastersClub')stairActions(c,add)
    if(c.at==='mastersBench')benchActions(c,add)
    if(c.at==='mastersTank')tankActions(c,add)
  },
  journal(c){
    const f=c.f,m=f.match
    if(m)return 'Resume lamp bowls against '+people[m.enemy].name+' in the Smoke Parlour at Lorn. Shot '+(m.turn+1)+' of six.'
    if(f.cup)return 'Club Stairs, Lorn. '+cupText(f)
    if(f.games&&!f.cellar)return 'Lorn · Look behind the model in the Smoke Parlour with Illi.'
    if(f.cellar&&!f.day)return 'Under Sunday’s window, Lorn · '+f.solved.length+'/7 hours recovered. '+(f.street.length<3?'Recover three to arrange the street.':'Arrange houses to grant the neighbours’ wishes.')
  },
  tests
}

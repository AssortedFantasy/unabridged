// Exports clockworks:ladder (maker rescued), :master (dyers paid).
// clockworksBee and clockworksPin are reusable. Pollen travels as tagged cakes.
import {flight,gardens} from './clockworks/flight.mjs'
import {board,edit,garden,sketch} from './clockworks/board.mjs'
import {tests} from './clockworks/tests.mjs'
import {trays,ledger,pigments,production,runShift} from './clockworks/press.mjs'
import {roundTick,roundView,roundActions,fruitItems,printStrip,vine} from './clockworks/round.mjs'
const title='Black-Eyed Suse'
export default {
  id:'clockworks',title,needs:['logic'],guide:{at:'orchard',text:'At the Watchmaker’s Apiary, steer wind-up bees through the pear beds for a girl whose mother has gone quite still.'},
  places:{[vine]:{name:'The Six Trees',links:['clockworksYard'],desc:'A hand of carved pear wood swings on an iron ring that runs through the tops of six fruit trees.'},clockworksYard:{name:'The Watchmaker’s Apiary',links:['orchard'],desc:'A ringing pear orchard. In each white flower a little brass bee grinds her teeth.'}},
  items:{...pigments,...fruitItems,
    clockworksRat:{name:'Ransom’s signet',slot:'charm',tags:'metal silver',traits:{speech:2,guile:1},desc:'Two small footprints. You know more about tenancies than many a landlord.'},
    clockworksNest:{name:'Silver mouse nest',tags:'silver metal luxury',value:9,desc:'A tiny cradle spun from the mechanism of a fallen tree.'},
    clockworksBee:{name:'Suse’s orchard bee',slot:'charm',traits:{sight:2,wild:1},tags:'metal brass tool',value:13,desc:'A live piece of clockwork. Winds herself on the edge of your pocket.'},
    clockworksPin:{name:'Six-colour bodkin',slot:'tool',traits:{craft:2,focus:2},tags:'metal tool',value:16,desc:'Gift of the six dyers. Even an unsteady hand can pick a single thread from a seam with it.'}},
  init:()=>({begun:false,id:0,cleared:[],mode:'play',maps:{},gates:[3],bees:1,roots:6,dye:trays(),shift:null,order:-1,sheets:[null,null,null],paid:[],undo:''}),
  scene(c){
    if(c.at===vine)return roundView(c)
    if(c.at!=='clockworksYard')return
    const f=c.f
    if(!f.begun)return 'A girl with a split lip and two very black eyes has a bee in her fist. It ticks loud enough to frighten the blackbirds.'
    if(f.mode==='menu')return 'Suse’s working book · '+f.cleared.length+' of seven beds in order. '+(f.cleared.includes(6)?'Her mother is sitting very still. From time to time she tests a joint.':'')+'\n'+ledger(f)
    return board(f)+(f.cleared.length?'\n\n'+ledger(f):'')
  },
  actions(c,add){
    if(c.at===vine)return roundActions(c,add)
    if(c.at!=='clockworksYard')return
    const f=c.f
    if(!f.begun){
      add('start','Wind the bee',{hours:0},()=>{f.begun=true;c.log(gardens[0].start)})
      return
    }
    if(f.mode==='menu'){
      for(let i=0;i<=7;i++){
        const g=gardens[i]
        if(i===7?!f.cleared.length:i===6?!f.cleared.includes(5):i===5?!f.cleared.includes(4):i===4?f.cleared.length<3:i&&!f.cleared.length)continue
        add('open'+i,(f.cleared.includes(i)?'✓ ':'')+(g?.name||'Plant your own beds'),{hours:0},()=>{
          f.mode='play';f.undo='';f.id=i
          c.log(g?.start||'Six rooted pots, a square of empty ground and a bee coming in on row 3. Set your own flowers and vanes. The dyers have work if you want it.')
        })
      }
      if(f.cleared.length&&f.bees<3){
        const dial=c.state.bag.lgDial
        add('spring','Fit another bee to the glasshouse',{hours:dial?0:1,cost:dial||c.rank('craft')>=3?{}:{ore:1},hint:'A pocket dial from the Short Line or Craft 3 saves the ore. Keep the dial.'},()=>{
          f.bees++;c.log('A bent pin makes a surprisingly good tongue. Move the launch gates in your beds to let her fly.')
        })
      }
      return
    }
    const g=garden(f),r=flight(g,sketch(f))
    if(f.mode==='play'){
      if(f.id!==7&&!f.cleared.includes(f.id))add('launch','Fly the bed',{disabled:r.pass?'':'Check the forecast or ask Suse.',hint:'Earn 4 coin. You can still work these beds for dye.'},()=>{
        f.cleared.push(f.id);c.give('coin',4);c.xp('craft',2)
        if(f.id===6){c.mark('ladder','Brought Suse’s mother down the ladder');c.give('clockworksBee')}
        if(f.id===0){c.mark('pear','Set the orchard in motion');f.bees=2}
        c.log(g.end)
      })
      if(f.cleared.length)add('menu','Change beds',{hours:0,hint:'Keep the current drawing. Three different beds open the pantry.'},()=>{f.mode='menu';c.log('Suse turns the page for you.')})
    }
    edit(c,add)
    printStrip(c,add)
    if(f.cleared.length)production(c,add)
  },
  tick(c,from,to){runShift(c,from,to);roundTick(c,from,to)},
  journal(c){
    const f=c.f
    if(!f.begun)return f.round?'The Six Trees in the Yearwood · '+f.round.b.day+' watches. Wind a bee in the apiary to make new strips.':undefined
    return 'The Watchmaker’s Apiary in the Yearwood · '+f.cleared.length+'/7 beds · '+f.paid.length+'/6 prints. '+(f.shift?f.shift.left+'h until dyes dry. ': '')+
      (f.cleared.includes(6)?'Mother and daughter reunited.':f.cleared.length>=3?'Follow the cockatrice through the pantry.':'Wind the bee in three beds to find what happened to Suse’s mother.')
  },tests
}




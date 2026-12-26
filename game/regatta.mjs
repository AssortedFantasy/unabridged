// Lorn's keelball club. regatta:strip (first senior win, regattaStrip),
// :cup (league, regattaCup), :eye (Long Eye). f.match freezes between
// visits. No outside dependencies. angCompass and sail:inquest free Olive.
import {clubScene,dressingRoom,fixtures} from './regatta/club.mjs'
import {liveScene,live,rules,startGame} from './regatta/live.mjs'
import tests from './regatta/tests.mjs'
export default {
  id:'regatta',title:'Keelball at Nine Nails',
  guide:{at:'free',text:'At Nine Nails, put three bathers in three boats and beat the city at keelball.'},
  places:{regattaSlip:{name:'Nine Nails',links:['free'],desc:'At the feet of the nine iron bridge piers, an old bathing club has painted fifteen squares on the water. Wet heads in the windows. Old Hen in her little gull boat holds up a ball made of tightly rolled socks.'}},
  items:{
    regattaStrip:{name:'Nine Nails rowing strip',desc:'A web harness for an athlete or a sailor. Tighten the brass buckles.',slot:'back',traits:{sail:2,focus:1},tags:'cloth belt',value:12},
    regattaCup:{name:'Nine Nails cup',desc:'Six silver skiffs in a ring. The dent fits an incisor.',tags:'silver metal trophy',value:30}
  },
  init:()=>({club:'Bath House',line:['pike','crab','gull'],hired:['pike','crab','gull'],won:[],games:0,wins:0,draws:0,seat:-1,room:false,match:null,last:null}),
  scene(c){
    if(c.at!=='regattaSlip')return
    return c.f.match?liveScene(c.f):clubScene(c.f)
  },
  actions(c,add){
    if(c.at!=='regattaSlip')return
    const f=c.f
    if(f.match)return live(c,add)
    if(f.room)return dressingRoom(c,add)
    fixtures(c,add,i=>startGame(c,i))
    add('room','Changing room',{hours:0,hint:'Recruit, swap shirts or rename your side.'},()=>{
      f.room=true;c.log('Olive has ironed the numbers flat. She used the cream iron, the one they usually reserve for visitors’ collars.')
    })
    add('rules','How to play keelball',{hours:0},()=>c.log(rules))
  },
  journal(c){
    const f=c.f
    if(f.match)return 'A match waits at Nine Nails in Lorn. Ball with '+'123WXY'[f.match.p.ball]+', score '+f.match.p.score.join('–')+'.'
    if(f.games)return 'Nine Nails, Lorn. '+clubScene({...f,room:false}).split('\n')[1]
  },
  tests
}

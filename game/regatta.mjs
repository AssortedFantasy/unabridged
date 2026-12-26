// Lorn's keelball club. regatta:strip (first senior win, regattaStrip),
// :cup (league, regattaCup), :eye (Long Eye). f.match freezes between
// visits. No outside dependencies. angCompass and sail:inquest free Olive.
// :echo or :play gives a regattaReel for the Magpie. :both gives a puppet.
// :carrier (all delivery rounds) supplies regattaBag for the packet sling.
// :board, :boiler, :school and :stand persist between players’ division
// seasons. :stand opens custom rematches. See regatta/bank.mjs.
import {clubScene,dressingRoom,fixtures,sides} from './regatta/club.mjs'
import {bank,bankText} from './regatta/bank.mjs'
import {waters} from './regatta/pitch.mjs'
import {liveScene,live,rules,startGame} from './regatta/live.mjs'
import tests from './regatta/tests.mjs'
import {fly,roomText} from './regatta/fly.mjs'
import {mouse,mouseScene} from './regatta/mouse.mjs'
export default {
  id:'regatta',title:'Keelball at Nine Nails',needs:['sail'],
  guide:{at:'free',text:'At Nine Nails, put three bathers in three boats and beat the city at keelball.'},
  places:{regattaSlip:{name:'Nine Nails',links:['free'],desc:'At the feet of the nine iron bridge piers, an old bathing club has painted fifteen squares on the water. Wet heads in the windows. Old Hen in her little gull boat holds up a ball made of tightly rolled socks.'}},
  items:{
    regattaWhistle:{name:'Water board whistle',desc:'Twenty-six teeth marks on the mouthpiece. Every captain wants the last word.',slot:'charm',traits:{heart:2,focus:1,speech:1},tags:'whistle silver metal',value:22},
    regattaBag:{name:'Keelball postbag',desc:'Free passage on licensed packet slings aboard the Magpie, including cargo.',slot:'back',traits:{haul:2,speed:1},tags:'leather bag',value:22},
    regattaReel:{name:'Two-house drive',desc:'A paper drum with a reversible feed. Fits the clockwork packets on the Pear Sea.',tags:'tool brass paper',value:12},
    regattaPuppet:{name:'Hen in a green cap',desc:'A little athlete who can face two audiences at once.',slot:'charm',traits:{guile:1,speech:2},tags:'toy wood art',value:22},
    regattaStrip:{name:'Nine Nails rowing strip',desc:'A web harness for an athlete or a sailor. Tighten the brass buckles.',slot:'back',traits:{sail:2,focus:1},tags:'cloth belt',value:12},
    regattaCup:{name:'Nine Nails cup',desc:'Six silver skiffs in a ring. The dent fits an incisor.',tags:'silver metal trophy',value:30}
  },
  init:()=>({club:'Bath House',line:['pike','crab','gull'],hired:['pike','crab','gull'],won:[],games:0,wins:0,draws:0,seat:-1,room:false,match:null,last:null,fly:false,job:null,echo:null,reels:0,endings:[],mouse:false,run:null,mails:[],vane:false,bank:false,bankYears:0,season:null,houseSide:0}),
  scene(c){
    if(c.at!=='regattaSlip')return
    if(c.f.fly)return roomText(c.f)
    if(c.f.mouse)return mouseScene(c.f)
    if(c.f.bank)return bankText(c.f)
    if(c.f.houseSide)return 'Invite '+sides[c.f.houseSide].name+' to a rematch on any water. The children have little flags for the corners.'
    return c.f.match?liveScene(c.f):clubScene(c.f)
  },
  actions(c,add){
    if(c.at!=='regattaSlip')return
    const f=c.f
    if(f.match)return live(c,add)
    if(f.fly)return fly(c,add)
    if(f.mouse)return mouse(c,add)
    if(f.bank)return bank(c,add)
    if(f.houseSide){
      for(const [k,w] of Object.entries(waters))add('invite'+k,w.name,{group:'Choose the water',hint:w.text},()=>{
        startGame(c,f.houseSide,k);f.houseSide=0
      })
      add('endInvite','Leave the stand',{hours:0},()=>{f.houseSide=0;c.log('The children put the flags away.')})
      return
    }
    if(f.room)return dressingRoom(c,add)
    if(f.last)add('bench',f.season?'Return to the bench':'Run the players’ division',{hours:0,hint:'Coach four matches. Set the gate and let your captains call the strokes.'},()=>{
      f.bank=true;c.log('Din slaps the seat beside her. “Can you count?”')
    })
    if(c.done('regatta:boiler'))add('bath','Take a hot bath',{hint:'Restore full health.'},()=>{
      c.heal(c.maxHp);c.log('The old tap sings the same three notes it sang when Jorry was a boy.')
    })
    if(c.done('regatta:stand'))for(const i of f.won)if(i)add('guest'+i,'Invite '+sides[i].name,{group:'Little stand',hours:0,hint:'Play a rematch on any pitch.'},()=>{
      f.houseSide=i;c.log('The children go to fetch the little flags.')
    })
    if(f.last)add('fly','Climb to the fly room',{hours:0,hint:'Face your own side or restore the old Penny Draw.'},()=>{
      f.fly=true
      c.log('Siro pulls the ladder down. “First one up, mind the cat.”')
    })
    if(c.state.bag.sailPilot||c.done('regatta:echo')||f.mails.length)add('mouse','Couple three boats to one tiller',{hours:0,hint:'Play the packet deliveries. Steer the whole team at once.'},()=>{
      f.mouse=true
      if(c.state.bag.sailVane)f.vane=true
      c.log(c.state.bag.sailPilot?'At the first sound of the bath children, Mrs Hay appears at the end of your sleeve, wearing goggles.':'Siro takes a spare paper drive and a woollen mouse out of his hat. “I’m going to need some wire.”')
    })
    fixtures(c,add,i=>startGame(c,i))
    add('room','Changing room',{hours:0,hint:'Recruit, swap shirts or rename your side.'},()=>{
      f.room=true;c.log('Olive has ironed the numbers flat. She used the cream iron, the one they usually reserve for visitors’ collars.')
    })
    add('rules','How to play keelball',{hours:0},()=>c.log(rules))
  },
  journal(c){
    const f=c.f
    if(f.run)return 'Finish the packet round at Nine Nails in Lorn. Delivered '+f.run.step+' letters.'
    if(f.job)return 'A half-cut roll waits in the fly room at Nine Nails in Lorn.'
    if(f.echo)return 'A model of your last winning team waits at Nine Nails in Lorn.'
    if(f.match)return 'A match waits at Nine Nails in Lorn. Ball with '+'123WXY'[f.match.p.ball]+', score '+f.match.p.score.join('–')+'.'
    if(f.season)return 'Players’ division at Nine Nails in Lorn. Game '+(1+f.season.round)+' of four, '+f.season.points+' points. Return to the bench.'
    if(f.games)return 'Nine Nails, Lorn. '+clubScene({...f,room:false}).split('\n')[1]
  },
  tests
}

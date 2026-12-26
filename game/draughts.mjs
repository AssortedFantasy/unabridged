// Twelve Towers → draughtsCourt. draughts:champion (two-leg title),
// solver (3 letters), setter (column), double (met a wax stand-in),
// seven (contracts), sweep, school/freedom or hire (can buy out).
// draughtsCast and draughtsThumb are used at the Silver Thimble.
import {court,stairs,bench,table} from './draughts/players.mjs'
import {clubScene,clubActions,clubFinish} from './draughts/club.mjs'
import {tableActions,matchScene} from './draughts/play.mjs'
import {studyActions,studyScene,press} from './draughts/bench.mjs'
import {backActions,backScene,mirrorFinish} from './draughts/double.mjs'
import {tests} from './draughts/replays.mjs'
import {father} from './draughts/pearly.mjs'

export default {
  id:'draughts',title:'Three in a Bed',needs:['cards'], // night post replay only
  guide:{at:'spire',text:'Learn Bolster on a doorstep in Crow Court. Follow the best players upstairs to see what keeps them awake.'},
  places:{
    [court]:{name:'Crow Court',links:['spire'],desc:'A row of beds to let at a penny a night. In the daytime the mattresses are laid out to dry on the steps and the great players come down to sit on them.'},
    [stairs]:{name:'Gideon’s back stairs',links:[],desc:'Two ranks of little gambling rooms face each other across a passage barely wide enough for one person.'},
    [table]:{name:'Bolster',links:[],desc:'Push a ring into a row. Your opponent pushes a button into a column.'},
    [bench]:{name:'The study bench',links:[],desc:'A bottle of milk with a pencil in it. Old newsprint, older tea.'}
  },
  items:{
    draughtsLatch:{name:'Lent house latchkey',desc:'The washhouse door is always open to you. Sleep in Crow Court for a short, healing rest.',slot:'charm',traits:{heart:1,warmth:2},tags:'brass metal',value:12},
    draughtsPin:{name:'The gold mattress',desc:'Champion of Bolster, Crow Court.',tags:'gold jewel',slot:'charm',traits:{guile:1,focus:2},value:35},
    draughtsLens:{name:'Counting glass',desc:'The prize for answering the back post.',tags:'brass glass tool',slot:'tool',traits:{lore:1,sight:2},value:17},
    draughtsCast:{name:'Wax impression',desc:'The cast of your playing hand. Still warm.',tags:'wax'},
    draughtsWrit:{name:'Seven releases',desc:'An indenture with seven identical signatures.',tags:'paper'},
    draughtsGlove:{name:'Glove of six champions',desc:'A red finger for each game you won, a thumb for each you could have lost.',slot:'hand',tags:'leather garment red',traits:{focus:3,guile:2},value:48},
    draughtsThumb:{name:'Thimble of independence',desc:'A needle hole in the very tip. Your other hand is free.',slot:'offhand',tags:'brass tool',traits:{craft:1,focus:2},value:18}
  },
  init:()=>({games:0,first:false,records:{},title:null,game:null,last:null,kept:null,leak:'',study:null,solved:[],copy:null,print:null,twin:null,pair:null,bills:[],heard:false,deed:'',shift:0,house:null,trained:false,best:0,playHouse:false}),
  scene(c){
    if(c.at===court)return clubScene(c)
    if(c.at===table&&c.f.game)return matchScene(c)
    if(c.at===stairs)return backScene(c)
    if(c.at===bench)return studyScene(c)
  },
  actions(c,add){
    if(c.at==='vine')return father(c,add)
    if(c.at===court)return clubActions(c,add)
    if(c.at===table&&c.f.game)return tableActions(c,add,(c,g,s,r)=>g.key==='twin'?mirrorFinish(c,s,r):clubFinish(c,g,s,r))
    if(c.at===stairs)return backActions(c,add)
    if(c.at===bench)return studyActions(c,add)
    if(c.at==='pressRoom'&&c.state.bag.pressCard)press(c,add,true)
  },
  journal(c){
    const f=c.f
    if(f.game||f.pair)return 'Finish your game in Crow Court at Twelve Towers.'+(f.pair?' Linked games are on the back stairs.':'')
    if(f.letter==='carry')return 'Find Pearly’s father in the Red Cantons. Solve Four to shut at the study bench in Crow Court or print a problem.'
    if(f.copy)return 'Print your Bolster problem at the study bench in Crow Court or as publisher of the Little Gull.'
    if(f.print?.when)return 'Letters for “'+f.print.title+'” at the study bench in Crow Court in '+Math.max(0,f.print.when-c.hour)+'h.'
    if(f.games&&!f.deed)return 'Crow Court, Twelve Towers. '+(!f.twin?'Find your double on Gideon’s back stairs.':f.bills.includes('lock')?'Settle the last contract upstairs.':'Play linked games on the back stairs for the contracts of six women.')
  },
  tests
}

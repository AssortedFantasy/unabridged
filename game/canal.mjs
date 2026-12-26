// Spire → canalBasin. The towpath finds the moored boat, even on another bank.
// canal:trade, ring, round, wheel, organ, cross; open or stair. canalCoat,
// canalHeron stay in the bag, consumable canalSoap/canalWire/canalSpikes.
import {towns,wharves,goods} from './canal/works.mjs'
import {menu,status,signs,helm,organ,organScene,handbook} from './canal/helm.mjs'
import {yard,worksScene} from './canal/yard.mjs'
import {diveNote,deepScene,deep,echo,mute} from './canal/deep.mjs'
import {heading,supper,supperScene} from './canal/supper.mjs'
import {projector,projectorScene} from './canal/projector.mjs'
import {tests} from './canal/tests.mjs'
const none=()=>[false,false,false,false]
export default {
  id:'canal',needs:['fen','fleet'],title:'The Sixpenny Rise',
  guide:{at:'spire',text:'Take a narrowboat round a ring of working mills. Teach the locks your trade and listen for a voice below the keel.'},
  places:{
    canalBasin:{name:'The Sixpenny Rise',links:['spire'],desc:c=>towns[c.f.port]+'. '+wharves[c.f.port]}
  },
  items:{
    canalGloves:{name:'Dinner gloves',desc:'White cotton reinforced at the wrist to work lock gates between courses.',slot:'hand',tags:'cloth cotton glove',traits:{heart:1,haul:2},value:12},
    canalCoat:{name:'Four-button coat',desc:'A present from the buyers of the Rise.',slot:'body',tags:'coat cloth waterproof',traits:{haul:2,rain:2,warmth:1},value:20},
    canalHeron:{name:'Brass sounding heron',desc:'A little pilot who travels underwater. He keeps one foot raised, ready to go.',slot:'offhand',tags:'brass metal bird tool',traits:{sail:2,focus:1,sight:1},value:26},
    canalSpikes:{name:'Lock spikes',desc:'Cut square at the stones of Rook.',tags:'iron metal nail',value:5},
    canalWire:{name:'Drawn wicket wire',desc:'Fine iron wire on a wooden bobbin.',tags:'wire iron metal',value:4},
    canalSoap:{name:'Bleaching soap',desc:'Strong soap made on the upper flight.',tags:'soap lime',value:4}
  },
  init:()=>({name:'Bantam',port:0,head:4,deck:[],purse:5,chambers:[0,1,2,3],
    sold:none(),passed:none(),last:'',repeat:0,wheels:none(),twins:none(),bed:none(),
    page:'helm',record:0,scores:[[],[]],which:0,draft:[],pacts:[],choice:-1,proved:[],party:null,level:0,dive:null,found:[]}),
  scene(c){
    if(c.at!=='canalBasin')return
    const f=c.f
    if(!f.signed)return '“You get the boat, I get the soundings.” Sedge is a long woman in a short bed at the stern of the Bantam. She pushes one bare foot through the hatch. “Every lock has a mill. Buy a load, work it on the way through, sell it on the other side. I’ll put up five slips.”'
    const page=f.page==='paper'?projectorScene(f):f.page==='supper'?supperScene(c):f.page==='rates'?handbook(f)+(f.pacts.length?'\nThese are base prices. See the long table for partner bonuses.':''):f.page==='works'?worksScene(f):f.page==='organ'?organScene(f):f.page==='deep'?deepScene(f):
      f.page==='yard'?'One slip buys one coin. A shift will get you afloat with an empty purse. Bring rush wax or reed tow from Candle Fen, tram silk or a wind flag from the Ninth Daughter Mill for the works.':
      diveNote(f)||signs(c)||(!f.verdict?'Look under the boards to follow the voice.':'')
    return [status(f),f.page==='helm'?heading(f):'',page].filter(Boolean).join('\n\n')
  },
  actions(c,add){
    if(c.at!=='canalBasin')return
    const f=c.f
    if(!f.signed){
      add('sign','Take the tiller',{hours:0,hint:'Free boat and five slips. Leave by the towpath any time.'},()=>{
        f.signed=true;c.log('Sedge signs the hire docket with a thumbnail. “Round the hill and back to Rook. Listen at every gate.”')
      });return
    }
    if(f.page!=='helm'){
      menu(f,add,'helm','Back to the tiller')
      if(f.page==='works')menu(f,add,'yard','Back to accounts')
      if(f.page==='deep')deep(c,add)
      if(f.page==='paper')projector(c,add)
      if(f.page==='supper')supper(c,add)
      if(f.page==='works'||f.page==='yard')yard(c,add)
      if(f.page==='organ')organ(c,add)
      return
    }
    helm(c,add,echo);mute(c,add)
    if(f.passed.every(Boolean)&&!f.verdict)menu(f,add,'deep',f.dive?'Inspect the dive':'Look under the boards')
    if(f.sold.some(Boolean))menu(f,add,'supper',f.party?'Check the visitors':'The long table · '+f.pacts.length+'/3','Match patrons with inventors. Demonstrate enterprises from your boat.')
    if(f.verdict==='open'&&!f.paid)add('clear','Clear the revived debts · 24 slips',{disabled:f.purse<24?'See Accounts.':''},()=>{
      f.purse-=24;f.paid=true;c.mark('clear','Cleared twelve families’ debts')
      c.log('For the last time the clerk asks Pell to spell his name. He writes it slowly on the bill and puts the corner to a candle.')
    })
    if(f.verdict==='stair'&&f.deck.length)add('hawker','Sell '+goods[f.deck[0]]+' on the stair · 5 slips',{hours:2,hint:'The hawkers buy any bow lot.'},()=>{
      f.purse+=5;f.deck.shift();c.log('Five slips come up in a string bag. The boy takes them out and climbs in himself to get down.')
    })
  },
  journal(c){
    const f=c.f
    if(!f.signed)return
    return 'From Twelve Towers · '+status(f)+'. '+(f.dive?diveNote(f):signs(c)||(!f.verdict?'Look under the boards.':f.verdict==='open'&&!f.paid?'The workers’ debts still stand.':''))
  },
  tests
}

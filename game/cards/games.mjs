import {bench,home,table,invite,dig} from './people.mjs'
import {get,initial,showAlbum,albumActions,collection,link} from './album.mjs'
import {tableActions,tableScene,launch} from './match.mjs'
import {contests,contestScene,settle} from './tour.mjs'
import {editionActions,editionScene,studio} from './edition.mjs'
import {localDoor,room,clubScene,clubActions} from './circles.mjs'
import {cellar,welcome,nightActions,nightScene} from './stair.mjs'
import {under,versoActions,versoScene,versoDoor,versoInit,versoNote,field} from './verso.mjs'

export const init=()=>({...initial(),...studio(),...cellar(),verso:versoInit(),joined:false,won:{},games:0,victories:0,game:null,run:null,cups:{},ending:''})
export function scene(c){
  const f=c.f
  if(c.at===under)return versoScene(c)
  if(c.at===table&&f.game)return tableScene(c)
  if(c.at===room)return clubScene(c)
  if(c.at!==home)return
  if(!f.joined)return 'A printer named Ada Felt is looking for players. Every face on her cards belonged to someone on the same missing ferry.'+(c.past?'\n\nFrom the stair · '+welcome(c):'')
  return nightScene(c)||editionScene(c)||clubScene(c)||showAlbum(c)||contestScene(c)||collection(f)+'\n\nPlayed '+f.games+' · won '+f.victories+'. Take one ferry each bell by boarding the stronger crew. Oak sails first, then Ash, then Elm. Later crossings are worth more.'
}
export function actions(c,add){
  const f=c.f
  if(c.at===under)return versoActions(c,add)
  if(c.at===table){
    if(f.game)tableActions(c,add,settle)
    else add('exit','Return to Ada',{hours:0},()=>{c.move(home);c.log('The table has been cleared.')})
    return
  }
  if(f.game){
    if(c.at===home||c.at===f.game.origin)add('resume','Resume Nine Crossings',{hours:0},()=>{f.game.origin=c.at;c.move(table);c.log('Your place was kept.')})
    return
  }
  if(c.at===room){clubActions(c,add,launch);return}
  if(c.at!==home){
    if(f.joined){invite(c,add,id=>launch(c,id));dig(c,add,get);localDoor(c,add);field(c,add)}
    return
  }
  if(!f.joined){
    add('join','Take a free starter deck',{hours:0,hint:'Nine Crossings · a two-player game of ferry passages. Collect 126 cards and meet opponents on the road.'},()=>{
      f.joined=true;c.give('cardsBook');c.mark('joined','A seat at the Thimble')
      c.log('“Twelve to play and eight to trade.” Ada ties them up in an album whose leather still remembers the outline of a shoe. “Any time you see a thimble on a windowsill, ask for a game.”')
    })
    return
  }
  if(nightActions(c,add,launch)||editionActions(c,add)||clubActions(c,add,launch)||albumActions(c,add)||contests(c,add))return
  link(c,add,'studio','Use the small press','Design and distribute cards. Enables open tables at twelve locations on first use.','studio',()=>{
    if(!f.introduced){f.introduced=true;f.pressMode=true}
  },'Collection')
  for(const id of ['lesson','house']){
    const r=bench[id]
    add(id,'Play '+r.title,{hint:r.offer,group:'Nine Crossings'},()=>launch(c,id))
  }
  link(c,add,'events',f.run?'Resume contest':'Drafts and tournaments','Try a different rule, draft a deck or play a circuit.','events')
  link(c,add,'stair','Take the back stair','Stake your own coin. Rivals remember when you fold.','stair',()=>c.log(welcome(c)))
  versoDoor(c,add)
  if(f.album.some(id=>id.endsWith('21')))link(c,add,'sailings','Board the white ferry','One token per crossing from the parlour.','sailings')
  for(const [id,text,hint] of [
    ['deck','Edit deck','Swap cards or file three decks.'],['album','Browse album','Read cards by suit. Print missing cards with proofs.'],
    ['press','Visit the print shop','Earn proofs and open parcels.'],['files','Find the passengers','Locate portraits and plates. Restore the missing woodcuts.']
  ])link(c,add,id,text,hint,id,null,'Collection')
}
export function journal(c){
  const f=c.f
  if(!f.joined)return
  if(f.game)return 'Playing '+f.game.title+' · bell '+(f.game.b.t+1)+'/9. '+(c.at!==table?'Resume at the Thimble or '+c.place(f.game.origin).name+'.':'')
  if(f.run)return 'Your contest is waiting at the Thimble, off Brackenford Green.'
  const verso=versoNote(c)
  if(verso)return verso
  if(c.done('cards:registry')&&!f.ending)return 'Read the restored inquiry at the Thimble and decide what becomes of the white ferry.'
  return collection(f)+'. '+(f.ending?'The fourth ferry · '+f.ending+'.':'Find the passengers at the Thimble off Brackenford Green for leads.')
}

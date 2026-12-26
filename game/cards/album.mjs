import {name,desc,face,shuffle,suit,unique} from './battle.mjs'
import {cards,suits} from './stock.mjs'
import {starter,gifts,bench,portraits,digs,restore} from './people.mjs'

export const stock=Object.keys(cards).filter(id=>cards[id].no<=16)
export const initial=()=>({album:[...starter,...gifts],deck:starter.slice(),boxes:{},page:0,shelf:'M',proofs:0,screen:'hall',swap:null})
export function get(c,id){
  if(!c.f.album.includes(id)){
    c.f.album.push(id)
    c.log('Added '+face(id)+' · '+desc(id))
    if(c.f.album.length===126)c.mark('complete','Collected all 126 cards of Nine Crossings')
  }else{
    c.f.proofs++
    c.log('A spare '+name(id)+' trades for one proof.')
  }
}
export function link(c,add,id,text,hint,screen,fn,group='Nine Crossings'){
  add(id,text,{hours:0,hint,group},()=>{
    c.f.screen=screen
    fn?.()
    c.log(text+'.')
  })
}
export const back=(c,add)=>link(c,add,'back','Back to the parlour','','hall',()=>{c.f.swap=null},'Parlour')
export function collection(f){
  return f.album.length+'/126 cards · '+f.proofs+' proofs · '+portraits.filter(id=>f.won[id]).length+'/12 portraits · '+Object.keys(digs).filter(id=>f.album.includes(id)).length+'/12 plates'
}
function source(c,id){
  if(bench[id])return 'Defeat '+bench[id].title+' at '+c.place(bench[id].at).name
  if(digs[id])return 'Trace '+digs[id][1]+' at '+c.place(digs[id][0]).name
  if(cards[id].no===21)return 'Restore both portraits and plates of this suit'
  return ''
}
function price(id){return cards[id].no<=12?2:4}
const summary=d=>d.map(name).join(' · ')
export function showAlbum(c){
  const f=c.f
  switch(f.screen){
    case 'sailings':return 'White ferry · '+c.count('cardsToken')+' tokens · '+f.proofs+' proofs\n\nEach restored woodcut opens a landing for the white boat. One token buys a one-way crossing. The porter punches extra tokens for 3 proofs.'+(f.ending?' '+cargo[f.ending][2]:'')
    case 'album':return collection(f)+'\n\n'+(f.swap?'Choose a passenger to replace '+name(f.swap)+'.':'Choose a suit to browse. Replace one card at a time. Decks use twelve distinct cards.')
    case 'browse':return suits[f.shelf]+' · leaf '+(f.page+1)+'/3 · '+f.proofs+' proofs\n\n'+(f.swap?'Replacing '+name(f.swap)+'.':'Choose a loose card to add it to your deck. Buying a print adds it to your album.')
    case 'replace':return face(f.add)+' · '+desc(f.add)+'\n\nTake out one card for this passenger.'
    case 'deck':return 'Playing twelve · '+unique(f.deck.map(suit)).length+' suits · printed power '+f.deck.reduce((n,id)=>n+cards[id].p,0)+'\n\nPick a card to replace. Changing the deck leaves filed copies intact.'
    case 'boxes':return 'Current deck · '+summary(f.deck)
    case 'press':return f.proofs+' proofs. A parcel contains three different prints you lack, while supplies last. Earn proofs by finishing games or working at the press.'
    case 'files':return collection(f)+'\n\n'+Object.keys(suits).map(s=>{
      const keys=[17,18,19,20].map(i=>s+i).filter(id=>!f.album.includes(id))
      return suits[s]+' · '+(keys.length?keys.map(id=>(bench[id]?bench[id].title:'Plate')+' at '+c.place((bench[id]?.at||digs[id][0])).name).join(', '):f.album.includes(s+21)?'Restored':'Ready')
    }).join('\n')
    case 'registry':return f.ending?endings[f.ending][1]:'Under the pasted squares in Ada’s wreck inquiry is a fresh manifest. It lists every passenger on the white boat today. Tomorrow most will be officially dead, and the boat will make the crossing again.\n\nAda cuts the stitches. “We can set the record straight. But tell me, which record? Half these people paid their last penny to be left out of it.”'
  }
}
const endings={
  public:['File the living names','A clerk at the Last Court spends the rest of his working life certifying that strangers are alive. Children find parents. Creditors find clients. The white ferry takes on a mailbag for the certificates. On the green a sign goes up offering jobs to ghosts who can prove they once had a trade.','A place on the royal rolls','lore'],
  blank:['Scrape off every name','When the inquiry reopens, every name on the page is the name of a boat. The minister requires all four boats to appear in person. Nobody turns up. The company is fined the cost of a new road, and the first forty-eight receive, by post, the deeds to their old lives.','A road for the unnamed','guile'],
  double:['Bind the copies side by side','Every afternoon two copies of the passenger list reach the Court. One has a neat column for the dead. One has a neat column for the living. The names agree to the last letter. On the first day of winter the king sends a wedding invitation to both versions of a woman he once knew.','The double register','heart']
}
const stops={
  M:['vine','A swarm settles on the chimney. The pilot wakes to the sound of a dozen little queens fighting in his hat.'],
  I:['court','The iron hull reaches the colonnade before the water does. Servants run out to lay a carpet over the mud.'],
  O:['sky','The last ten yards go straight up. Olive catches the line between her teeth.'],
  G:['still','On the landing a familiar stranger mouths the words of your greeting a moment before you do.'],
  C:['sun','A bow wave of sand breaks on the steps. The pilot starts counting grains for the harbourmaster.'],
  Q:['clock','There is a ferry waiting to meet you. It has been here since tomorrow morning.']
}
const cargo={
  public:['coin',3,'The postmaster pays you three coin for delivering the names of the living.'],
  blank:['ink',1,'The clerk pours the unused ink into a horn and slips it into your hand.'],
  double:['bread',2,'Two lunch parcels, each with your name on it.']
}
function swap(c,a,b){
  const f=c.f
  f.deck[f.deck.indexOf(a)]=b
  f.swap=null
  f.screen='deck'
  c.log('Out goes '+name(a)+'. '+name(b)+' takes the seat.')
}
function deckChoices(c,add,fn){
  c.f.deck.forEach((id,i)=>add('slot'+i,face(id),{group:i<6?'First six':'Second six',hours:0,hint:desc(id)},()=>fn(id)))
}
export function albumActions(c,add){
  const f=c.f, open=(id,text,hint='',screen=id,fn)=>link(c,add,id,text,hint,screen,fn,'Album')
  switch(f.screen){
    case 'sailings':
      for(const [s,[at,text]] of Object.entries(stops)){
        if(!f.album.includes(s+21))continue
        add('land'+s,'Sail to '+c.place(at).name,{cost:{cardsToken:1},hint:name(s+21)+(f.ending?' · '+cargo[f.ending][2]:'')},()=>{
          f.screen='hall';c.move(at);c.log(text)
          if(f.ending){
            const [item,n,note]=cargo[f.ending]
            c.give(item,n);c.log(note)
          }
        })
      }
      add('punch','Punch a token',{hours:0,hint:'Costs 3 proofs.',disabled:f.proofs<3?'Need 3 proofs':''},()=>{
        f.proofs-=3;c.give('cardsToken');c.log('The porter punches your place in the world out of a scrap of brass.')
      })
      break
    case 'album':
      for(const s in suits)open('suit'+s,suits[s]+' · '+f.album.filter(id=>suit(id)===s).length+'/21','', 'browse',()=>{f.shelf=s;f.page=0})
      open('deck','Review playing deck','','deck',()=>{f.swap=null})
      break
    case 'browse': {
      for(let i=1;i<=7;i++){
        const id=f.shelf+(i+f.page*7),owned=f.album.includes(id),used=f.deck.includes(id),how=source(c,id)
        const label=(used?'In deck · ':owned?'Add · ':how?'Missing · ':'Print · ')+face(id)
        const disabled=used?'Already seated':owned?'':how||(f.proofs<price(id)?'Need '+price(id)+' proofs':'')
        add('card'+id,label,{hours:0,group:suits[f.shelf],disabled,hint:desc(id)+(!owned&&!how?' · '+price(id)+' proofs':'')},()=>{
          if(!owned){f.proofs-=price(id);get(c,id)}
          else if(f.swap)swap(c,f.swap,id)
          else{f.screen='replace';f.add=id;c.log('You lay '+name(id)+' beside the deck.')}
        })
      }
      for(const n of [0,1,2])if(n!==f.page)open('page'+n,['Cards 1–7','Cards 8–14','Cards 15–21'][n],'','browse',()=>{f.page=n})
      open('album','Change suit')
      break
    }
    case 'replace':
      deckChoices(c,add,id=>swap(c,id,f.add))
      open('browse','Return to this suit')
      break
    case 'deck':
      deckChoices(c,add,id=>{f.screen='album';f.swap=id;c.log('Set aside '+name(id)+'.')})
      open('boxes','Filed decks','Save or load three lists. Recover your starting deck.')
      open('album','Find a card')
      break
    case 'boxes':
      for(let i=1;i<=3;i++){
        const old=f.boxes[i]
        if(old)open('load'+i,'Load box '+i,summary(old),'deck',()=>{f.deck=old.slice()})
        open('save'+i,old?'Overwrite box '+i:'File in box '+i,'','boxes',()=>{f.boxes[i]=f.deck.slice()})
      }
      open('starter','Use starting deck',summary(starter),'deck',()=>{f.deck=starter.slice()})
      break
    case 'press':
      for(const s in suits){
        const left=stock.filter(id=>suit(id)===s&&!f.album.includes(id))
        add('pack'+s,'Open '+suits[s]+' parcel',{hours:0,hint:Math.min(left.length,3)+' new prints for 3 proofs.',disabled:!left.length?'Set complete':f.proofs<3?'Need 3 proofs':''},()=>{
          f.proofs-=3
          for(const id of shuffle(c,left).slice(0,3))get(c,id)
        })
      }
      add('work','Pull a print run',{hours:2,hint:'Earn 1 proof.'},()=>{f.proofs++;c.log('You lay the paper over the rubbed block. Under the pad a thimble comes out tall as a house. One proof for your trouble.')})
      add('ink','Ink the master blocks',{cost:{ink:1},hint:'Earn 4 proofs.'},()=>{f.proofs+=4;c.log('Each pull darker than the last. Four proofs.')})
      break
    case 'files':
      restore(c,add,get)
      if(c.done('cards:registry'))open('registry','Read the restored inquiry')
      break
    case 'registry':
      if(!f.ending)for(const [id,[label,text,title,skill]] of Object.entries(endings)){
        const [item,n]=cargo[id]
        add(id,label,{hint:'Permanent · '+title+'. Each white ferry trip brings '+n+' '+c.item(item).name+'.',hours:2},()=>{
          f.ending=id;c.mark(id,title);c.xp(skill,3);c.give('gem');c.log(text)
        })
      }
      break
    default:return false
  }
  back(c,add)
  return true
}

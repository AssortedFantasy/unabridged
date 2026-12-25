// From market → guildHouse (public); guildReach is a gated expedition.
// guild:signed, first, chair1..3, roof, roll, friend<Name>, key<country>,
// witness<country>, refuge/roads/family. Countries and permanent branch
// choices in guild/countries.mjs. guildTea heals 5. Travellers in f.walk.
// Public deeds and kit open patterns (house), hires (company), local trust
// (countries) and shortcuts (expedition). No dependencies on other modules.
// Timed relief calls use public places in guild/calls.mjs. Cross-game
// marks and awards documented in guild/rebuild.mjs. Kit: guild/kit.mjs.
// Completing the old door can save guild:stone (extra kitchen loaf) or
// guild:shirt (guildBlue) or both. See keepsakes in guild/expedition.mjs.
import {hall,field,gear,named,link,list,sites,rooms} from './guild/common.mjs'
import {sign,doorstep,dossier,roadHint,hiring,roll,camp,modify,after as partner} from './guild/company.mjs'
import {plans,plan,equipment,chairs,council,home,laws} from './guild/house.mjs'
import {lands,offices,decide} from './guild/countries.mjs'
import {boardLine,board,ordersText,orders,write,tick,tracking} from './guild/office.mjs'
import {maps,mapText,reachText,expedition,defeat} from './guild/expedition.mjs'
import {tests} from './guild/tests.mjs'
import {kitItems,rack,teach,lessonText} from './guild/kit.mjs'
import {aidPages,aidText,notice,watchText,away,office} from './guild/aid.mjs'
import {pass} from './guild/watch.mjs'
import {bonuses,duty,career,reply,recordText,voices} from './guild/lives.mjs'
import {parcelItems} from './guild/stores.mjs'
import {medals} from './guild/rebuild.mjs'

function init(){
  return {
    joined:false,page:'main',focus:'',slot:0,ring:Array(8).fill(''),owned:[],rail:[],pattern:[],
    people:{},walk:[],pairs:[],aid:'',chat:false,shifts:0,manuals:{},
    rank:0,law:'none',wins:0,picks:[],jobs:[],archive:[],dice:{},country:{},visit:{},letters:[],keys:[],
    run:null,ruins:[],end:'',truce:[],
    careers:{},leave:{},partner:'',watch:null,draft:[],calls:{},wire:false,band:'',file:'',branch:'',
  }
}
function scene(c){
  if(c.at===field)return reachText(c)
  if(c.at!==hall)return c.f.wire&&c.f.watch?watchText(c):undefined
  const f=c.f
  if(!f.joined)return [doorstep(c),'Avice, the housekeeper, is going through the contents of a red book. “Needed. One honest adventurer. Duties include letters, wages, expeditions and the choice of a new roof. No subscription.”'].filter(Boolean).join('\n\n')
  if(aidPages.includes(f.page))return aidText(c)
  const line=[boardLine(c),notice(c)].filter(Boolean).join('\n')
  switch(f.page){
    case 'main':return chairs[f.rank]+' · '+named(c).length+' members · '+f.wins+' successes · '+f.ruins.length+' witnesses.\n'+(line||'The hall is quiet.')+'\n\n'+
      (!f.wins?'Start with Bell Meadow on the contract board. Muster all three, Noll in front. You can take other work or rest while they’re away.':f.letters.some(k=>!f.country[k])?'There’s a letter for you on the board.':
      f.end?mapText(c).split('\n\n')[1]:f.keys.length?'The kitchen door gives a sharp knock from the inside. There’s an expedition map spread out upstairs.':'Follow up a country’s letter for a lead on the fire that took the old house.')
    case 'board':return 'Mustered — '+list(f.picks)+'. First picked commands. Travelling companions must be sent home to join a party. Read dispatches or send supplies from the red book.\n'+line
    case 'reports':return line||'Nobody out. Reports on the last six jobs are kept here.'
    case 'orders':case 'terms':return ordersText(c)
    case 'letter':return lands[f.land].letter
    case 'member':return dossier(c,f.focus)
    case 'career':return recordText(c)
    case 'reply':return voices[f.focus][f.careers[f.focus].letter.name?1:0]
    case 'roll':return 'Train, outfit or take a member with you. Complete jobs, rest together on the road or share a drink to build trust. At 2 they’ll ask a favour.'
    case 'hire':return 'A handpainted sign outside lists the going rate. Two coin on signing. A share of every prize, taken out before your own.'
    case 'kit':return 'Peg rail — '+list(f.rail.map(k=>gear[k][0]))+'. One piece per member. Return kit to the rail to share it.'
    case 'rack':return 'Peg rail — '+list(f.rail.map(k=>gear[k][0]))+'. Draw a piece to wear it yourself. Anything you sell or give away must be replaced.'
    case 'teach':return lessonText(c,f.focus)+'\n\nOne manual per member. Replaces their previous training notes. Your current rank plus the listed traits (up to 4 each) sets the grade. Grade 2 at 5, 3 at 10, 4 at 16. The lesson lasts even after you change equipment.'
    case 'home':return 'Over breakfast, a list of the wounded. '+list(named(c).filter(k=>f.people[k].until>c.hour).map(k=>k+' ('+(f.people[k].until-c.hour)+'h)'))+'.'
    case 'council':return chairs[f.rank]+' · '+f.wins+' wins · '+Object.keys(f.country).length+' rulings · '+f.owned.length+' rooms furnished.\nStanding rule — '+(laws[f.law]?.[0]||'Ordinary pay')+'.'
    case 'plan':return 'The rooms form a ring around the kitchen, clockwise from North. The last touches the first. Swap rooms to combine their uses.\n\n'+plans(c)
    case 'site':{
      const name=i=>rooms[f.ring[(i+8)%8]]?.[0]||'vacant'
      return sites[f.slot]+'. '+name(f.slot-1)+' ← '+name(f.slot)+' → '+name(f.slot+1)+'.\n'+(rooms[f.ring[f.slot]]?.[2]||'Empty except for a little drift of plaster.')
    }
    case 'maps':return mapText(c)
  }
}
function main(c,add){
  for(const [k,label,hint,g] of [
    ['board','Contract board','Muster parties and rule on letters.'],
    ['reports','Red book','Read reports, reinforce parties or wait for word.'],
    ['roll','Company roll','Train, issue gear, recruit or travel together.'],
    ['maps','Map room','Lead expeditions into the old ruins.'],
    ['aid','Mutual aid','Answer timed calls for help. Organise crews or go in person.'],
    ['home','Kitchen and beds','Rest, serve supper, treat injuries and use the common rooms.',1],
    ['kit','Equipment bench','Make gear and copy relics.',1],
    ['plan','Floor plan','Build and rearrange rooms.',1],
    ['council','Guild council','Hold elections, promote captains and set policy.',1],
  ])link(c,add,k,label,k,hint,g?'The old brewery':'Adventurers’ Guild')
}
function actions(c,add){
  const f=c.f
  if(c.hp<c.maxHp&&c.has('guildTea'))add('dose','Drink field medicine (+5 health)',{group:'Essentials',hours:0,cost:{guildTea:1}},()=>{
    c.heal(5);c.log('A dark taste at the very back of the throat. You can feel it running all the way down to your boots.')
  })
  if(c.at===field)return expedition(c,add)
  if(f.joined){
    offices(c,add);camp(c,add);duty(c,add);away(c,add)
    if(f.jobs.length||c.at===hall&&f.page==='reports')tracking(c,add)
  }
  if(c.at!==hall)return
  if(!f.joined){
    add('sign','Sign for the red book',{hours:0,hint:'Run the Adventurers’ Guild. Three members already signed on. No dues or deadlines.'},()=>sign(c))
    add('avice','Ask Avice about the scorch marks',{hours:0},()=>c.log('“We lost the old house in the Reversal. The whole town, as a matter of fact. Came through the kitchen door and here everything was just as I’d left it. Took a little time to realise the people were missing.” She drops her eyes to the book. “Most of them were adventurers. I’ve been sending parties out looking for them.”'))
    return
  }
  if(f.page==='main')return main(c,add)
  link(c,add,'main','Guild hall','main')
  if(f.picks.length&& !['board','orders','terms'].includes(f.page))add('clear','Stand down '+list(f.picks),{hours:0,group:'Guild'},()=>{
    f.picks=[];c.log('The muster breaks up for dinner.')
  })
  if(f.page==='letter')return decide(c,add,f.land)
  if(aidPages.includes(f.page))return office(c,add)
  const pages={board,orders,terms:write,home,roll,member:roll,career,reply,hire:hiring,council,kit:equipment,rack,teach,plan,site:plan,maps}
  pages[f.page]?.(c,add)
}
export default {
  id:'guild',title:'Brackenford Adventurers’ Guild',init,scene,actions,modify,defeat,tests,bonuses,
  tick(c,from,to){tick(c,from,to);if(c.f.watch)pass(c,from,to)},
  guide:{at:'market',text:'Take charge of the Adventurers’ Guild, rebuild an old brewery and send parties after the people who lived there.'},
  places:{
    guildHouse:{name:'Adventurers’ Guild',links:['market'],desc:'An old brewery behind the cloth stalls. The walls smell sweet. A pair of boots on every stair, some with feet still in them. The kitchen door is badly charred.'},
    guildReach:{name:'Beyond the kitchen door',links:[],desc:'A length of red string runs back to the hall.'},
  },
  items:{...kitItems,...parcelItems,...medals,
    guildBlue:{name:'Sunday blue shirt',desc:'Saved from the brewery fire. One cuff bears the mark of a hot iron.',tags:'garment cloth relic',value:32,slot:'body',traits:{fire:3,speech:2}},
    guildColours:{name:'Colours of the rescue fleet',desc:'Heavy with the rain of many countries. Nobody will let it touch the ground.',tags:'relief standard relic',value:60,slot:'back',traits:{rain:3,sail:3,heart:2,haul:2}},
    guildTea:{name:'Guild field medicine',desc:'A brown bottle with instructions in six languages. Drink anywhere to recover 5 health.',tags:'medicine tea',value:3}},
  journal(c){
    const f=c.f
    if(!f.joined)return
    return [notice(c),boardLine(c),...f.walk.map(k=>k+' · '+roadHint(c,k)),f.letters.some(k=>!f.country[k])?'Answer a letter on the guild board.':
      !f.wins?'Run a first contract from the Adventurers’ Guild behind the Cloth Market.':!f.end?'The old house — '+f.ruins.length+' of five witnesses. Resolve a country’s second job, then lead an expedition from the map room.':''].filter(Boolean).join('\n')||undefined
  },
  after(c,a,prev){
    if(c.f.run&&c.at!==field)c.f.run=null
    partner(c,a,prev)
  },
}

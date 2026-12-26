// high ↔ heroRise. Gated expeditions heroMarch, final heroThrone.
// Marks hero:sworn, free<domain>, great<domain>,
// fallen<Name>, lost<domain>, eclipse (total loss), slayer (victory),
// dawn (all realms saved), legend (ascendant). Domain IDs in hero/common.
// Only committed assaults risk permanent losses. No state written outside
// this campaign. All heroic gear is in hero/common.mjs.
import {
  rise,front,crown,domains,names,missions,foes,option,tab,armaments,lanes,join,
  armPower,weaponName,band,title,items,renown,
} from './hero/common.mjs'
import {
  opening,sworn,champions,captains,pacts,pack,weapons,packed,slots,maximum,
  loadout,full,origins,allyName,cargo,fire,firstGuard,
} from './hero/muster.mjs'
import {combatText,duel,rules} from './hero/battle.mjs'
import {realms,realmText,rewards,arrival} from './hero/realms.mjs'
import {council,warText,lastChoice,respond,disaster,epilogue,endingText,warn} from './hero/doom.mjs'
import {tests} from './hero/tests.mjs'

function init(){
  return {
    joined:false,nameless:false,panel:'council',byname:'',band:'',weapon:'lance',armName:'',temper:0,spoils:0,
    party:['Adara','Rann','Vala','Iram'],used:[],dead:[],pacts:[],paid:[],
    load:{life:1,bolt:2,ward:2,horn:1},stock:{},host:0,recalled:false,
    area:'',war:null,op:null,opened:{},won:[],great:[],burned:[],assault:false,repertoire:{},
    order:[...domains],hard:false,fly:true,round:0,grace:0,glory:false,end:'',
  }
}
function check(c){
  const f=c.f
  return f.party.length<2?'Choose at least two champions':packed(c)>slots(c)?'Reduce supplies to '+slots(c):''
}
function roll(c){
  const f=c.f
  return title(c)+' · '+band(c)+' · host '+full(c)+'. '+weaponName(c)+' +'+armPower(c)+'.\n'+
    'Champions — '+join(f.party)+'. Allies — '+join(f.pacts.map(allyName))+'.\n'+
    packed(c)+'/'+slots(c)+' supplies · opening fire '+fire(c)+' · guard '+firstGuard(c)+'. '+(check(c)||'')
}
function scene(c){
  const f=c.f
  if(![rise,front,crown].includes(c.at))return
  if(c.at===rise){
    if(!f.joined)return opening(c)
    if(f.end)return endingText(c)
    if(f.area||f.assault)return 'Your host awaits you in '+(f.assault?'the heart of the Black Sun':names[f.area])+'.'
    switch(f.panel){
      case 'captains':return 'Choose up to four champions. Each has a standing ability and one war cry. The vanguard can cry twice in the final siege. The lords of Avarra will all answer after your first liberation.\n\n'+f.party.map((k,i)=>lanes[i]+' · '+k+' — '+champions[k].line).join('\n')
      case 'pacts':return join(f.pacts.map(allyName))+' · '+f.pacts.length+'/'+maximum(c)+' contingents. '+(f.nameless?'The Seventh Spear can call on a past or calling. Give a war name under Your standard to claim your deeds.':'Calls are free for allies who know you by your deeds, calling or past.')+' Otherwise pay for their passage once. Liberate two kingdoms to rally every banner without gold.'
      case 'stores':return packed(c)+'/'+slots(c)+' places. Supplies replenish each expedition. Haul, Craft mastery and Orsha add space.\n\n'+Object.keys(cargo).map(k=>cargo[k][0]+' ×'+f.load[k]).join(' · ')
      case 'weapons':return weaponName(c)+' · '+armaments[f.weapon][2]+' Power +'+armPower(c)+'. Temper '+f.temper+'/4. Power is half mastery rounded down, plus temper. A new weapon keeps the temper and replaces its name. Your ordinary equipment still works.'
      case 'banner':return roll(c)+'\n\n'+(origins[c.past]?.[2]||'Your own standard can buy time at the Black Sun.')+(f.nameless?' Your name is still a slit in the hide. One fewer contingent and no fame. Varkesh cannot bind your blows.':' Fame · '+c.fame+' deeds (+'+2*renown(c)+' host).')
      case 'siege':case 'confirm':return warText(c)
      case 'map':return roll(c)+'\n\n'+domains.map(k=>names[k]+' · '+(f.won.includes(k)?'liberated':f.opened[k]?'foothold secured':'occupied')+(f.great.includes(k)?' · greater feat':'')).join('\n')
    }
    return roll(c)+'\n\n'+(f.won.length<2?'Lead expeditions from the war map. Liberate at least two kingdoms to reach Varkesh. Your host will return in strength even after an early defeat.':f.won.length===4?'Every banner in Avarra rides behind you. Finish your preparations and storm the Black Sun.':'The way to Varkesh is open. Each further victory will strengthen your final assault.')
  }
  if(!f.joined||f.end)return
  if(f.panel==='battle'&&f.war)return [f.assault?warText(c):'',combatText(c)].filter(Boolean).join('\n\n')
  return f.assault?warText(c):realmText(c)
}
function setBanner(c,add){
  const f=c.f
  option(add,'call',f.nameless?'Declare a war name':'Choose your war name',f.nameless?'Permanently claim your deeds and full muster in Avarra. Varkesh will learn your favourite blow.':'The name your army will cry in battle.',n=>{
    f.nameless=false
    f.byname=n||c.name;c.log('The whole mountain echoes with the cry of the host. “'+title(c)+'!”')
  },'Names of legend',{input:{label:'War name',initial:f.nameless?c.name:title(c),limit:36}})
  option(add,'paint','Name the host','Give your army a banner.',n=>{
    f.band=n||'Host of the Dawn';c.log('The silk unfurls in a gale that could break a forest. Let the enemy look on the banner of '+band(c)+' and tremble.')
  },'Names of legend',{input:{label:'Name of the host',initial:band(c),limit:42}})
}
function launch(c,add){
  const f=c.f
  for(const id of domains){
    if(f.won.includes(id)){
      option(add,'recall'+id,names[id]+' · free',rewards(c,id),()=>c.log(foes[id].victory),'Trophies')
      continue
    }
    option(add,'to'+id,'Fly to '+names[id],missions[id][1]+' '+rewards(c,id),()=>{
      loadout(c);c.move(front);arrival(c,id)
    },'Launch an expedition',{hours:2,disabled:check(c)})
  }
}
function riseActions(c,add){
  const f=c.f
  if(!f.joined){
    option(add,'oath','Mount the Lion of Heaven',c.state.identity?.anon?'Ride unnamed. One fewer contingent and no fame benefits until you declare a war name. Stay unknown to foil the tyrant’s shield.':'Take command of the Dawn Lancers under your name. Plan your expeditions at the Rise. No commitment to the final battle yet.',()=>sworn(c),'Avarra')
    return
  }
  if(f.end)return epilogue(c,add)
  if(f.area||f.assault){
    option(add,'resume','Rejoin the host','Return to the same front.',()=>c.move(f.assault?crown:front))
    return
  }
  if(f.panel==='siege'||f.panel==='confirm'){
    if(check(c)){
      tab(c,add,'council','Return to the Rise',check(c))
      return
    }
    return council(c,add)
  }
  if(f.panel!=='council'){
    tab(c,add,'council','The Rise')
    const views={banner:setBanner,captains,pacts,weapons,stores:pack,map:launch}
    views[f.panel](c,add)
    if(f.panel!=='map')return
  }else{
    tab(c,add,'map','War map','Choose a kingdom. Expedition supplies replenish on departure.')
    tab(c,add,'captains','Choose champions','Four champions at a time. Each brings a distinct war cry.')
    tab(c,add,'pacts','Summon foreign armies','Call on your past, profession and reputation.')
    tab(c,add,'weapons','Arms of legend','Choose and name your weapon. Temper it to increase its power.')
    tab(c,add,'stores','Plan supplies','Choose between draughts, thunderbolts, shields and horns.')
    tab(c,add,'banner','Your standard','Choose names for hero and army. Review what your past brings to battle.')
    option(add,'orders','Study the art of war','Read how to direct the assault.',()=>c.log(rules))
  }
  if(f.won.length>=2)option(add,'siege','Plan the assault on Varkesh','Review the final stakes, array the defences and choose difficulty. No commitment yet.',()=>{f.panel='siege'},'The Black Sun',{disabled:check(c)})
}
function home(c){
  const f=c.f
  f.area='';f.op=null;f.war=null;f.breach=false;f.panel='council';c.move(rise)
}
function report(c,elapsed,won){
  if(respond(c,elapsed,won))home(c)
}
function actions(c,add){
  const f=c.f
  if(c.at===rise)return riseActions(c,add)
  if(c.at!==front&&c.at!==crown)return
  if(!f.joined||f.end||(!f.area&&!f.assault)){
    option(add,'exit','Return to the Rise','',()=>home(c));return
  }
  if(f.panel==='battle')duel(c,add,report,warn)
  if(f.assault)return lastChoice(c,add)
  if(!f.war)realms(c,add)
  option(add,'home','Return to the Rise',f.breach?'End the expedition. The gap you stormed will close behind you.':'End the expedition. Keep captured ground. An unfinished approach or battle starts over.',()=>{
    home(c);c.log('You sound the recall. At the Rise fresh ranks come forward to bear the standard.')
  },'Expedition',{hours:1})
}
export default {
  id:'hero',title:'Slayer of the Black Sun',guide:{at:'high',text:'Ride a winged lion beyond the mountains and lead the armies of Avarra against the eater of suns.'},
  init,items,actions,scene,tests,needs:['path','profile'],
  places:{
    heroRise:{name:'Rise of the Dawn Lancers',links:['high'],desc:c=>c.f.end==='eclipse'?'Ash lies deep on the stair.':c.f.end?'The heights of Avarra blaze in the glory of the dawn.':'Above the last mountain a stairway climbs the air. Lions with the wings of eagles carry warriors into a sky torn by black fire.'},
    heroMarch:{name:'Beyond the mountains of the world',links:[],desc:c=>missions[c.f.area]?.[0]||'A road of lightning leads back to the Rise.'},
    heroThrone:{name:'The Black Sun',links:[],desc:'The stronghold of Varkesh hangs from a star of utter darkness.'},
  },
  journal(c){
    const f=c.f
    if(!f.joined||f.end)return
    if(f.assault)return (c.at!==crown?'Rejoin the host at the Rise beyond the Windward Steps. ':'')+'The final oath binds you. '+warText(c).split('\n')[0]
    if(f.area)return 'Campaign in '+names[f.area]+'. '+(c.at!==front?'Rejoin at the Rise above the Windward Steps.':'Return to the Rise to change your host.')
    return f.won.length+'/4 kingdoms liberated. '+(f.won.length>=2?'You may now assault the Black Sun.':'Choose another expedition at the Rise above the Windward Steps.')
  },
  defeat(c,at){
    if(at===crown&&c.f.assault)disaster(c)
    if(at===front&&c.f.area){c.f.area='';c.f.war=null;c.f.op=null;c.f.breach=false;c.f.panel='council'}
  },
}

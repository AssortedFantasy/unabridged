// Join at steelPost off green. Look for trouble is optional, one action
// per place once enlisted. steel:road and steel:raise / ride / sever are the
// last blood trail, steel:past and steel:legacy the origin confrontation.
// steel:first / word / mercy / terror / nine / return track field exploits.
// Stretcher calls use cart.rescued[case] = {early,way}, cart.base court
// or valley and cart.proofs[exercise] = enemy ID. See rescue.mjs for the
// dispatch table. steelJack, steelCrank and steelRoof rig walking baths.
// Every steel weapon is a normal shared item. See steel/schools.mjs for
// improvised weapons, steel/items.mjs for drops, steel/roads.mjs for hooks.
import {items,work} from './steel/items.mjs'
import {enrich,detail,wield,schoolActions,schoolScene} from './steel/schools.mjs'
import {scouting,tracks,standings,quarry} from './steel/roads.mjs'
import {offer} from './steel/origins.mjs'
import {contracts,faction,nextStory,oath,storyDefaults,storyLead,vowName} from './steel/saga.mjs'
import * as field from './steel/field.mjs'
import {cases,publicItems,roster,cartLead,cartScene} from './steel/rescue.mjs'
import {pickup,patrol} from './steel/stretcher.mjs'
import porterTests from './steel/porterTests.mjs'
import tests from './steel/tests.mjs'
function init(){
  return {joined:false,quiet:false,screen:'',where:'',study:'',prefer:'auto',known:['well','coal'],book:['well','coal'],practised:{},path:{},proofs:{},
    rep:{blue:0,cinder:0,lamp:0,salt:0},wins:0,dead:0,victories:{},honour:0,infamy:0,oath:'',kept:0,
    story:storyDefaults(),cart:cases(),home:null,writ:null,bounties:0,aid:'',grave:null,bout:null,trail:null}
}
const post='steelPost',fieldId='steelField'
function screen(c,k){
  const f=c.f
  f.screen=k
  f.where=c.at
  f.trail=null
  f.study=''
}
function hunt(c,add){
  const f=c.f
  if(f.trail){
    add('backout','Back to the trails',{hours:0,group:'Trail'},()=>{
      f.trail=null
      c.log('You move back downwind.')
    })
    const old=!quarry(c).some(o=>o.id===f.trail.id)
    patrol(c,add,field.enter,old)
    add('fight','Give battle',{group:'Trail',hours:0,hint:'Use real health. Start four spaces apart. Withdrawing is allowed.',disabled:old?'The trail has gone cold. Check the current trails.':''},()=>field.enter(c,f.trail))
    if(c.trait('stealth')>=2||c.rank('guile')>=3||c.job==='wolf') add('jump','Start from ambush',{group:'Trail',hours:0,hint:'Begin one pace away with a bonus from behind. The enemy can react.',disabled:old?'The trail has gone cold.':''},()=>field.enter(c,f.trail,true))
    return
  }
  pickup(c,add,field.enter)
  tracks(c,add,o=>{
    f.trail=o
    c.log(o.why)
  })
}
function outside(c,add){
  const f=c.f,home=c.at===post
  if(!f.joined){
    if(home) add('join','Take a ward badge',{group:'Road Ward',hint:'Enable optional road fights. Free. You can hide them again here.'},()=>{
      f.joined=true
      c.give('steelBadge')
      c.log('A woman with one ear pins the badge through your collar. “Pick fights you can win. The smallest thing on a road will bite if you step on it.” Drill in a school here, equip your knife in Character and try the granary rat on the green. Look for trouble to see the local trails.')
    })
    return
  }
  if(f.bout){
    if(home) add('resume','Find the battlefield',{hours:0,group:'Road Ward'},()=>{
      c.move(fieldId)
      c.log('The road folds back on the scene of the fight.')
    })
    return
  }
  if(!home&&f.quiet) return
  const here=f.where===c.at&&f.screen
  if(here){
    add('close','Close road orders',{hours:0,group:'Road Ward'},()=>{
      screen(c,'')
      c.log('You button your coat over the badge.')
    })
    if(f.screen==='trail') {
      hunt(c,add)
      if(!f.trail) add('train','Weapons and spells',{hours:0,group:'Road Ward'},()=>{
        screen(c,'school')
        c.log('You lay your weapons in the grass.')
      })
    }
    if(f.screen==='school') schoolActions(c,add,home)
    if(f.screen==='bounties') {contracts(c,add);oath(c,add);faction(c,add)}
    if(f.screen==='work') work(c,add)
    if(f.screen==='cart') roster(c,add)
    if(f.screen==='ride') for(const id of ['free','sun','under','sky','frost','court','red','coast']){
      add('ride'+id,c.place(id).name,{group:'Ride the road',hours:1},()=>{
        screen(c,'')
        c.move(id)
        c.log('You take a turn of the reins. The road knuckles up in front of you, houses toppling and horses screaming. When the dust settles you are at '+c.place(id).name+'.')
      })
    }
    return
  }
  add('look','Look for trouble',{hours:0,group:'Road Ward',hint:'Optional fights. Scout the area, change weapons or prepare spells.'},()=>{
    screen(c,'trail')
    c.log('You listen for movement. '+detail(wield(c))+'.')
  })
  if(!home) return
  nextStory(c,add)
  offer(c,add)
  for(const [key,label,hint] of [
    ['school','Drill or buy weapons','Choose a weapon school, practice the first three credits or prepare spells.'],
    ['bounties','Bounties, factions and vows','Pursue a quarry, accept a challenge or settle a blood price.'],
    ['work','Work the spoils','Turn parts into equipment, or sell them.'],
    ['cart','Take a stretcher','Bring the wounded off the fighting ground. Choose a crew for the yellow cart.'],
    ['ride','Summon the living road','Ride to distant lands.'],
  ]){
    if(key==='ride'&&!c.done('steel:ride')) continue
    add(key,label,{hours:0,group:'Road Ward',hint},()=>{
      screen(c,key)
      c.log(({school:'There is a long scar in the floor where the last student dropped a sword.',bounties:'A nail for every wanted man. Two for the ones that come back.',work:'The armourer sets up a skinning board.',ride:'A row of white teeth comes through the paving stones.',cart:'An ambulance with one very good wheel stands by the empty stalls.'})[key])
    })
  }
  add('quiet',f.quiet?'Show road fights':'Hide road fights',{hours:0,group:'Road Ward',hint:'Toggle the trail action elsewhere. All progress stays.'},()=>{
    f.quiet=!f.quiet
    c.log(f.quiet?'You slip the ward badge into your pocket.':'You wear the ward badge openly again.')
  })
}
export default {
  id:'steel',title:'The blood road',needs:['path'],
  guide:{at:'green',text:'Take the Road Ward badge for optional field battles, weapon schools and the hunt for a road that eats people.'},
  places:{
    steelPost:{name:'The Road Ward',links:['green'],desc:'A steep roof of black slate over a sand floor. A chalk handprint at the entrance where the apprentice ought to measure up. Half the fingers are missing.'},
    steelField:{name:'The fighting ground',links:[],desc:'The world narrows to seven paces.'},
  },
  init,items:{...items,...publicItems},enrich,
  actions(c,add){if(c.at===fieldId) field.actions(c,add);else outside(c,add)},
  scene(c){
    const f=c.f
    if(c.at===fieldId) return field.scene(c)
    if(c.at!==post&&(!f.screen||f.where!==c.at)) return
    if(!f.joined) return 'The Ward teaches nine weapons. Its keepers hunt the things that come up out of the old roads. Take a badge to choose your own battles anywhere.'
    if(c.at===f.where&&f.screen){
      if(f.screen==='trail') return f.trail?field.inspection(c,f.trail):scouting(c)
      if(f.screen==='school') return schoolScene(c)
      if(f.screen==='cart') return cartScene(c)
      if(f.screen==='work') return 'Workshop plans use body parts and field supplies. The rag and bone woman buys spare material.'
      if(f.screen==='ride') return 'One hour to any of the great crossings.'
      if(f.screen==='bounties') return standings(f)+'. A standing of −3 draws a hunter. Spend two standing at +3 for an ally in one fight. Mercy pleases a faction. Killing angers it and favours its rival.'+
       (f.writ?'\n\nBounty · '+c.place(f.writ.at).name+'. '+f.writ.reason:'')+(f.oath?'\n'+vowName(f):'')
    }
    return detail(wield(c))+' · wins '+f.wins+' · deaths '+f.dead+' · honour '+f.honour+' · infamy '+f.infamy+'.\n\n'+(storyLead(c)||'Find local trails with Look for trouble. Equip a weapon in Character before you fight. A granary rat lives on the green.')
  },
  journal(c){
    const f=c.f
    if(!f.joined||f.quiet) return
    if(f.bout) return 'In battle on the blood road. Withdraw to return to '+c.place(f.bout.at).name+'.'
    const rows=[storyLead(c),cartLead(c)]
    if(f.home&&!f.home.done) rows.push('Past · '+c.place(f.home.at).name+'.')
    if(f.grave) rows.push('Grave · '+c.place(f.grave.at).name+'.')
    if(f.writ) rows.push(f.writ.done?'Collect your bounty at the Road Ward.':'Bounty · '+c.place(f.writ.at).name+'.')
    return rows.filter(Boolean).join(' ')||undefined
  },
  after(c,a){
    if(c.at===fieldId&&a.id==='rest') field.abandon(c)
    // The engine debits the purse before calling defeat. Record the loss now.
    if(c.at===fieldId&&c.hp<=0&&c.f.bout) c.f.bout.lost=Math.min(3,c.count('coin'))
    if(c.f.screen&&c.at!==c.f.where) screen(c,'')
  },
  defeat:field.fell,
  tests:[...tests,...porterTests],
}

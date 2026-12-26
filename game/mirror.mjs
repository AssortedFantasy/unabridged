// Public entry glass → miStair. The miSeal identifies a bed thief. miDart is a shared wound.
// miBell unlocks quay ↔ miBar. Marks mirror:split, :dance, :prince/:twins/:parliament,
// :pact and :union, :winter, :seventh, :citizen/:road/:whole/:free and :vowPike/:vowFig/:vowVeil.
// f.draft = [free roads, public rolls, government 0/1/2], f.cabinet lists supporting houses.
// :freight opens Gown’s stable and helps under the mirrorland mint. :appeal
// and :stampPike/Fig/Veil/Reed let the handglass record the stair and houses.
import {places,inside,initial,count} from './mirror/shared.mjs'
import {tick,after,opening,switching,splitScene} from './mirror/lives.mjs'
import {embassies,houseScene} from './mirror/houses.mjs'
import {masque,ballScene} from './mirror/ball.mjs'
import {council,councilScene} from './mirror/council.mjs'
import {winter,winterScene,underneath,belowScene,judgment,post} from './mirror/winter.mjs'
import {tests} from './mirror/replays.mjs'
import {counter,mintInitial,officeScene,officeActions} from './mirror/pockets.mjs'
import {witnessActions} from './mirror/witness.mjs'
import {stable,raceInitial,rideScene,enterStable,riding} from './mirror/ride.mjs'
import {courtItems,hearings,hearingScene,hearingInit} from './mirror/appeal.mjs'
import {postal,postScene,dispatchInit} from './mirror/post.mjs'
const items={
  ...courtItems,
  mirrorSpur:{name:'Spur with two points',slot:'feet',tags:'metal iron',traits:{speed:2,focus:1},desc:'Point one heel at the ground. Point the other at its reflection.'},
  mirrorCantle:{name:'Groom’s cantle',slot:'back',tags:'leather tool',traits:{speed:1,stealth:1},desc:'Room behind the saddle for a man as tall as a wisp of straw.'},
  mirrorBox:{name:'Coffin without a bottom',slot:'offhand',tags:'wood boat',traits:{sail:2,rain:1},desc:'Step through to reach the road below the water.'},
  miDart:{tags:'arrow blade glass',slot:'hand',traits:{blade:1,spirit:2},name:'Arrow with two points',desc:'Taken out of your back and Tuesday’s hand. The feathers were cut from the same side of two different birds.'},
  miSeal:{tags:'silver metal tool',slot:'tool',traits:{guile:1,speech:2},name:'Seal of the royal bedchamber',desc:'Every letter that ever passed between the old king and his favourite footman bore this little spray of thorns.'},
  miBell:{tags:'silver metal tool',slot:'charm',traits:{heart:1,spirit:2},name:'Friday’s bell',desc:'He kept it through every life but his last. Ring for a passage between Orr Ferry and the Reeds at Night.'}
}
function journal(c){
  const f=c.f
  if(!f.look)return
  if(f.end)return 'A bell at Orr Ferry calls a boat to the Reeds. The four houses still have work and political debts to settle. '+(f.sentence?f.caseClosed?'Equip a horse to ride the post roads.':'A letter waits at the courthouse under the Antler Stair.':c.done('mirror:freight')?'Look for Gown under the Antler Stair.':'Look under the coin tray at Veil House for a mare’s last wages.')
  if(!f.bond)return 'Finish the interview with your reflection on the Antler Stair in the Glass Marches.'
  if(f.ball)return 'Return to the Antler Stair for the masquerade. Four dances and a shot at the truth.'
  if(f.crowned){
    if(!f.returned)return 'Descend under the Antler Stair to find Friday. Carry his possessions over the water. Hear his story as both people. See to unfinished love affairs in the houses before parting.'

    return 'At the stair bring both rings together. Decide what you want as Tuesday, then let go as yourself. Keep any private vows first.'
  }
  if(f.session)return 'Steal the bed at the Antler Stair. Meet a lover after the dance or reconcile enemies before you go.'
  const n=Object.keys(f.letters).length
  return n+' letters, '+count(f)+' exhibits. '+(n>=2?'Begin the ball at the Antler Stair when ready.':'Earn two invitations. Meet the marshal at Pike, Lace among the figs, Viol in the bank or Mother Otter on the river.')+' '+(f.tue?'Playing Tuesday.':'Playing yourself.')
}
export default {
 id:'mirror',title:'The Country Under the Stairs',guide:{at:'glass',text:'Take your own hand on the Antler Stair. Two lives, one royal hunt and a ball where somebody has to die.'},
 needs:['path'],items,places:{...places,[counter]:{name:'The black penny',links:[],desc:'The underside of a table. Six clerks work by the light coming in through a knot in the wood.'},
 [stable]:{name:'The double stall',links:[],desc:'The manger goes right through the floor. A long white head comes down to feed, a black one comes up.'}},
 init:()=>({...initial(),...mintInitial(),...raceInitial(),...hearingInit(),...dispatchInit()}),tick,after,tests,journal,
 actions(c,add){
   if(c.at===counter)return officeActions(c,add)
   if(c.at===stable){
     hearings(c,add)
     return riding(c,add)
   }
   post(c,add)
   if(!inside(c.at))return
   witnessActions(c,add)
   enterStable(c,add)
   postal(c,add)
   opening(c,add)
   if(!c.f.bond)return
   switching(c,add)
   embassies(c,add)
   masque(c,add)
   council(c,add)
   winter(c,add)
   underneath(c,add)
   judgment(c,add)
 },
 scene(c){
   if(c.at===counter)return officeScene(c)
   if(c.at===stable)return hearingScene(c)||rideScene(c)
   if(!inside(c.at))return
   return [splitScene(c),houseScene(c),ballScene(c),councilScene(c),winterScene(c),belowScene(c),postScene(c)].filter(Boolean).join('\n\n')
 }
}

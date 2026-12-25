// Public entry glass → miStair. The miSeal records a ministry. miDart is a shared wound.
// miBell unlocks quay ↔ miBar. Marks mirror:split, :dance, :prince/:twins/:parliament,
// :pact and :union, :winter, :seventh, :citizen/:road/:whole/:free and :vowPike/:vowFig/:vowVeil.
// f.draft = [free roads, public rolls, government 0/1/2], f.cabinet lists supporting houses.
import {places,inside,initial,count} from './mirror/shared.mjs'
import {tick,after,opening,switching,splitScene} from './mirror/lives.mjs'
import {embassies,houseScene} from './mirror/houses.mjs'
import {masque,ballScene} from './mirror/ball.mjs'
import {council,councilScene} from './mirror/council.mjs'
import {winter,winterScene,underneath,belowScene,judgment,post,number} from './mirror/winter.mjs'
import {tests} from './mirror/replays.mjs'
const items={
  miDart:{tags:'arrow blade glass',slot:'hand',traits:{blade:1,spirit:2},name:'Arrow with two points',desc:'Taken out of your back and Tuesday’s hand. The feathers were cut from the same side of two different birds.'},
  miSeal:{tags:'silver metal tool',slot:'tool',traits:{guile:1,speech:2},name:'Seal of the Antler Diet',desc:'Impress it on hot wax to see which way the glass forest leans. Your first commission as a minister of the wood.'},
  miBell:{tags:'silver metal tool',slot:'charm',traits:{heart:1,spirit:2},name:'Friday’s bell',desc:'He kept it through every life but his last. Ring for a passage between Orr Ferry and the Reeds at Night.'}
}
function journal(c){
  const f=c.f
  if(!f.look)return
  if(f.end)return 'A bell at Orr Ferry calls a boat to the Reeds. The four houses still have work and political debts to settle.'
  if(!f.bond)return 'Finish the interview with your reflection on the Antler Stair in the Glass Marches.'
  if(f.ball)return 'Return to the Antler Stair for the masquerade. Four dances and a shot at the truth.'
  if(f.crowned){
    const n=Object.keys(f.wins).length
    if(!f.returned)return 'Descend under the Antler Stair to find Friday. Carry his possessions over the water. Hear his story as both people. House settlements '+n+'/'+number(f)+'.'
    if(n<number(f))return 'Help the four houses through the winter. Visit any unsatisfied house. '+n+'/'+number(f)+' settlements to reach judgment.'
    return 'Complete any private vows. At the stair put a motion as Tuesday and decide it as yourself. Public trust '+(f.mercy||0)+'. Evidence '+count(f)+'.'
  }
  if(f.session)return 'At the Antler Stair, pass a government with three house votes or force a decision. Finish house errands, feuds and trysts before the division.'
  const n=Object.keys(f.letters).length
  return n+' letters, '+count(f)+' exhibits. '+(n>=2?'Begin the ball at the Antler Stair when ready.':'Earn two invitations. Meet the marshal at Pike, Lace among the figs, Viol in the bank or Mother Otter on the river.')+' '+(f.tue?'Playing Tuesday.':'Playing yourself.')
}
export default {
 id:'mirror',title:'The Country Under the Stairs',guide:{at:'glass',text:'Take your own hand on the Antler Stair. Two lives, one royal hunt and a ball where somebody has to die.'},
 items,places,init:initial,tick,after,tests,journal,
 actions(c,add){
   post(c,add)
   if(!inside(c.at))return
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
   if(!inside(c.at))return
   return [splitScene(c),houseScene(c),ballScene(c),councilScene(c),winterScene(c),belowScene(c)].filter(Boolean).join('\n\n')
 }
}

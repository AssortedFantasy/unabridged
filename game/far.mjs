// 46 near sights. far:measure, other, rise, crown, between, wing / home.
// frMoon, frDrop, frWing, frSap, frEyelet, frTongue, frHeart, frShell,
// frNight / frShade, frBlinkstone. Other gear in far/lives.mjs.
// Carry the pod from frRattle via frCave to a warm frNest for far:brood
// (permanent exchange move on the wheel). Leaving the expedition loses the pod.
import {job,sights} from './far/eye.mjs'
import {nearActions,nearScene,nearJournal,nearItems,stats,reacts,panel} from './far/lives.mjs'
import {depart,basic,recoil,voyage,altar,pit,leave} from './far/depth.mjs'
import {basin,basinScene,plains} from './far/basin.mjs'
import {cliff,cliffScene,climbing} from './far/cliff.mjs'
import {crown,skyScene,summit,listen} from './far/wheel.mjs'
import {tests} from './far/tests.mjs'

const things={
  frWing:['White flight wing','A membrane carrying the heat of a shallow sea. Keeps cold out of the blue face.','back',{warmth:4,haul:3,speed:2},'wing silk'],
  frMoon:['Moon swimmer’s down','A small curling wave of something softer than feathers.','body',{sail:3,rain:4,guard:1},'feather down'],
  frDrop:['Country in a drop','Turn it over in the light to see the underside of the well.','charm',{spirit:2,luck:3},'water jewel'],
  frSap:['Running green fire','A strip of living wood with a long cold flame on the inside.','hand',{fire:4,blade:1,warmth:2},'wood resin light'],
  frEyelet:['Rim of the sea','The sharp line of a wave that stands on end.','head',{sail:3,focus:3,sight:2},'glass water'],
  frHeart:['Heart with fins','Warm all through. Sometimes it presses itself up against you to match the beats.','charm',{vigor:10,heart:2},'fish animal'],
  frTongue:['Echo in stone','Tap with the pad of a finger to hear the echo of the first word.','offhand',{speech:4,spirit:2},'stone relic'],
  frShell:['Shell of a morning star','As translucent as a thumbnail, strong enough to take a blow from the sky.','offhand',{guard:3,fire:3},'shell light shield'],
  frNight:['Gem of the last light','You can see the colour of a fire a thousand miles away through this stone.','tool',{sight:4,lore:2,focus:2},'gem lens'],
  frShade:['The wings at twilight','Turn sideways when the light falls and even a hunting bird will lose you.','back',{stealth:5,wild:2,speed:2},'feather wing'],
  frBlinkstone:['Blink of an eye','You can see two entire worlds in it if you look up quickly.','charm',{luck:4,spirit:4,lore:2},'crystal jewel']
}
const items={...nearItems,...Object.fromEntries(Object.entries(things).map(([id,[name,desc,slot,traits,tags]])=>[id,{name,desc,slot,traits,tags}]))}
const places={...basin,...cliff,...crown}
function inside(at) {
  if(at===altar||crown[at])return [skyScene,summit]
  if(cliff[at])return [cliffScene,climbing]
  return [basinScene,plains]
}
function actions(c,add) {
  if(!places[c.at]) {
    if(job(c)&&sights[c.at])nearActions(c,add,depart)
    return
  }
  const a=panel(add,'Between the steps')
  if(!c.f.run)return a('leave','Finish the step home','Go back to Brackenford.',()=>leave(c))
  basic(c,a)
  if(job(c))inside(c.at)[1](c,a)
}
function scene(c) {
  if(!places[c.at])return nearScene(c)
  if(!job(c)||!c.f.run)return 'The distance has slipped out of focus. Resume a calling of lore or return to the green.'
  return voyage(c)+'\n'+inside(c.at)[0](c)
}
function journal(c) {
  const f=c.f
  if(!job(c))return
  if(!places[c.at])return nearJournal(c)
  if(!f.run)return
  if(c.at==='frBlink')return 'Your other foot is coming down on the green.'
  if(f.run.camp===altar)return 'At the crown of the world carry three moments into the black centre. Land at 2 inner, 4 outer, 6 inner. Return to 0 inner.'
  if(f.run.camp===pit)return 'On the blue face breathe twice. Find the forest at 3 left, sea at 6 right or cave at 9 centre.'
  return 'Catch two of silk, sun film and spring bone. Take the updraught when the sea rises. An hour’s pulse moves the tide. Ordinary waiting does not.'
}
export default {
  id:'far', title:'Between the Green and the Wood',needs:['path'],
  guide:{at:'green',text:'Remember a map in a book, or take up a calling of Lore. Look closely at distances as you travel.'},
  actions,items,places,scene,journal,tests,
  bonuses(c){if(c.f.echo&&job(c)==='folio')return stats(c.f)},
  after(c,a,old) {
    const f=c.f
    if(!f.awake&&!job(c))return
    if(places[c.at]){
      if(f.echo&&a.hours&&--f.left<=0)f.echo=''
      if(f.run){
        listen(c,a)
        if(f.run.noise>=6&&c.hp>0)recoil(c)
      }
    }else{
      if(f.run)f.run=null
      reacts(c,a,old)
    }
  },
  defeat(c){if(c.f.run)c.f.run=null;if(c.f.panel)c.f.panel=false}
}

import {calls} from './calls.mjs'
import {ice,iceScene} from './ice.mjs'
import {prints,printScene} from './prints.mjs'
import {film,filmScene} from './film.mjs'
import {party,partyScene} from './party.mjs'

const passengers={
  pool:['ice','sail','“I can hear a boy counting down under the snow.”'],
  crater:['ice','wild','“There’s a whale on the mountain with my son’s voice.”'],
  cells:['print','guile','“I would know that man’s walk if I saw it on the moon.”'],
  post:['print','speech','“My brother is all over the beach. I can smell him.”'],
  film:['film','lore','“Do you have a wall? I can show pictures on a wall.”'],
  station:['film','sight','“I want to see the last reel again. I think I can get into it.”'],
  tank:['phone','craft','“Listen to those wires. The whole works is coming down.”'],
  box:['phone','heart','“They’re trying to get through again. It’s supper time.”']
}
const places={
  ice:['signalIce','high','The clear ice','A pair of long black shapes has come under the slope. The drovers are poking at them hopefully with their sticks.',iceScene,ice],
  print:['signalSand','ink','The fugitive’s prints','A little beach under the pier. On the sand is a set of very deep footprints. It looks as if somebody has just stepped out of them.',printScene,prints],
  film:['signalCinema','glass','The Little Thrill','White sheets between the trees. People sit on their own reflections. On the bench is a tray of green film still wet from the bath.',filmScene,film],
  phone:['signalSwitch','brass','Wire works exchange','A private exchange under the pavement. A woman in an enormous hat climbs out of the coal hole. “About time you got here. I’ve been on since Thursday.”',partyScene,party]
}
const names=f=>f.ears.map(k=>calls[k].person).join(' and ')||'Empty'
const site=id=>Object.keys(places).find(k=>places[k][0]===id)
const benefit={
  ice:'Free soundings with Gannet and Moss.',
  print:'Pim can wash at Laundry. Quince can take evidence at Arch.',
  film:'Force a match cut with Lo and Ivo or Craft 4.',
  phone:'A fourth cord with Sen and Bell.'
}
export const fieldPlaces=Object.fromEntries(Object.values(places).map(([id,,name,desc])=>[id,{name,desc,links:[]}]))
export const fieldItems={
  signalRadio:{name:'Two-seat wireless',slot:'charm',tags:'glass tool',traits:{focus:1},desc:'Wear to borrow a talent from each passenger. Switch at Sleet Four.'},
  signalTooth:{name:'Tooth of a snow-whale',slot:'offhand',tags:'bone',traits:{warmth:3,sail:1},desc:'A little tooth the length of your arm. Warm at one end.'},
  signalLantern:{name:'Travelling cinema',slot:'back',traits:{lore:1,speech:2},tags:'tool glass',desc:'A reel of film that runs when you walk. The birds in it come out through the sides.'},
  signalGlove:{name:'Pie oven gloves',slot:'hand',tags:'cloth tool',traits:{fire:4,craft:1},desc:'Clean enough for the table, thick enough for the foundry.'},
  signalKey:{name:'Mother’s key',slot:'offhand',tags:'brass metal',traits:{guile:2,might:1},desc:'A very large key to a very large door.'}
}
export const fieldState=()=>({ears:[],roster:false,ends:{},movie:[],splice:-1,reels:[],lines:[],pick:''})
export function talents(c){
  if(!c.f.ears.length||!c.wears('signalRadio'))return
  return Object.fromEntries(c.f.ears.map(k=>[passengers[k][1],1]))
}
export function lead(c){
  const f=c.f
  if(!f.ears.length)return f.saved.length>=2?'Take passengers at Sleet Four.':''
  return names(f)+' → '+[...new Set(f.ears.map(k=>c.place(places[passengers[k][0]][1]).name))].join(' / ')+'.'
}
export function fieldScene(c){
  const f=c.f,k=site(c.at)
  if(k)return places[k][4](c)
  if(c.at==='signalHut'&&f.roster)return ['Two-seat wireless · '+names(f)+'. Wear it to borrow their talents. Passengers can go out without it equipped.',
    ...[...new Set(f.ears.map(id=>passengers[id][0]))].map(code=>c.place(places[code][1]).name+' · '+places[code][2]+'. '+benefit[code]),
    'Outings settled · '+Object.keys(f.ends).length+'/4.'].join('\n\n')
}

function go(c,add,k,id,text){
  const name=c.place(id).name
  add(k,'To '+name,{group:'Travel',hint:text},()=>{c.move(id);c.log(text)})
}
export function field(c,add){
  const f=c.f
  if(c.at==='signalHut'){
    const group='Wireless'
    if(!f.roster)add('roster','Take passengers',{group,hours:0,hint:'Two voices can travel with you. Each has somewhere to go.'},()=>{
      f.roster=true
      if(!c.has('signalRadio')){
        c.give('signalRadio')
        c.log('Tove has fitted two small valves in the soft lining of a travelling case. “If they can talk to the buildings here, maybe they can do it out there too. Take somebody out for a walk.”')
      }else c.log('Little white sparks fly as you open the catch.')
    })
    else{
      for(const id of f.saved){
        const [code,skill,story]=passengers[id]
        const aboard=f.ears.includes(id)
        add('ride'+id,(aboard?'Drop off ':'Take ')+calls[id].person,{group,hours:0,hint:c.place(places[code][1]).name+' · +1 '+skill+(f.ears.length===2&&!aboard?' · replace '+calls[f.ears[0]].person:'')},()=>{
          if(aboard){f.ears=f.ears.filter(k=>k!==id);c.log('One more light on the shelf.')}
          else{
            if(f.ears.length===2)f.ears.shift()
            f.ears.push(id);c.log(story)
          }
        })
      }
      add('close','Close the case',{group:'Dial',hours:0},()=>{f.roster=false;c.log(lead(c))})
    }
    return
  }
  const k=site(c.at)
  if(k){
    places[k][5](c,add)
    go(c,add,'leave',places[k][1],'The voices follow you back to the road.')
    if(k==='ice'&&f.ends.ice)go(c,add,'whale',f.ends.ice==='free'?'sky':'signalHut','A great white back bears you up.')
    if(k==='phone'&&['stairs','cage'].includes(f.ends.phone))go(c,add,'escape',f.ends.phone==='stairs'?'ink':'high','A side door opens on a different sky.')
  }else for(const [code,[id,at,name]] of Object.entries(places)){
    if(c.at===at&&f.ears.some(p=>passengers[p][0]===code))
      add('visit'+code,'Wireless · '+name,{group:'Vanishing Street',hint:benefit[code]},()=>{
        c.move(id);c.log('The glass in the case gives off enough light to see by.')
      })
  }
}

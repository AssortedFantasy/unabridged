import {preserve} from './hall.mjs'
import {games,dealers,title,signed,settle} from './bank.mjs'
import {keel,keelView,keelPlay} from './keel.mjs'
import {piers,pierView,pierPlay} from './piers.mjs'
import {minister,minView,minPlay,wash,laundry} from './minister.mjs'

export const pitches=[
  'Load two hulls to 12 each from a bag of weights. Press your luck for up to 5×.',
  'Draft ferries from either end of a queue. Outnumber your rival on two piers. Up to 3×.',
  'Bluff or call with one private card. Have three stakes handy if you want to raise.'
]
const brief=[
  'Brick ran a scow between two banks of the Orr until it rolled over on him. He brings a handkerchief full of toy loads to work. “How would you have packed her?”',
  'Liv was a naval instructor before the admiral got hold of the examination papers. One problem looks uncomfortably familiar to him. “Can I show you what he missed?”',
  'Inge ran a sheet across the alley for the revenue men. One end tied to a balcony at the club. “Know what it means when there’s just the one stocking?”'
]
export function start(c,k,buy,mode=buy?'cash':'practice'){
  const h=c.f.hand={k,buy,mode,units:1}
  ;[keel,piers,minister][k](c,h)
  preserve(c,h)
  c.log(title(h)+'. '+dealers[k]+' clears the table.')
}
export function tableText(c){
  const f=c.f,h=f.hand
  if(h){
    const table=[keelView,pierView,minView][h.k](h)
    if(h.mode==='proof')return ['The customs appeal · load 12 on each side.','The pilot’s appeal · win against Old Oyster.','The salt widow’s appeal · make Evie fold her 6.'][h.k]+'\n'+table
    if(h.mode==='record')return 'Replay · best '+signed(f.files[h.k].best)+' units. '+(h.k===2?'Opponent holds '+h.foe+'.':h.k===0?'Draw order · '+h.deck.join(' ')+'.':'')+'\n'+table
    return table
  }
  if(f.page==='wash')return laundry
  if(f.page==='staff')return 'In the galley the senior dealers share a pot of crab and take turns telling you how they wound up on the Axle. Lessons cost nothing. Come back for another go if you miss.\n\n'+brief.map((t,i)=>f.trained[i]?['Brick opens the hopper window for you.','Liv calls out the reply before you move.','Inge signals across the table and explains her odds.'][i]:t).join('\n\n')
  if(f.page==='bet')return games[f.k]+' · '+pitches[f.k]+' All quoted returns include the stake.'+(f.k===1?' Higher stakes bring stronger opponents.':'')+'\nPaid wins here · '+f.wins[f.k]+'.'
  if(f.page==='floor')return 'You have '+c.count('coin')+' coin. Net at the tables '+signed(f.net)+' · best hand '+signed(f.best)+'. Each hand takes an hour. You can leave at any time and resume where you stopped.'+(f.played.length<2?'\n\nVale needs a night manager. Finish a hand at two different tables for an invitation. Practice counts.':'')
}
export function page(c,name,log){
  c.f.page=name
  c.log(log)
}
export function back(c,add){
  add('floor','Return to the tables',{hours:0,group:'Loose Axle'},()=>page(c,'floor','You step back into the warmth of the gaming room.'))
}
export function tableActions(c,add){
  const f=c.f,h=f.hand
  if(h){
    ;[keelPlay,pierPlay,minPlay][h.k](c,add)
    if(h.k!==2)add('quit','Concede this hand',{hours:0,hint:h.buy?'Lose the stake.':'Score a loss.'},()=>settle(c,0,'You lay a hand across the table.'))
    return
  }
  if(f.page==='wash'){
    wash(c,add)
    back(c,add)
    return
  }
  if(f.page==='staff'){
    for(const [k,d] of dealers.entries())if(!f.trained[k]){
      add('lesson'+k,['Balance Brick’s scow','Fight Liv’s last battle','Read Inge’s washing'][k],{hint:['Learn to see the next weight.','See the reply to every move.','Get an extra clue and read the odds.'][k]},()=>{
        if(k===2)page(c,'wash','Inge walks you out onto the balcony.')
        else start(c,k,0,'lesson')
      })
    }
    add('work','Wait tables for 3 coin',{hours:3,hint:'No stakes required.'},()=>{
      c.give('coin',3)
      c.log(c.pick(['Your first customer sends the oysters back. The cook opens the shells a little wider. Your first customer is delighted.','A boy from the yard tries to pay with a racing wheel. You sit him down and teach him to split his tips into three piles.','You find a lady asleep in the cloakroom. When her husband comes asking after her, you direct him out to the prow.']))
    })
    back(c,add)
    return
  }
  if(f.page==='bet'){
    for(const buy of [0,1,3,8])add('bet'+buy,buy?'Stake '+buy+' coin':'Practise for free',{cost:{coin:buy},hint:f.k===1?[0,1].includes(buy)?'Pip looks only one turn ahead.':buy===3?'Sister Croft reads three moves ahead.':'Old Oyster sees to the end.':''},()=>start(c,f.k,buy))
    back(c,add)
    return
  }
  for(const [k,t] of games.entries())add('game'+k,t,{hours:0,hint:pitches[k]},()=>{
    f.k=k;page(c,'bet',dealers[k]+' makes a space for you.')
  })
  add('staff','Visit the dealers’ galley',{hours:0,hint:'Free lessons or paid work waiting tables.'},()=>page(c,'staff','You take your shoes off to go down the companionway.'))
}

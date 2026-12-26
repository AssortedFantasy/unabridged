// f.wins indexed by course, f.cups counts completed victories.
// Tracks 0–3 open meetings, 4–6 and 7–10 points cups.
import {lofts,bells,bands,newWing,tracks,standing,fly,counts,card,table,preview,course,signal,rules,play} from './flight.mjs'
export const trophies=['Pea Cup','All Souls']
export const pars=[38,54,45,60]
export const openWins=f=>f.wins.slice(0,4).filter(Boolean).length
export const recordCount=f=>pars.filter((p,i)=>f.best[i]?.y>=p).length
export const bird=f=>f.pick<3?{...lofts[f.pick],song:f.ours[f.pick]}:f.coop[f.pick-3]
export const off=wing=>standing(wing).map((j,i)=>(i+1)+'. '+wing[j].name+' '+wing[j].y).join(' · ')
const badge=(f,k)=>f.best[k]?'Best '+f.best[k].y+' by '+f.best[k].name+' ('+signal(f.best[k].calls)+'). ':''
const cupLine=f=>{
  const t=f.tour
  return t?trophies[t.id]+' · '+(t.next-(t.id?6:3))+' of '+(t.id?4:3)+' · '+['Your loft',...tracks[t.next].field.map(i=>lofts[i].name)].map((n,i)=>n+' '+t.points[i]).join(' · ')+'. Points 5/3/1/0. Tie goes to your loft. Change birds freely.':''
}
const victory=[
  'A woman takes a sheet down and you find a row of children standing on the gutter behind it. They have watched the entire race through a mend.',
  'The soprano holds her last note until the bird lands. There is an argument at the gate over which of you deserves the flowers. You go halves.',
  'Two porters shoulder you and tip you into a vat of blue. For generations they have done this. For generations the dry cleaners have sponsored the Blue.',
  'A bathchair coasts down the hill with nobody in it. The old judge is standing up for you.'
]
const loss=[
  'Somebody goes a very long way out of their way to tell you it was the wind.',
  'A low whistle from the press gallery. Nobody asks your name this time.',
  'A dry pea in the bottom of the basket. Your pigeon chips it open and goes carefully through the halves for a grub.',
  'The landlady keeps the kettle on for the losers. Hot tea, cold stairs, a royal view of the lights.'
]
const points=[5,3,1,0]
export function raceInit(){
  return {race:null,tour:null,meet:0,starts:0,wins:Array(tracks.length).fill(0),best:Array(tracks.length).fill(null),
    cups:[0,0],pick:0,ours:lofts.slice(0,3).map(b=>b.song),coop:[],card:false,last:'',help:false}
}
export function racingScene(f) {
  const r=f.race
  if(!r)return [bird(f).name+' in the basket. '+card(bird(f))+'. Bell order is iron, copper, silver, gold.',
    f.tour?cupLine(f):openWins(f)+'/4 open races won · '+recordCount(f)+'/4 roof records · '+f.cups[0]+' Pea Cup · '+f.cups[1]+' All Souls.',
    f.last,f.help?rules:''].filter(Boolean).join('\n\n')
  const t=tracks[r.k], left=t.road.slice(r.calls.length), best=f.best[r.k]
  return [t.name+' · '+(r.calls.length+1)+'/'+t.road.length+' · '+course(left),
    table(r.wing)+(r.calls?'\nRung '+signal(r.calls)+'.':''),
    best?'Loft record '+best.y+' · '+signal(best.calls.slice(r.calls.length))+' to go.':'',
    f.card?r.wing.map(b=>b.name+' · '+card(b)).join('\n'):'',f.help?rules:''].filter(Boolean).join('\n\n')
}
function launch(c,k){
  const f=c.f,t=tracks[k]
  f.race={k,wing:[bird(f),...t.field.map(i=>i<3?{...lofts[i],name:'Little '+lofts[i].name}:lofts[i])].map(newWing),calls:''}
  f.card=false;f.help=!f.starts
  c.log(t.desc+'\n\nMoss pulls the wicker door. '+bird(f).name+' goes out feet first. All the open windows in the city begin to talk.')
}
function finish(c){
  const f=c.f,r=f.race,k=r.k,t=tracks[k],winner=r.wing[0],rank=standing(r.wing).indexOf(0)
  f.race=null;f.starts++;f.card=false;f.help=false
  let line=t.name+' · '+off(r.wing)+'. '
  if(!f.best[k]||f.best[k].y<winner.y){
    if(k<4&&winner.y>=pars[k]&&(f.best[k]?.y??0)<pars[k]){
      c.give('coin',6);line+='Roof record! 6 coin. '
    }
    f.best[k]={y:winner.y,calls:r.calls,name:winner.name,song:winner.song}
  }
  if(recordCount(f)===4&&!c.done('derby:roofs')){
    c.mark('roofs','Broke all four roof records');c.give('derbyClock')
    c.log('Moss unhooks his clock and puts it into your palm. “I shall carry a basket again. Just as far as the train.”')
  }
  if(!rank){
    f.wins[k]++
    const purse=(f.wins[k]===1?8:3)+(c.done('derby:grandstand')?2:0)
    c.give('coin',purse);c.xp('wild',f.wins[k]===1?2:1)
    line+=winner.name+' earns '+purse+' coin.'
    c.mark('first','Won a bell race over Twelve Towers')
    if(f.pick>=3){
      bird(f).wins++
      c.mark('young','Raised a winner on Oyster Street')
      if(bird(f).line>=2&&c.mark('dynasty','Raised three generations of winners')){
        c.give('derbyBand')
        c.log('Three champions in a line. Moss closes a red enamel ring round your smallest finger. It has room inside it for all three names.')
      }
    }
  }else if(f.starts===1)c.xp('wild')
  if(f.breadAt===f.starts){c.give('bread');f.breadAt+=2;line+=' Madge bakes a loaf.'}
  f.last=line
  c.log(line+'\n\n'+(rank?loss[(f.starts-1)%4]:victory[k%4]))
  if(f.starts===1)c.log('Moss, the timekeeper, puts a band of tarnished silver on the table. “We had one more finisher than we had starters. Come to the loft when you can.”')
  if(f.tour){
    const u=f.tour
    standing(r.wing).forEach((i,j)=>{u.points[i]+=points[j]})
    if(++u.next===(u.id?11:7)){
      const top=u.points.indexOf(Math.max(...u.points)),name=top?lofts[t.field[top-1]].name:'Your loft'
      f.last+=' '+trophies[u.id]+' · '+u.points.join(' / ')+'. '+name+' wins.'
      c.log(f.last.slice(line.length))
      if(!top){
        f.cups[u.id]++
        const prize=u.id?25:15
        c.give('coin',prize);c.xp('heart',2)
        c.log((u.id?'A girl in a long mourning dress empties a cupful of rings on the floor. Each has the name of somebody who died this year. Each has to be flown home. The champion gets first pick.':'A union of two thousand pea sorters has commissioned a tiny gold cup on the scale of a pigeon’s head. Inside, on a bed of cotton wool, a single flawless pea.')+' '+prize+' coin.')
        if(f.cups[u.id]===1){
          c.mark(u.id?'souls':'pea','Won the '+trophies[u.id])
          c.give(u.id?'derbySilks':'derbyCup')
        }
      }else c.log('The losing lofts have to sing. You know the first verse by heart now. There are seventeen more.')
      f.tour=null
    }else c.log(cupLine(f))
  }
}
export function racing(c,add){
  const f=c.f,r=f.race
  if(r){
    const t=tracks[r.k],left=t.road.slice(r.calls.length)
    counts(r.calls).forEach((n,i)=>{
      if(!n)return
      const next=fly(r.wing,left,i)
      add('ring'+i,bells[i]+' ×'+n+' · '+next[0].name+' to '+bands[next[0].h]+' ('+next[0].y+')',{group:'Ring one bell',hours:0,hint:preview(next)},()=>{
        r.calls+=i;r.wing=next
        c.log(bells[i]+'. '+preview(next)+'.')
        if(!left.slice(1))finish(c)
      })
    })
    if(r.calls)add('undo','Take back the last note',{group:'Score',hours:0,hint:'Rehearse freely until the final note.'},()=>{
      r.calls=r.calls.slice(0,-1)
      r.wing=play(r.wing.map(newWing),t.road,r.calls)
      c.log('Moss draws a wet thumb across the slate. “Once more from there.”')
    })
    add('cards',f.card?'Fold the form sheet':'Read all four responses per bird',{group:'Score',hours:0,hint:'Iron, copper, silver, gold.'},()=>{f.card=!f.card})
    add('restart','Call the birds back',{group:'Score',hours:0,hint:'Return to the board without a result. Cup points stand.'},()=>{
      f.race=null;f.help=false;c.log('Three shakes of the pea tin. The air over the racecourse clears.')
    })
  }else{
    const list=f.tour?[f.tour.next]:[0,1,2,3]
    for(const i of list){
      const t=tracks[i]
      add('heat'+i,t.name+(f.wins[i]?' ✓':'')+(i<4?' · record '+pars[i]:''),{group:'Race',hint:t.field.map(j=>(j<3?'Little ':'')+lofts[j].name).join(', ')+'. '+course(t.road)+'. '+badge(f,i)},()=>launch(c,i))
    }
    if(f.tour){
      add('drop','Withdraw from the cup',{group:'Series',hours:0,hint:'Lose these series points. Keep all prizes.'},()=>{
        f.tour=null;c.log('Moss crosses out the name of your street. He leaves you the chalk.')
      })
    }else for(const i of [0,1]){
      add('cup'+i,'Enter the '+trophies[i],{group:'Series',hours:0,hint:(i?4:3)+' races for '+(i?25:15)+' coin and a trophy. No fee.',
        disabled:i?!f.cups[0]?'Win the Pea Cup first.':'':openWins(f)<2?'Win two different open races.':''},()=>{
        f.tour={id:i,next:i?7:4,points:[0,0,0,0]};c.log(cupLine(f))
      })
    }
  }
  add('help',f.help?'Fold the rules':'Read the rules',{group:'Score',hours:0},()=>{f.help=!f.help})
}




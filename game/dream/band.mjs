// Mrs Batt's opera, independent of nested dream frames. f.band persists on
// leaving the stage. f.songs records premieres, f.halls records discoveries.
// dream:reed grants dreamReed, usable in wakingRun. The reciprocal guests
// read waking:taste, waking:rye and waking:down only when casting a new tour.
import {figure,keys,top,spell,object} from './thread.mjs'
import {cards,deck,rares,describe,label,shuffle,draw,play,preview,symbols} from './score.mjs'
import {forks,houses} from './tour.mjs'
import {lines,subtitle,speak,finishPortrait} from './portrait.mjs'

export const reed={
  name:'Reed of a borrowed minute',desc:'Play a finished opera as an extra law in a dream. Steal a beat in the races inside a stone knight’s glove.',
  slot:'tool',traits:{speech:1,focus:1},tags:'reed instrument'
}
const free={hours:0}
const first='A very small woman leans out of the eye of a needle. She casts a loop of thread over your ear. You hear the whole of an overture in the time it takes you to take offence.\n\n“That’s Marda, the manager,” says Mrs Batt. “I used to be in the business. Annet and I went down together to hear the smaller noises, ants running and such. I came back. Annet kept going.”\n\nThere’s a last concert to put on before the house wakes. Take the band down to Annet. The instrument you’re to conduct with is a single eyelash.'
const teacher='Each bar gives a hand of five and 3 breath. Play to reach the applause target before the last bar ends. Each requested image earns 2 extra applause. Cover blocks incoming noise at the bar line. Unused breath and cover normally vanish. Printed card noise goes straight through. At 12 noise the audience wakes.\n\nPatterns cross bar lines. Three different images draw a card. Two alike around a different middle restore 1 breath. Three alike play a chord. Rain removes 4 noise, gull gives a breath and draws 2, tooth adds 9 applause, door adds 6 cover and carries leftovers one bar.\n\nDraw at most eight cards in hand. Played cards rejoin the discards at the end of the bar. The discards shuffle back in when the pile empties. At each stop add a card, cut one or rest. Keep your deck on a failed show and retry in a quieter hall.'
const bandmates={
  river:['Marda, conductor','thunder','Start each show with 3 cover.'],
  ice:['Mrs Batt, tambourine','wash','First card in each bar adds 1 applause.'],
  blind:['The children’s company','loft','Begin every bar with an extra card.'],
  hush:['Hush, pocket cornet','trick','Hold one card between bars. Swap it into any hand.'],
  catcher:['Rye, gloved cymbals','rye','See the top three cards. Once per bar put the top one on the bottom.'],
  brim:['The thirteenth knight','hat','Both Hush’s pocket and Rye’s foresight.']
}
const canPocket=b=>b.cast==='hush'||b.cast==='brim'
const canRead=b=>b.cast==='catcher'||b.cast==='brim'
const request=b=>houses[b.site].ask[b.bar]
const sound=b=>+houses[b.site].din[b.bar]+(b.hard?2:0)
const danger=b=>b.lock?0:Math.max(0,sound(b)-b.cover)
const goal=b=>houses[b.site].goal+(b.hard?9:0)
const won=b=>b.score>=goal(b)&&(b.site!=='life'||b.parts.length===4)
const bill=b=>b.route.map(k=>houses[k].title).join(' → ')
const chosen=c=>Object.values(c.f.days).filter(x=>cards[x])
const cardList=a=>a.map(x=>cards[x].name).join(' · ')||'empty'
function begin(c,key,hard){
  const f=c.f
  const stock=deck.concat(bandmates[key][1],chosen(c))
  f.band={cast:key,hard,stock,route:[],noise:0,trips:0,page:'road',score:0,total:0}
  c.log('In a little cut-glass jar the tickets rattle. You have '+stock.length+' cards including '+cards[bandmates[key][1]].name+'. '+bandmates[key][2])
}
function deal(c,b){
  b.breath=b.site==='cells'?2:3
  b.lock=false;b.bank=false;b.door=false;b.peek=false;b.pocketing=false;b.cut=false
  if(b.site==='R'&&b.bar===1)b.noise+=2
  draw(c,b,(b.site==='wool'?4:5)+(b.cast==='blind'?1:0)+b.next)
  b.next=0
}
function concert(c,id){
  const b=c.f.band,t=houses[id]
  if(id==='life'){b.lines={...lines(c)};b.parts=[];b.prompted=false}
  Object.assign(b,{site:id,page:'show',bar:0,score:0,cover:b.cast==='river'?3:0,
    trace:'',chord:'',bank:false,next:0,used:[],discard:[],pile:shuffle(c,b.stock),hand:[],pocket:''})
  deal(c,b)
  c.log(t.intro+(t.law?'\n\n'+t.law:''))
}
const prizes={
  basin:'A second copy of the drops in the bath. The stagehands bottle one for you.',
  wool:'The flock has settled in your hair. It comes away in one long feather.',
  ink:'The little white point of a tooth sticks out of the final full stop.',
  nail:'A stagehand has folded one of the tiny ladders into a bright iron pin.'
}
function premiere(c,b){
  const f=c.f,id=b.site,t=houses[id]
  const first=!f.songs[id]
  f.songs[id]=Math.max(f.songs[id]||0,b.total)
  if(first){
    c.xp('heart',2);c.give('coin',6)
    c.mark('opera'+id,t.title)
    c.log('Annet presses six real coins into the palm of your hand. A tiny version of this show will fit into the reed. Use it in an ordinary night to hold “'+spell(id)+'” alongside the other laws.')
  }
  if(b.hard&&!b.trips&&!f.encore){
    f.encore=true;c.give('dreamBaton');c.mark('baton','Conducted a hard bill without waking the house')
    c.log('Marda presents you with the eyelash in a little silver case. In it an entire performance can be held upside down.')
  }
  if(Object.keys(f.songs).length===4&&!f.allShows){
    f.allShows=true;c.mark('seasons','A year of operas under a single thumb')
    c.log('Rain, flight, sugar, the country. Mrs Batt writes the seasons into her little almanac while you are watching. Where she always used to put a cross for the anniversary she now puts a small sketch of a hat with a person under it.\n\n“I’ve booked myself into her life,” she says. “I go back in the spring.” You can play the broken laws too.')
  }
  c.log('The company comes up through the eye of the needle in single file. '+b.total+' applause over the tour, '+b.trips+' retries.')
  f.lastBill=bill(b);f.band=null
}
function stop(c,b){
  const f=c.f,id=b.site,t=houses[id]
  if(b.noise>=12||!won(b)){
    b.trips++;b.page='retry';b.noise=0
    c.log((b.score<goal(b)&&b.bar>=t.ask.length?'You reach the end of the score to a thin smattering of applause.':'Far above you a vast eyelid opens. The usher makes a grab for the orchestra.')+'\n\nThe company can begin this show again in a quiet house. Your deck and earlier concerts are safe.')
    return
  }
  b.total+=b.score;b.route.push(id)
  c.log(t.end+'\n\n'+b.score+' applause. '+b.noise+' noise carries to the next house.')
  if(id==='life'){finishPortrait(c,b);return}
  if(!f.halls[id]){
    f.halls[id]=true
    if(id==='hem'){
      c.give('dreamReed');c.mark('reed','Led the little band over Mrs Batt’s thumb');c.xp('lore')
      c.log('Marda cuts a reed from the corner of a page. One borrowed minute. “Each ending you can play will let you keep its law in the other nights. Or put your big mouth on it in the chase at Saint Orra’s.”')
    }
    if(prizes[id]){
      c.give(object[keys[Object.keys(prizes).indexOf(id)]]);c.log(prizes[id])
    }
  }
  if(keys.includes(id)){premiere(c,b);return}
  b.page='draft'
  b.offers=shuffle(c,rares).slice(0,3)
  b.cut=false
}
function bar(c,b){
  const t=houses[b.site],hit=danger(b)
  b.noise+=hit
  const left=Math.max(0,b.cover-sound(b))
  if(b.site==='basin')b.score+=left
  b.cover=b.bank?left:0
  b.bar++
  c.log('The bar closes. '+hit+' noise gets through.'+(b.site==='basin'?' The baths return '+left+' applause.':''))
  if(b.noise>=12||b.bar>=t.ask.length||won(b)){stop(c,b);return}
  if(b.site==='ink'&&b.used.length)c.log(cards[b.used.pop()].name+' vanishes down a drain in the writing.')
  b.discard.push(...b.used.splice(0))
  if(b.site!=='D')b.discard.push(...b.hand.splice(0))
  deal(c,b)
  if(b.noise>=12)stop(c,b)
}
function tap(c,b,i){
  const result=play(b,i,request(b))
  draw(c,b,result.pull)
  c.log(result.text)
  if(b.noise>=12||won(b))stop(c,b)
}
function show(c,add,b){
  const {hand}=b
  if(!b.pocketing){
    for(const [i,id] of hand.entries()){
      const a=cards[id]
      add('note'+i,(i+1)+'. '+label(a),{...free,group:'Play a card',hint:preview(b,i,request(b)),disabled:a.cost>b.breath?'Out of breath':''},()=>tap(c,b,i))
    }
    const waiting=b.site==='life'&&b.parts.length<=b.bar
    if(waiting)speak(c,add,b,()=>{if(won(b))stop(c,b)})
    add('line','End bar · +'+danger(b)+' noise',{...free,disabled:waiting?'Speak a line first.':'',hint:'Discard and draw a new hand. Check the local rule first.'},()=>bar(c,b))
    if(waiting&&(b.noise>=10||b.prompted))add('abortVerse','Give up this performance',{...free,hint:'Keep the company and retry from the first line.'},()=>{
      b.noise=12;stop(c,b)
    })
  }
  if(canPocket(b)){
    add('pocket',b.pocketing?'Return to the score':'Hush’s pocket',{...free,hint:'Store or exchange one card without spending breath. Empty it before the show ends.'},()=>{
      b.pocketing=!b.pocketing;c.log(b.pocket?'In the lining, '+cards[b.pocket].name+'.':'He turns his empty pocket inside out.')
    })
    if(b.pocketing){
      if(b.pocket&&b.hand.length<8)add('bring','Bring back '+cards[b.pocket].name,free,()=>{
        b.hand.push(b.pocket);b.pocket='';b.pocketing=false;c.log('Something slips out of a cuff and returns to the score.')
      })
      for(const [i,id] of b.hand.entries())add('stash'+i,(i+1)+'. Pocket '+cards[id].name,{...free,group:'Hide one card'},()=>{
        if(b.pocket)b.hand[i]=b.pocket
        else b.hand.splice(i,1)
        b.pocket=id;b.pocketing=false;c.log(cards[id].name+' is in the lining now.')
      })
    }
  }
  if(canRead(b)&&!b.peek&&b.pile.length>1)add('bottom','Bury '+cards[b.pile.at(-1)].name,{...free,hint:'Once each bar, put the next draw on the bottom.'},()=>{
    b.peek=true;b.pile.unshift(b.pile.pop());c.log('An error in the running order is set right.')
  })
}
function draft(c,add,b){
  if(!b.cut){
    for(const [i,id] of b.offers.entries()){
      const a=cards[id]
      add('newCard'+i,label(a),{...free,group:'Take one card',hint:describe(a)},()=>{
        b.stock.push(id);b.page='road';c.log('You find a place in the score for '+a.name+'.')
      })
    }
    add('quiet','Take a quiet interval',{...free,hint:'Clear all noise. Pass up the new cards.'},()=>{
      b.noise=0;b.page='road';c.log('The band takes tea out of a single spoon.')
    })
  }
  add('cut',b.cut?'Return to the offers':'Cut a card instead',free,()=>{
    b.cut=!b.cut;c.log(b.cut?'Marda brings out a small pair of scissors.':'She puts the scissors away.')
  })
  if(b.cut)for(const [i,id] of [...new Set(b.stock)].entries()){
    add('trim'+id,label(cards[id]),{...free,group:'Cut · '+(1+Math.floor(i/7)),hint:describe(cards[id])},()=>{
      b.stock.splice(b.stock.indexOf(id),1);b.page='road';c.log('You strike out one '+cards[id].name+'.')
    })
  }
}
export function stage(c){
  const f=c.f,b=f.band
  if(!b)return (f.lastBill?'Last tour · '+f.lastBill:'Pick a bandleader. Take a company of musicians through five concerts in the minute before Mrs Batt wakes.')+
    '\n\nPremieres · '+keys.map(k=>figure[k]+' '+(f.songs[k]||'—')).join(' · ')+(chosen(c).length?'\n\nFrom the waking world · '+cardList(chosen(c)):'')
  const line=(b.site==='life'?'Encore':'Concert '+(b.route.length+1)+'/5')+' · '+bandmates[b.cast][0]+(b.hard?' · Hard bill':'')+' · '+b.stock.length+' cards · '+b.noise+'/12 noise'
  if(b.page==='show'){
    const t=houses[b.site],i=b.bar
    return [t.title+' · Bar '+(i+1)+'/'+t.ask.length+' · '+b.score+'/'+goal(b)+' applause',
      b.breath+' breath · '+b.cover+' cover'+(b.bank?' banked':'')+' · '+b.noise+'/12 noise · '+(b.lock?'Gates locked':sound(b)+' incoming')+' · +'+danger(b)+' at bar line',
      'Request · '+figure[request(b)]+' (+'+(b.site==='cells'?5:2)+') · Played · '+(symbols(b.trace)||'—')+' · Draw '+b.pile.length+' · Discard '+b.discard.length,
      t.law,b.site==='life'?subtitle(b):'',canPocket(b)?'Pocket · '+(b.pocket?cards[b.pocket].name:'empty'):'',canRead(b)?'Next · '+cardList(b.pile.slice(-3).reverse()):'',
      i===0&&!b.used.length?'Hit the applause target before noise reaches 12. Cover stops incoming noise only. Read the score for patterns.':''
    ].filter(Boolean).join('\n\n')
  }
  if(b.page==='draft')return line+'\n\nBefore the next concert, add one card, cut one, or clear all noise.'
  if(b.page==='retry')return line+'\n\nTry '+houses[b.site].title+' again. No penalty beyond the lost chance of a perfect tour.'
  return line+'\n\n'+(bill(b)||'First stop, the thumb.')+'\n\n'+(b.route.length===4?'Pick a premiere. A win lets the reed hold this image as a law.':'Choose a hall. Noise carries over, cover does not.')
}
export function invite(c,add){
  const f=c.f
  if(f.nights.length||!f.price&&!f.dawn&&!c.done('waking:taste'))return
  if(f.halls.hem&&!c.has('dreamReed'))add('mendReed','Carve a new reed',{group:'Mrs Batt',cost:{wood:1}},()=>{
    c.give('dreamReed');c.log('The first note comes out a whisper. By the third there are twelve people in the room asking what time the show starts.')
  })
  add('needle',f.band?'Return to the miniature band':'Hear the band inside the needle',{...free,group:'Mrs Batt',hint:'Lead an opera company down to the little country on her thumb.'},()=>{
    c.move('dreamStage');c.log(f.seenBand?'You put your ear to the loop of thread. The overture has already begun.':first)
    f.seenBand=true
  })
}
export function band(c,add){
  const f=c.f,b=f.band
  if(!b){
    if(c.done('waking:down')&&f.halls.hem&&lines(c)){
      add('self','Stage the diary in the hat',{hours:1,group:'A personal encore',hint:'One performance, four lines drawn from your own adventures. '+(f.spoken?.length||0)+'/8 parts heard.'},()=>{
        begin(c,'brim',false);concert(c,'life')
      })
    }
    const guests=['river','ice','blind']
    if(c.done('waking:taste'))guests.push('hush')
    if(c.done('waking:rye'))guests.push('catcher')
    if(c.done('waking:down'))guests.push('brim')
    for(const k of guests){
      const [name,id,desc]=bandmates[k]
      add('cast'+k,name,{...free,group:'Choose a band',hint:desc+' '+cards[id].name+' · '+describe(cards[id])},()=>begin(c,k,!!f.hardBill))
    }
    if(f.lastBill)add('bill',f.hardBill?'Return to the usual bill':'Book a hard bill',{...free,hint:'Add 9 to targets and 2 to all bar line noise. Finish without retries for a gift.'},()=>{
      f.hardBill=!f.hardBill;c.log(f.hardBill?'Every ticket gone, including the seats behind the columns.':'The extra chairs go home.')
    })
  }else{
    if(b.page==='show')show(c,add,b)
    if(b.page==='draft')draft(c,add,b)
    if(b.page==='road'||b.page==='retry'){
      for(const id of b.page==='retry'?[b.site]:forks[b.route.length]){
        const t=houses[id]
        add('hall'+id,t.title,{hours:1,group:'On the road',hint:(t.goal+(b.hard?9:0))+' applause · '+t.ask.length+' bars · '+(t.law||'Usual rules.')},()=>concert(c,id))
      }
    }
    add('parts','Inspect the company',{...free,group:'Conductor'},()=>{
      c.log(bandmates[b.cast][2]+'\n\n'+[...new Set(b.stock)].map(id=>b.stock.filter(x=>x===id).length+' × '+label(cards[id])+' · '+describe(cards[id])).join('\n'))
    })
    if(b.page!=='show')add('foldBill','Disband this company',{...free,group:'Conductor',hint:'End this tour. Keep completed shows, discoveries and souvenirs.'},()=>{
      f.band=null;c.log('You fold up the stands and count heads. Everybody home.')
    })
  }
  add('readScore','Read the score',{...free,group:'Conductor',hint:'Card play, patterns, noise and cover.'},()=>c.log(teacher))
  if(f.booklet&&c.items.wakingHat)add('lemons','Stage door to the lemon stall',{group:'Conductor',hint:'Pause any tour. Return from the same stall.'},()=>{
    c.move('wakingStall');c.log('Mrs Batt catches the hem of your coat in the needle as you go. The other end of the stitch is in a little lemon cart.')
  })
  add('backstage','Climb back through the needle',{...free,group:'Conductor',hint:'Pause the tour exactly here.'},()=>{
    c.move('dmHouse');c.log('A dry snap of thread and the smell of warm milk.')
  })
}
export function reprise(c,add){
  const f=c.f
  if(!c.has('dreamReed')||!top(f)||f.nights[0].refrain||!Object.keys(f.songs).length)return
  for(const k of Object.keys(f.songs))for(const law of f.allShows?[k,k.toLowerCase()]:[k]){
    add('reprise'+law,'Play '+spell(law),{...free,group:'Reed of a borrowed minute',hint:'Extra law for this whole night. One performance until you wake.'},()=>{
      f.nights[0].refrain=law;c.log('The string inside the reed tightens. The miniature band comes marching through. '+spell(law)+' holds until morning.')
    })
  }
}

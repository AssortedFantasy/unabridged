import {has,list,merge,missing,unit} from './face.mjs'
import {dispatch,trades} from './works.mjs'

export const stockItems={
  quarryBlack:{name:'Heel of walking trap',tags:'stone rock basalt black block',value:3,desc:'A black block off the Fold. It takes three people to lift, unless you can get behind it and whistle.'},
  quarryRed:{name:'Barrow grit',tags:'stone rock sandstone red block',value:3,desc:'A red sandstone full of points. The scouts sharpen their knives on it.'},
  quarryWhite:{name:'Wind chalk',tags:'stone rock chalk white block',value:3,desc:'Cut face as white as a bare shoulder. You can write on slate with the corners.'},
  quarryGravel:{name:'Sack of quarry chips',tags:'stone gravel gray',value:1,desc:'A whole heap of chippings worn small by the walk over the fell.'},
  quarryHooks:{name:'Twin kerf hooks',tags:'iron tool',slot:'hand',value:19,traits:{haul:2,dig:2},desc:'One in each hand. Hook into any crack a saw has opened and pull evenly.'},
  quarrySmock:{name:'Twelve-pocket smock',tags:'cloth garment',slot:'body',value:16,traits:{craft:1,focus:2},desc:'Pockets sewn in the order of a day’s work, from the stop watch to the supper spoon.'},
}

const gears={
  chain:['Fit a double chain','Raise capacity from 6 to 24 squares. Even a single white face can come up whole.',{B6:1,R6:1},'stoneSteel'],
  drum:['Build the long drum','Queue 18 cuts instead of 6.',{C4:2,B4:1},'stoneWirecoil'],
  wire:['String the saws with grit','Two more lengths an hour.',{R2:5,C2:2},'stoneOlivine'],
  capstan:['Sink a walking capstan','Two more lifts an hour.',{B4:2,R4:2},'stoneLintel'],
}
export const initialYard={awards:[],meeting:0,terms:''}
const medals={
  first:['Pebble race',f=>f.small>0,'Divide a face into twelve separate two-square bars without a single chip.','quarrySmock','You slide your hands into the first two pockets. They are exactly the right distance apart for a length of sill.'],
  star:['Sailor’s Knot',f=>f.fine>0,'Work the star bed in six or fewer pieces with no chips.','quarryHooks','“I’ll have you know,” says Ivy, “I once hung off a church by those two hooks.” She declines to say which end of the church.'],
  all:['Founding customers',f=>Object.keys(f.shipped).length===8,'Ship at least once to each of the eight buyers.',null,'They build you a stone table with eight different legs. Everybody brings food to the first dinner. Someone has put a folded note under the short leg. It is a deed to the works.'],
  turn:['Box the compass',f=>f.matched>=3,'Cut three clean turned faces by following the seam on the line.',null,'Ivy taps an empty glass with the shackle pin. When the crew goes quiet she asks them for a toast to whichever part of the world is currently at the top.']
}
const pay=(f,need)=>merge(f.bins,need,-1)
const due=(f,need)=>has(f.bins,need)?'':'Short '+list(missing(f.bins,need))
const exportables={B:'quarryBlack',R:'quarryRed',C:'quarryWhite',f:'quarryGravel'}
export function yardText(c){
  const f=c.f
  const text={
    trade:'Buyers take complete loads from the yard. Profit is net of wages. The till holds '+f.till+' coin. '+(f.foreman?'Standing delivery · '+(trades[f.foreman]?.name||'highest paying customer')+'.':'No standing delivery.'),
    store:'Only goods taken out of the yard go into your pack. Ease of carriage costs the special shape. Four setts or one larger piece make a dressed block. A sack holds twelve chips.',
    shop:'Fit new machinery to future orders. Ivy takes stone from the bins, or fittings from the Stone Register if you have them. Already fitted · '+(f.gears.map(id=>({chain:'double chain',wire:'grit wire',capstan:'walking capstan',drum:'long drum',club:'extra hands'})[id]).join(', ')||'none')+'.',
    race:'The dinner committee keeps the books. '+f.total+' faces · '+f.clean+' clean · '+f.matched+' clean turned · '+Object.keys(f.shipped).length+'/8 customers.',
    auto:'The clerk will try one delivery after each cut, including hand cuts. A delivery consumes stock before the next order checks its limit. Profit stays in the till.',
    limit:'These are conditions on future orders only. For instance, put the waterworks limit on six cuts at the Fold. If enough drums accumulate for a sale, the remaining cuts are skipped.',
    crew:'The working agreement survives a change of shifts. '+(f.terms==='club'?'The extra pair of hands work under a share agreement.':f.terms==='teach'?'Ivy keeps an open teaching bench.':'Ivy and Moss are reading petitions at the weigh house.'),
  }
  return text[f.menu]+'\n\nYard stock · '+list(f.bins)+'.'
}
export function yard(c,add){
  const f=c.f
  const menu=(id,label,hint,fn,group='Orders',disabled='')=>add(id,label,{hint,hours:0,group,disabled},fn)
  if(f.menu==='trade'){
    if(f.till)menu('collect','Pocket '+f.till+' coin','Empty the till.',()=>{
      c.give('coin',f.till);f.till=0;c.log('Ivy counts it into your hat, and counts it again to make sure.');c.mark('sold','Earned a quarry dividend')
    })
    for(const [id,d] of Object.entries(trades)){
      const n=Math.min(...Object.entries(d.need).map(([k,amount])=>Math.floor((f.bins[k]||0)/amount)))
      for(const count of new Set([1,Math.max(1,n)])){
        const need=merge({},d.need,count)
        menu('sell'+id+(count>1?'all':''),d.name+(count>1?' × '+count:'')+' · '+(d.fee*count)+' coin',list(need)+'. Sent so far · '+(f.shipped[id]||0)+'.',()=>{
          if(count===1)dispatch(f,id)
          else {pay(f,need);f.loads+=count;f.shipped[id]=(f.shipped[id]||0)+count;f.till+=count*d.fee}
          c.log('The last cart rattles over the cattle grid. '+(count*d.fee)+' coin in the till.');c.xp('guile',1)
        },count===1?'Freight book':'Whole lots',due(f,need))
      }
    }
  }
  if(f.menu==='store'){
    for(const [k,n] of Object.entries(f.bins)){
      if(!n)continue
      const rate=k==='fill'?12:k[1]==='1'?4:1,item=exportables[k[0]],count=Math.floor(n/rate)
      menu('bag'+k,'Pack '+unit(k,n-n%rate||n),count+' × '+c.item(item).name+'. Leave any remainder in the bin.',()=>{
        f.bins[k]-=count*rate;c.give(item,count);c.log('The carter helps you balance the load. '+count+' × '+c.item(item).name+'.')
      },k==='fill'?'Chippings':'Pack '+k[0]+' stone',count?'':'Need '+unit(k,rate))
    }
  }
  if(f.menu==='shop'){
    for(const [key,[label,detail,need,alt]] of Object.entries(gears)){
      if(f.gears.includes(key))continue
      const install=()=>{f.gears.push(key);c.log('The first crew stay on to try it out. '+detail);c.xp('craft',2)}
      add('fit'+key,label,{hours:2,group:'Improve the works',hint:list(need)+'. '+detail,disabled:due(f,need)},()=>{pay(f,need);install()})
      if(c.state.bag[alt])add('use'+key,label+' with '+c.item(alt).name,{cost:{[alt]:1},group:'Register fittings',hint:detail},install)
    }
  }
  if(f.menu==='race'){
    for(const [id,[name,test,req,item,story]] of Object.entries(medals)){
      if(f.awards.includes(id))continue
      add('prize'+id,name,{group:'Dinner prizes',hint:req+' Earn '+(item?c.item(item).name:id==='all'?'25 coin':'12 coin')+'.',disabled:test(f)?'':'Still to do'},()=>{
        f.awards.push(id);c.give(item||'coin',item?1:id==='all'?25:12);c.log(story);c.mark(id,name+' at the Cutaway')
      })
    }
  }
  if(f.menu==='crew')council(c,add)
}
function council(c,add){
  const f=c.f
  if(!f.meeting){
    add('chairs','Pull up a stone',{hours:0,group:'Roll call',hint:'Three loads bring the first deputation.',disabled:f.loads<3?'Ship three loads.':''},()=>{
      f.meeting=1
      c.log('Moss sits on the door sill with the wage book. “My sister’s children want to work at the saws. Everybody’s children do. We meet to vote every time a place opens, and there’s never enough places.”\n\nIvy can see two ways forward. Keep an open bench where anyone can learn the trade, or give the new crew seats on the board. You can try both, she says, but give them a chance to get their coats off first.')
    })
    return
  }
  for(const [id,label,hint] of [
    ['club','Seat the sling crew','Hire two extra slingers to every new order. Each change of terms requires one black and one chalk pier.'],
    ['teach','Open a school bench','Each new load pays into a teaching fund. Five loads buy two lessons or one iron.']
  ]){
    if(id===f.terms)continue
    const need=f.terms?{C4:1,B4:1}:{}
    add('terms'+id,label,{hours:2,group:'Roll call',hint:hint+(f.terms?' New bench · '+list(need)+'.':''),disabled:due(f,need)},()=>{
      pay(f,need)
      f.gears=f.gears.filter(key=>key!=='club')
      f.terms=id
      if(id==='club')f.gears.push('club')
      f.meeting=f.loads
      c.log(id==='club'?'They leave the chairs out after the meeting. Now and then you catch a slinger sitting down in one just to see how it feels.':'Moss’s sister comes with the children on the first morning. By the end of the week she can sharpen a blade in her sleep.')
    })
  }
  if(f.terms==='teach'){
    const n=f.loads-f.meeting
    for(const [id,label] of [['iron','Borrow the school forge'],['craft','Teach ashlar cutting'],['heart','Teach the lost signs']]){
      add('school'+id,label,{group:'Bench fund',hint:n+' loads in the fund. Spend five for '+(id==='iron'?'one iron.':'two '+id+' experience.'),disabled:n<5?'Make five deliveries.':''},()=>{
        f.meeting+=5
        if(id==='iron')c.give('iron')
        else c.xp(id,2)
        c.log(id==='heart'?'Those too old to hear the saws can still pass a message from the brake to the pub, hand to hand, all the way down the fell.':id==='craft'?'A neat row of cubes. The youngest has learned to put a bevel on.':'The children have filled a bucket with iron filings for the smelt.')
      })
    }
  }
}

import {card,suits} from './stock.mjs'
import {plates,paper,vows,costOf,stampId,printed} from './stamps.mjs'
import {name,face,desc} from './battle.mjs'
import {link,back} from './album.mjs'
const set=()=>({suit:'M',face:'smith',front:'M3',back:'G1',stock:'plain',condition:'free'})
export const studio=()=>({
  pattern:set(),index:0,chosen:0,open:[],editions:[],volumes:[],pressMode:false,
  groups:{},folio:0,trade:'plain',fans:0,profit:0,demoWins:0
})
export const active=f=>f.open.length?f.open:f.deck
export const sample=f=>stampId(f.pattern,1+f.editions.length)
export const owned=f=>[...f.editions,...f.album]
const money=f=>f.proofs+' proofs · '+f.editions.length+' original cards · '+f.volumes.length+' editions'
const short=x=>x.map(name).join(' · ')
export function flip(c,add,xs,draw){
  const f=c.f
  const begin=f.index*7
  xs.slice(begin,begin+7).forEach((x,i)=>draw(x,i+begin))
  for(const step of [-1,1]){
    const n=f.index+step
    if(n<0||n*7>=xs.length)continue
    add(step<0?'leafback':'leaffwd',(step<0?'Previous':'Next')+' leaf '+(n+1)+'/'+Math.ceil(xs.length/7),{hours:0,group:'Pages'},()=>{
      f.index=n;c.log('Leaf '+(1+n)+'.')
    })
  }
}
const budget=(c,f)=>2-Number(c.rank('craft')>=3)-Number(c.trait('focus')>=2)
function duplicate(f){
  const structure=k=>k.split('~',6).join('~')
  return f.editions.some(k=>structure(k)===structure(sample(f)))
}
// Ada fronts the first run of a new engraving. Merely rearranging album
// cards around the same design must not mint more free stock.
function firstRun(f){
  return active(f).some(id=>printed(id)&&!f.volumes.some(v=>v.cards.includes(id)))
}
function breakdown(f){
  const d=f.pattern,a=card(d.front),z=card(d.back)
  return 'Power 6 less '+costOf(a,'play')+' for '+(a?.name||'no boarding')+', less '+costOf(z,'wake')+' for '+(z?.name||'no Wake')+'. '+paper[d.stock][0]+' stock. Boarding discount '+Math.min(costOf(a,'play'),vows[d.condition][2])+'.'
}
export const note=(f,i)=>(f.volumes[i].title||'Edition '+(i+1))+' · '+f.volumes[i].cards.filter(printed).length+' designs · '+f.volumes[i].copies+' lots on hand'
const makeText=(id,hook)=>hook==='play'?card(id).text.split('Wake ·')[0].trim():card(id).text.split('Wake · ').at(-1)
export function editionScene(c){
  const f=c.f
  switch(f.screen){
    case 'studio':return money(f)+' · '+f.fans+' readers\n\nThe open tables allow your own designs. The standard twelve, portraits and cups keep their usual rules. Your open deck '+(f.open.length?'is separate.':'follows the standard deck until you edit it.')
    case 'block':case 'front':case 'wake':case 'portrait':case 'material':case 'condition':case 'stamp':{
      const id=sample(f)
      return face(id)+' · '+desc(id)+'\n\n'+breakdown(f)+' A condition gates the copied boarding effect only. Portrait and stock always apply.'+
        (f.screen==='block'?'\n'+money(f):'')
    }
    case 'open':return 'Open deck · '+active(f).filter(printed).length+' original cards. Choose a seat to replace. Filing a new edition preserves this exact list for distribution.'
    case 'replaceOpen':return 'Replace '+face(active(f)[f.chosen])+' with an original card or one of your album prints. Decks cannot repeat names.'
    case 'printings':return money(f)+'\n\nA lot is twelve copies of your filed deck. Deliver one to start or resupply a circle. The clubs play your exact list until you teach them a new edition.'
    case 'volume':return note(f,f.folio)+'\n\n'+short(f.volumes[f.folio].cards)+'\n\nMake a run from paper, cloth or wood. Use one ink or substitute, or pay the shop in proofs.'
    case 'runstock':return 'Choose stock for edition '+(1+f.folio)+'. The shop can make do with sawn wood. Cloth or paper gives an extra lot. Craft 4 gives another.'
    case 'runink':return 'Finish the print run on '+c.item(f.stockItem).name+'. Both materials are consumed together. A dyed or pigmented item may replace ink.'
  }
}
const mats={canvas:['cloth','textile','canvas'],foil:['metal','ore','foil'],reed:['reed','wood','bark','fiber'],lead:['stone','ore','rock']}
function options(c,tags,stock=[]){
  return [...new Set([...stock,...tags.flatMap(t=>c.tagged(t))])].filter(k=>c.has(k)&&!c.wears(k))
}
const papers=c=>options(c,['paper','cloth','canvas','wood'],['wood','cloth'])
const inks=c=>options(c,['pigment','dye','ink'],['ink'])
function buy(c,k){
  const f=c.f,book=f.volumes[f.folio]
  const quality=Number(c.item(f.stockItem).tags.some(t=>['cloth','paper','canvas'].includes(t))||f.stockItem==='cloth')
  const lots=2+quality+Number(c.rank('craft')>=4)+Number(c.done('stage:press')||c.done('press:issue'))
  book.copies+=lots;f.screen='volume'
  c.log('You put the last sheet to dry. '+lots+' lots from '+c.item(f.stockItem).name+' and '+c.item(k).name+'.')
  c.xp('craft')
}
function carve(c,add){
  const f=c.f,id=sample(f),cost=budget(c,f),key=f.pattern.stock
  const disabled=duplicate(f)?'Already engraved':card(id).p<0?'Power below zero. Cut a lighter effect or add a condition.':f.proofs<cost?'Need '+cost+' proofs':''
  const engrave=()=>{
    f.editions.push(id);f.proofs-=cost;f.screen='studio'
    c.mark('engraver','Engraved a new passenger for the Orr')
    c.log('A waistcoat pocket, a shoe and then the pupil of the left eye. Ada checks the last cut against her thumbnail. '+face(id)+' joins the open prints. Seat it in your open deck.')
    if(f.editions.length<=12)c.xp('craft')
  }
  if(key==='plain'){
    add('engrave','Engrave on rag · '+cost+' proofs',{disabled,hint:'Craft 3 and focus 2 save one proof each.'},engrave)
    return
  }
  const xs=options(c,mats[key],[{reed:'wood',foil:'ore',lead:'ore',canvas:'cloth'}[key]])
  if(!xs.length)add('stockMissing','No stock on hand',{disabled:'Bring unequipped '+mats[key].join(' or ')+'.',hours:0},()=>{})
  flip(c,add,xs,k=>add('engrave'+k,'Engrave on '+c.item(k).name+' · '+cost+' proofs',{group:'Consume one material',disabled,cost:{[k]:1}},engrave))
}
export function editionActions(c,add){
  const f=c.f,d=f.pattern
  const open=(k,label,hint='',screen=k,fn,group='Small press')=>link(c,add,k,label,hint,screen,()=>{f.index=0;fn?.()},group)
  const bench=()=>open('block','Return to the block')
  const up=()=>open('studio','Return to small press')
  function opt(k,label,hint,field,v){open('set'+k,label,hint,'block',()=>{d[field]=v})}
  switch(f.screen){
    case 'block':
      add('caption','Letter a name',{group:'Lettering',hours:0,input:{label:'Passenger name',initial:d.caption||'',limit:24},hint:'Blank uses the workshop title. A different name alone cannot duplicate a design.'},text=>{
        d.caption=text;c.log('The reversed letters line up on the stone. '+face(sample(f))+'.')
      })
      open('stamp','Suit · '+suits[d.suit])
      open('portrait','Portrait · '+plates[d.face][0],'New subjects appear as you travel.')
      open('front','Boarding · '+(d.front?name(d.front):'blank'),'Borrow one boarding effect from your album.')
      open('wake','Wake · '+(d.back?name(d.back):'blank'),'Borrow a sailing effect.')
      open('condition','Condition · '+vows[d.condition][0],'Earn printed power by limiting your boarding effect.')
      open('material','Stock · '+paper[d.stock][0],'Select a surface before engraving.')
      if(d.stock==='plain')carve(c,add)
      else open('make','Choose material to consume',budget(c,f)+' proofs plus stock.')
      up();return true
    case 'make':carve(c,add);bench();return true
    case 'stamp':
      for(const [k,title] of Object.entries(suits))opt(k,title,'','suit',k)
      bench();return true
    case 'portrait':
      flip(c,add,Object.entries(plates),([k,[title,text,,mark,lead]])=>{
        const open=!mark||c.done(mark)
        add('face'+k,title,{group:'Subjects',hours:0,hint:text,disabled:open?'':lead},()=>{
          d.face=k;f.screen='block';c.log(title+' sits for the print.')
        })
      })
      bench();return true
    case 'material':
      for(const [k,[label,hint,n]] of Object.entries(paper))opt(k,label,hint+(n>0?' Costs 1 power.':'')+(k==='plain'?'':' Uses '+mats[k].join(' or ')+'.'),'stock',k)
      bench();return true
    case 'condition':
      flip(c,add,Object.entries(vows),([k,[label,hint,n]])=>opt(k,label,hint+' Discount up to '+n+'.','condition',k))
      bench();return true
    case 'front':case 'wake':{
      const hook=f.screen==='front'?'play':'wake',field=hook==='play'?'front':'back'
      const xs=f.album.filter(id=>card(id)[hook])
      flip(c,add,xs,k=>opt(k,name(k)+' · '+costOf(card(k),hook)+' power',makeText(k,hook),field,k))
      opt('empty','Leave blank','Zero power cost.',field,'')
      bench();return true
    }
    case 'open':{
      const gift=firstRun(f)
      active(f).forEach((k,i)=>open('seat'+i,face(k),desc(k),'replaceOpen',()=>{f.chosen=i},i<6?'First six':'Second six'))
      if(f.open.length)open('restoreOpen','Reset to playing deck','Previous filed editions survive.','open',()=>{f.open=[]})
      add('file','File edition '+(f.volumes.length+1),{hours:0,group:'Small press',input:{label:'Title for this edition',initial:'Edition '+(f.volumes.length+1),limit:36},hint:(gift?'New design. One free lot of twelve decks.':'Include a never-filed original for a free lot or print your own run.')+' Archived lists cannot be changed.',disabled:
        !active(f).some(printed)?'Include an original card.':f.volumes.some(v=>JSON.stringify(v.cards.slice().sort())===JSON.stringify(active(f).slice().sort()))?'Already filed. Change a card.':''},title=>{
        f.volumes.push({cards:[...active(f)],copies:Number(gift),title});f.folio=f.volumes.length-1;f.screen='volume'
        c.log('Ada stitches the sample to the issue book. '+(gift?'She gives you twelve sets for the road and charges them to her own account.':'“I paid for that block the first time round.” She hands you the key to the press. Print a run with stock and ink or hire the shop.'))
        c.mark('edition','Filed an original deck at the Thimble')
      })
      up();return true
    }
    case 'replaceOpen':
      flip(c,add,owned(f).filter(k=>!active(f).includes(k)),(k,i)=>open('take'+i,face(k),desc(k),'open',()=>{
        f.open=active(f).slice();f.open[f.chosen]=k
      }))
      open('open','Keep this seat');return true
    case 'printings':
      flip(c,add,f.volumes,(v,i)=>open('issue'+i,note(f,i),v.cards.filter(printed).map(name).join(' · '),'volume',()=>{f.folio=i}))
      up();return true
    case 'volume':
      open('use','Make this my open deck','Overwrites the current open list.','open',()=>{f.open=f.volumes[f.folio].cards.slice()})
      open('runstock','Select paper and ink','Up to five lots per run.')
      add('rent','Hire the shop for 3 proofs',{hint:'Two extra lots.',disabled:f.proofs<3?'Need 3 proofs':''},()=>{
        f.proofs-=3;f.volumes[f.folio].copies+=2;c.log('The night shift prints two lots on old sermons. Turn them over and read a few words about thrift.')
      })
      open('printings','Other editions');up();return true
    case 'runstock':
      flip(c,add,papers(c),k=>open('paper'+k,c.item(k).name,'Select for printing.','runink',()=>{f.stockItem=k}))
      if(!papers(c).length)add('bring','Find stock',{hours:0,disabled:'Bring wood, cloth or paper.'},()=>{})
      open('volume','Cancel print run');return true
    case 'runink':
      flip(c,add,inks(c),k=>add('colour'+k,'Print with '+c.item(k).name,{group:'Printing',cost:k===f.stockItem?{[k]:2}:{[k]:1,[f.stockItem]:1}},()=>buy(c,k)))
      if(!inks(c).length)add('bring','Find ink',{hours:0,disabled:'Bring ink, dye or pigment.'},()=>{})
      open('volume','Cancel print run');return true
    default:return false
  }
}

// Six inheritable buds read from root to tip. Every child takes a prefix
// from the stock and a suffix from the scion. Parent trees always survive.
import {result,edges} from './plan.mjs'
export const cherryInit=()=>({cherry:0,trees:[],stock:'',scion:'',bud:'',ripe:'',apple:'',samples:[],graftName:''})
export const cherryItems={
  hearthPear:{name:'Knuckle pear',desc:'Best cut across the long axis. Each half is a perfect little fist.',tags:'food fruit medicine seed',value:5},
  hearthSpur:{name:'Red spur',desc:'A hollow branch with a thin lip of living tissue at the edge. Press it to a broken bone and it sings.',tags:'tool medicine wood',slot:'tool',traits:{wild:2,focus:2}},
  hearthHook:{name:'Orchard hook',desc:'Made to hang a basket, fasten a sleeve or peel a pear with one hand. Comes in several sizes.',tags:'tool metal',slot:'offhand',traits:{haul:2,craft:1,guard:1}}
}
const old={'101101':'Knucklebone','010010':'Silk purse','110001':'Kitchen crab'}
const demands={
  '100111':['Wort','“I miss the little finger most of all. The way it went out to balance the weight of a cup. Might I have one about that size?”','A little green finger curls round the handle. Wort has to put his other hand over his mouth to keep the tea in.'],
  '011100':['Dory','“A joint that can go round a corner. A wrist, if you like. Have you ever tried putting a pin in your hair with your teeth?”','Dory takes the pins out one by one and hands them to you. When her hair comes down it brushes the calves of her legs. “Forgot,” she says. “Forgot how long it was.”'],
  '111111':['Young Dick','“I’ve a very good hand. I’d like a spare in case. They have me at the saw now, and there was this other boy.”','The surgeon takes him to see the blade that morning. By the evening there is a guard over it and four men have asked to see the boy who thought of it.'],
  '000000':['Cherry','“Try this one on me. I was the other boy at the saw.” She works a loosened strand of wood out of her thumbnail. “Nearly everything takes on a young tree.”','Cherry takes off the hand she has worn for thirty years, for a minute. You see a perfect line of tiny buds on the inside. “All this time I thought I had to cut them off.”']
}
const titles=['100111','011100','111111','000000']
const glyph=s=>s.replaceAll('1','R').replaceAll('0','W')
const next=f=>titles.find(t=>!f.samples.includes(t))
const variants=f=>['101101','010010','110001',...f.trees]
const name=s=>(old[s]||'Graft')+' · '+glyph(s)
const needs=f=>f.cherry===1?'First order · '+glyph('100111'):next(f)?'Next patient · '+glyph(next(f)):'Every order filled.'
export function cherryGrow(c,lines){
  const f=c.f
  if(f.bud&&result(f,'c').work){
    f.ripe=f.bud;f.bud='';lines.push('Cherry has a ripe '+glyph(f.ripe)+' in the Glass. Visit her to pick it.')
  }
}
export function cherryText(c){
  const f=c.f
  if(!f.cherry)return 'Cherry is making a drawing of her hand. Each time she comes to a joint she draws a bud there instead.'
  if(f.cherry===2)return 'Wort can hold a cup again. He tells his sister, his sister tells the carrier and by teatime the line is five deep across the bridge. Cherry has time for one little clinic, or she can teach them all how to graft their own.'
  const s=next(f)
  return (s?needs(f)+' · '+demands[s][0]+'\n'+demands[s][1]:'Four grafts growing well. Cherry makes a pencil mark on the shed door at the height of the last one.')+
    '\n\nSix buds, red or white, read from the root up. Cut after any bud. Keep the bottom of the stock and the top of the scion. Both parents survive. Keep up to eight new trees.'+
    (f.bud?'\nSetting · '+glyph(f.bud)+'. Spend a day with Cherry working, or force the graft below.':
      f.ripe?'\nReady to pick · '+glyph(f.ripe):f.stock?'\nStock · '+name(f.stock)+(f.scion?'\nScion · '+name(f.scion):'\nChoose a scion.'):'\nChoose a stock.')
}
function pick(c){
  const f=c.f,s=f.ripe
  f.ripe=''
  if(!variants(f).includes(s)&&f.trees.length<8)f.trees.push(s)
  const n=edges(f.map.indexOf('C'))?2:1
  c.give('hearthPear',n)
  c.log('The seam has healed clean. '+n+' to keep from the branch of '+glyph(s)+'.')
  if(titles.includes(s)&&!f.samples.includes(s)){
    f.samples.push(s);c.log(demands[s][0]+' · '+demands[s][2]);c.xp('wild',2)
    if(s==='100111'&&f.cherry===1)f.cherry=2
    if(f.samples.length===4){c.mark('orchard','Four new kinds of hand');c.give('hearthSpur')}
  }
}
export function cherry(c,add){
  const f=c.f
  if(!f.cherry)return add('buds','Look closer at the drawing',{disabled:f.trust.c<1?'Trust 1':''},()=>{
    f.cherry=1;c.log('“Most surgeons know how to cut a hand off. It’s the putting one on that takes a little thought.” She leads you out to a pear tree. Five fingers uncurl in the morning light.')
  })
  if(f.cherry===2){
    for(const [id,label,hint,text] of [
      ['clinic','Pay house calls with Cherry','Use a pear to heal anywhere at home and grow extra herbs.',
        'All afternoon the hill moves under the feet of the waiting people. Cherry goes down the line with her bag, taking measurements and singing under her breath.'],
      ['teach','Put up a cutting bench','Receive an Orchard hook. Force new grafts without herbs.',
        'Cherry spends half an hour on the importance of a sharp knife. When she looks up, Wort is kneeling on the grass, gently explaining the whole thing to a girl with one ear.']
    ])add(id,label,{hours:2,hint},()=>{
      f.cherry=3;f.apple=id;c.mark('cherry','The surgeon’s orchard');if(id==='teach')c.give('hearthHook');c.log(text)
    })
    return
  }
  if(f.ripe)add('pick','Pick '+glyph(f.ripe),{hours:0,hint:'One pear, two if the Glass has an outside wall. '+(f.trees.length>=8?'Tree list full. Forget one before picking to save this variety.':'Keep the tree.')},()=>pick(c))
  else if(f.bud)add('force','Force the graft',{hours:2,cost:f.apple==='teach'?{}:{herb:1},hint:'Ripen now, without a day at home.'},()=>{
    f.ripe=f.bud;f.bud='';c.log('You make a tent out of a square of damp linen and wait for a little green point to come through.')
  })
  else if(f.stock&&f.scion){
    for(let i=1;i<6;i++){
      const s=f.stock.slice(0,i)+f.scion.slice(i)
      add('cut'+i,'Cut after '+i+' · '+glyph(s),{hint:demands[s]?'A match for '+demands[s][0]:variants(f).includes(s)?'More fruit of an existing kind.':'New tree.'},()=>{
        f.bud=s;f.stock='';f.scion='';c.log('Cherry binds the two cut faces with a strip of old shirt. You can feel the pulse through it.')
      })
    }
  }else variants(f).forEach((s,i)=>{
    if(s===f.stock)return
    const key=f.stock?'scion':'stock'
    add(key+i,(key==='stock'?'Root ':'Top ')+name(s),{group:old[s]?'Old orchard':'New trees',hours:0},()=>{f[key]=s;c.log('You mark '+glyph(s)+' for the '+key+'.')})
  })
  if(f.stock)add('clear','Choose the parents again',{hours:0},()=>{f.stock='';f.scion='';c.log('You wipe off the chalk marks.')})
  if(f.trees.length>=8)f.trees.forEach((s,i)=>{
    if(s===f.stock||s===f.scion)return
    add('forget'+i,'Forget '+glyph(s),{group:'Make space',hours:0,hint:'Keep any treatment already given.'},()=>{f.trees.splice(i,1);c.log('You send the little tree down to the school garden.')})
  })
}

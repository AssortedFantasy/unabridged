import {id,word,dyes,row,picks,pager,hand,study} from './book.mjs'
import {current,details,rolls,free} from './loom.mjs'

// Colour wheel. A second bath changes a ground or a stock of dye. Resist
// preserves the old ground beneath the print. Prints stay distinct from dips.
const pairs=[
  ['red','blue','purple'],['blue','yellow','green'],['red','yellow','rust'],
  ['red','rust','red'],['blue','green','blue'],['red','purple','purple'],
  ['brown','blue','black'],['brown','yellow','rust'],['green','yellow','green'],
  ['purple','yellow','brown'],['green','red','brown'],['blue','rust','black']
]
const motifs={
  solid:['Full bath','Cover the piece completely. Removes earlier patterns.'],
  stripe:['Lengthwise stripes','Bind long folds before dipping.'],
  check:['Cross checks','Tie off at equal distances in both directions.'],
  border:['Border','Turn the middle over a pole and dip the edges.'],
  leaf:['Leaf block','Print a branch in alternate half drops.'],
  diamond:['Diamond stamp','A square stamp set point up.'],
  wave:['Wavy resist','Paint a narrow river in resist paste.']
}
export function dyeInit(){return {pan:'',hue:'',baths:0,tonePage:0,mode:'solid',fix:false,tasted:[],favourite:null,tones:[],stencil:false}}
const mix=(a,b)=>{
  if(a==='natural'||a==='white'||a===b)return b
  if(b==='white')return a
  if(a==='black'||b==='black')return 'black'
  return pairs.find(([x,y])=>(a===x&&b===y)||(a===y&&b===x))?.[2]||'brown'
}
const extract=c=>[...new Set([...c.tagged('dye'),...c.tagged('pigment'),...c.tagged('tannin'),...c.tagged('bark'),...c.tagged('flower')])].filter(k=>!k.startsWith('clothInk')&&!c.item(k).slot)
const pigments=c=>Object.keys(dyes).filter(k=>c.has('clothInk'+word(k)))
function color(c,k) {
  const t=c.item(k).tags
  for(const col of Object.keys(dyes))if(t.includes(col))return col
  if(t.includes('flower'))return 'yellow'
  if(t.includes('root'))return 'red'
  if(t.includes('leaf'))return 'blue'
  if(t.includes('gray'))return 'black'
  if(t.includes('orange'))return 'rust'
  return 'brown'
}
function catalogue(c,add) {
  const f=c.f,act=row(add,'Colour cupboard')
  for(const k of ['red','blue','yellow','black','white','brown']) {
    const dye=id('Ink'+word(k))
    act('get'+k,'Buy '+dyes[k][0].toLowerCase(),k+' · enough for two lengths.',()=>{
      c.give(dye);c.log('A folded square of paper, a pinch of '+dyes[k][0].toLowerCase()+'. The seller taps the scale to show it hangs level.')
    },'',0,{coin:c.item(dye).value})
  }
  const p=picks(extract(c),f.tonePage),m=row(add,'Prepare your own')
  for(const k of p.entries) {
    const col=color(c,k),n=study(c)>=4?3:2
    m('grind'+k,'Grind '+c.item(k).name.toLowerCase(),n+' portions of '+col+'.',()=>{
      c.give(id('Ink'+word(col)),n)
      c.xp('lore',2)
      c.log('The first spoonful looks grey. Then you draw a streak of it across a white saucer. '+word(col)+', right to the edge.')
    },'',1,{[k]:1})
  }
  pager(c,m,'tonePage',p)
}
function pan(c,add) {
  const f=c.f,choose=row(add,'Dye pan')
  if(f.pan==='paint') {
    const list=pigments(c)
    for(const [i,col] of list.entries()) {
      const outcome=f.baths?mix(f.hue,col):col
      row(add,i<6?'Charge the kettle':'Compound colours')('ink'+col,(f.baths?'Add ':'Load ')+col,word(outcome)+' · two lengths.'+(f.baths?' Mix with remaining bath.':''),()=>{
        f.hue=outcome;f.baths=2;f.pan=''
        c.xp('lore')
        c.log('The test skein dries a little lighter than you expected. The bath will give '+f.hue+' on white cloth. Enough for two lengths.')
      },'',1,{[id('Ink'+word(col))]:1})
    }
    if(f.baths)choose('discard','Drain the kettle','Discard remaining colour.',()=>{
      f.baths=0;f.hue='';f.pan=''
      c.log('You run off the remains into the settlement jars and scrub out the kettle.')
    },'',0)
    return
  }
  if(f.pan==='mode') {
    for(const [k,[name,text]] of Object.entries(motifs)) {
      const block=['leaf','diamond'].includes(k)
      choose('pattern'+k,name,text+(k==='wave'?' Uses one starch paste.':''),()=>{
        f.mode=k;f.pan=''
        c.log('You pin up a little sample. '+text)
      },block&&!c.has('clothStamp')&&!f.stencil?'Get a block from the yard or carve one here.':'',0)
    }
    if(!f.stencil&&!c.has('clothStamp'))choose('carve','Carve a printing block','Unlock both repeat prints.',()=>{
      f.stencil=true;c.give('clothStamp');c.xp('craft',2)
      c.log('Knife cuts all the way round the outline first. Then you take out the field between. The little square in the corner tells you where to place the next impression.')
    },'',2,{wood:1})
    return
  }
  catalogue(c,add)
}
function result(f,r) {
  const {mode,hue}=f,full=mode==='solid'
  const col=full?mix(r.ground,hue):hue
  const ground=full||mode==='wave'?mix(r.ground,hue):r.ground
  const stripe=full?'natural':mode==='wave'?r.ground:col
  return {ground,stripe,motif:mode,fast:f.fix}
}
const preview=r=>r.ground+(r.motif==='solid'?'':' with '+r.stripe+' '+r.motif)+(r.fast?' · fixed':' · fugitive')
function dip(c,add) {
  const f=c.f,r=current(f),apply=row(add,'Dye bench')
  if(f.pan) {
    apply('rinse','Back to the dye bench','',()=>{f.pan='';c.log('You clear a space on the long rack.')},'',0)
    pan(c,add)
    return
  }
  if(rolls(c,add))return
  for(const [k,label,hint] of [['cupboard','Buy or grind colour','Three primaries, black, brown and white. Extract pigment from your own stock.'],['paint','Charge or mix the bath','Blue with red gives purple. Blue with yellow gives green. Yellow with red gives rust.'],['mode','Lay out the pattern','A full dip, ties, border, stamp or resist.']])apply(k,label,hint,()=>{
    f.pan=k;f.tonePage=0
    c.log(hint)
  },k==='paint'&&!pigments(c).length&&!f.baths?'Get dyestuff from the cupboard first.':'',0)
  if(!f.fix) {
    const aid=c.tagged('tannin').find(k=>!c.item(k).slot)||'salt'
    apply('fix','Set aside a fixing bath','Reserve a fixative for one length. Raises the grade.',()=>{
      f.fix=true
      c.log('You mark a jar for rinsing. A small change in the bath can keep years of colour in a shirt.')
    },'',1,study(c)>=5?{}:{[aid]:1})
  }
  if(r) {
    const out=result(f,r)
    const good=f.baths>0
    apply('dip','Dye roll '+r.serial,good?preview(out)+'. Replaces any previous print.':'Charge the bath first.',()=>{
      Object.assign(r,out)
      f.baths--;f.fix=false
      if(!f.tones.includes(f.hue))f.tones.push(f.hue)
      if(!f.tasted.includes(f.mode))f.tasted.push(f.mode)
      if(f.tones.length>=6&&f.tasted.length>=4)c.mark('dyer','Worked six colours in four different patterns')
      if(!f.baths)f.hue=''
      c.xp('craft',2)
      c.log(motifs[f.mode][1]+' As the cloth dries on the tenter the edges pull straight again. '+preview(out)+'.')
    },!good?'Charge the bath first.':f.cut&&f.cut.serial===r.serial?'Finish the current cut or unpin it first.':f.mode!=='solid'&&out.stripe===out.ground?'The colours would be identical.':'',2,f.mode==='wave'?{clothSize:1}:{})
    if(r.ground!=='natural'||r.motif!=='solid')apply('strip','Strip and sun bleach','Reset colour and fixing. Keep the weave.',()=>{
      Object.assign(r,{ground:'natural',stripe:'natural',motif:'solid',fast:false})
      c.log('Bucket after bucket runs out through the grass. By the time you turn the cloth it has lightened almost to its old shade.')
    },f.cut?.serial===r.serial?'Unpin before bleaching.':'',4)
    if(!r.grain)apply('size','Dress the cloth with starch','Stabilise crosswise cuts. Prevent the grade loss for turning pieces.',()=>{
      r.grain=true
      c.log('The last pass of the brush goes along the grain. You roll the length round a smooth stick and leave it to set.')
    },f.cut?.serial===r.serial?'Unpin before sizing.':'',1,{clothSize:1})
  }
}
export function dyeScene(c) {
  const f=c.f,r=current(f)
  if(c.at==='clothVat')return (r?details(r)+'.':'No active roll. Open cloth or weave a length.')+'\n\n'+
    (f.baths?word(f.hue)+' · '+f.baths+' dips left.':'Kettle empty.')+' '+motifs[f.mode][0]+'. '+(f.fix?'Fixing bath ready.':'Use a fixing bath to improve the grade.')+
    (f.pan==='paint'?' Two colours make a new bath. Too many usually give brown.':'')
}
export function dye(c,add){if(c.at==='clothVat')dip(c,add)}

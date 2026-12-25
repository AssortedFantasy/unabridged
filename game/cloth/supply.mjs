import {weather} from '../weather/climate.mjs'
import {word,id,fibres,row,picks,pager,hand,taste} from './book.mjs'
export const initial={
  warpPick:'',threadSource:'',rawPage:0,ret:0,stems:0,clip:0,herd:-1,
  pasture:[3,3,3],flock:[],shepherd:'',ledger:false,ewes:0,
  first:false,bench:''
}
const mouths=['Meadow flock','Salt flock','Heath flock']
const field=['meadow','salt marsh','gorse common']
const effects=['Two extra fleeces.','A bag of soft underdown.','A jar of wool grease and two bags of dye bark.']
const birds=[
  'A black ewe backs away from the dog. A line drawn with blue chalk down her spine stops at a patch of short grey wool. She has been rubbing herself on the gate.',
  'The bellwether stops on the bridge. He remembers the smell of the boat that took the last wether away. It takes Madra half a song to get him across.',
  'There is old shell grit in the washed wool. The flock spent a winter on the salt road before the fences went up. Madra likes to leave a little of it in the cloth she wears.'
]
function pensScene(c) {
  const f=c.f
  if(!f.flock.length)return 'Madra Pell works three small flocks on rented ground. There are sheep on the board now. Earn a fleece by taking a turn, or take a share in the grazing.'
  const w=weather(c,'fell')
  const s=f.flock.map((x,i)=>mouths[i]+' · '+(x.due>c.hour?'next lot in '+(x.due-c.hour)+'h':'ready')+' · '+(x.ground>=0?field[x.ground]:'unassigned')).join('\n\n')
  return s+'\n\nGrazing left — '+field.map((n,i)=>n+' '+f.pasture[i]).join(', ')+'. Windward slope '+w.temp+'° · '+w.kind+'. '+f.ewes+' lots clipped. '+(f.herd>=0?'Working with '+mouths[f.herd]+'.':'')
}
function pens(c,add) {
  const f=c.f,act=row(add,'Shearing board')
  const good=c.wears('clothShears')||hand(c)>=4
  const w=weather(c,'fell')
  act('shear','Take a turn on the board',good?'Two greasy fleeces.':'One greasy fleece. Craft and focus 4 or equipped long shears double the yield.',()=>{
    c.give('clothFleece',good?2:1)
    c.xp('wild');c.xp('craft')
    if(!f.clip) {
      if(c.past==='field'||c.job==='field') {
        f.clip++
        c.give('clothHair')
        c.log('You know the rule on gleanings. After the owner leaves, what sticks to the hedge belongs to the hand who can reach it. There’s a winter’s worth of goat down in the top of this hedge. Madra comes out to help you reach it with the hook.')
        return
      }
      if(c.done('silk:wire')||c.done('silk:purge')||c.done('cloth:dock')) {
        f.clip++;f.trouble=true
        c.log('The news came over the hill in the cook cart. You find out what they know when the woman beside you says, very clearly, “Don’t put your name to anything.” They pay for the work. They mistrust your word. The grazing bond doubles unless Ruth speaks up for you.')
        return
      }
      if(c.past==='mill'||c.job==='waste') {
        f.clip++;c.give('clothWadding',2)
        c.log('The short bits along the edge are going straight into the ash tub. You spread them on a clean board and show the picker how to card a filling out of them. She lets you keep the first two batts if you promise not to tell Madra.')
        return
      }
    }
    c.log(['You roll the ewe back into a sitting position. The piece under the belly comes away first. The whole animal feels lighter when she gets up.','Madra holds her hand over the fold in the skin while you work the blades round the shoulder. Next time you remember to do it yourself.','Your lower back aches by the end. You notice Madra straightens up every time she hands a fleece over the rail.'][Math.min(2,f.clip++)])
  },'',good?2:3)
  if(!f.flock.length) {
    if(f.clip)act('rent','Share Madra’s grazing',(c.done('cloth:ruth')?'No fee. ':f.trouble?'Eight coins after the warning. ':'Four coins to join. ')+'Manage three flocks and their grazing rights.',()=>{
      f.flock=[0,1,2].map(()=>({due:0,ground:-1}))
      c.log('The flocks belong to three different households. The common belongs to all three. “Never mind the map,” Madra says. “The map belongs to the man who wants to sell it.”')
    },'',1,c.done('cloth:ruth')?{}:{coin:f.trouble?8:4})
    return
  }
  if(f.herd<0) {
    for(const [i,x] of f.flock.entries())act('flock'+i,'Take the '+mouths[i].toLowerCase(),'Send to fresh pasture, rest the ground or take a clip.',()=>{
      f.herd=i;c.log(birds[i])
    },'',0)
    if(f.pasture.some(n=>n<3))act('restfield','Fence out a recovery strip','Restore one use of every field, up to three.',()=>{
      f.pasture=f.pasture.map(n=>Math.min(3,n+1))
      c.xp('wild',2)
      c.log('For a week’s worth of grass Madra hangs a line of old shirts along the ditch. A little boy comes looking for his father’s sleeve. You give him the whole shirt.')
    },'',4,{wood:1})
    if(f.ewes>=3&&!f.ledger)act('rights','Read the rent book with Madra','The agent has called in the grazing shares.',()=>{
      f.ledger=true
      c.log('Three columns for grazing, one for the board, one for work on the road. On the facing page the road appears a second time. “We built it.” Madra puts a nail in the paper. “Now we’re paying for the privilege of stepping on it.”\n\nA petition needs a witness from the road at Houndfell. Or the owner will sell the common to an individual for twenty coins.')
    })
    if(f.ledger&&!f.shepherd) {
      act('common','Put the common in all three names','Settle the petition. Every grazing recovers the other two fields.',()=>{
        f.shepherd='common'
        c.mark('common','Kept the Houndfell grazing common')
        c.xp('heart',3)
        c.log('Three signatures and a thumbprint. The last woman brings the corner of the page to her forehead for just an instant. She has been sleeping on her daughter’s kitchen floor since her husband’s death. Tonight she can sleep at home.')
      },f.witness?'':'Meet the road crew at Houndfell.')
      act('private','Buy the disputed strip','Six extra lots of wool now. Spinning at the yard yields one extra skein. Close the petition.',()=>{
        f.shepherd='lease'
        c.give('clothWool',6)
        c.mark('lease','Took the grazing lease at Houndfell')
        c.log('The agent delivers six bundles against your advance. The next morning a narrow gap has been cut in the hedge. Madra does not look at you when she tells you where to put the new stakes.')
      },'',2,{coin:20})
    }
    return
  }
  const i=f.herd,x=f.flock[i],g=x.ground
  const walk=row(add,'Flock')
  field.forEach((name,n)=>walk('graze'+n,'Walk to the '+name,effects[n]+' Takes one grazing at clipping.',()=>{
    x.ground=n
    c.log(['It is so quiet after you shut the gate that you can hear the grass tear.','Saltwort crackles underfoot. Goats that wintered here have left down on the thorns.','The ewes know the line of high ground even in a fog. They take it single file.'][n])
  },!f.pasture[n]?'Grass exhausted. Restore a strip.':g===n?'Already there.':'',c.rank('wild')>=3||c.trait('speed')?1:2))
  const need=w.frost&&!c.trait('warmth')
  walk('clip','Clip a household lot','Two fleeces. '+(g>=0?effects[g]:'Assign a pasture first.')+' Next lot in 24h.'+(need?' Extra time indoors in the cold.':''),()=>{
    f.pasture[g]--
    if(f.shepherd==='common')f.pasture=f.pasture.map((v,n)=>n===g?v:Math.min(3,v+1))
    x.ground=-1
    x.due=c.hour+24
    f.herd=-1;f.ewes++
    c.give('clothFleece',g===0?4:2)
    if(g===1)c.give('clothHair')
    if(g===2){c.give('clothTallow');c.give('clothInkBrown',2)}
    c.xp('wild',2)
    c.log((w.wet||w.frost?'The flock stays under the roof of the lambing shed. ':'The shorn animals press together in the shade. ')+'You keep two fleeces. '+effects[g]+' The rest goes by cart to the Wool Room.')
  },g<0?'Pick a pasture first.':!f.pasture[g]?'Walk to fresh pasture.':x.due>c.hour?'Another lot in '+(x.due-c.hour)+' hours.':'',need?5:3)
  walk('shed','Return to the shearing board','Leave the flock where it is.',()=>{f.herd=-1;c.log('The dog drops into the mud as soon as you release him.')},'',0)
}
const cleaned={
  clothFleece:['wool',2,'Skirt and scour a fleece','You pull off the short stained wool and wash the rest in warm water. You skim a little grease from the first pan.'],
  clothBoll:['cotton',2,'Gin the bolls','The rollers catch the fibre but leave the dark seeds on the table.'],
  clothCocoon:['silk',2,'Comb the silk waste','A broken cocoon cannot be reeled in one long thread. Combed with its neighbours it gives a fine soft sliver.']
}
function rawKind(c,k) {
  const tags=c.item(k).tags
  for(const key of ['silk','cotton','wool','hemp','hair','linen'])if(tags.includes(key))return key
  if(tags.includes('fur'))return 'hair'
  if(tags.includes('flax'))return 'linen'
  return 'nettle'
}
const extras=(c,tags)=>[...new Set(tags.flatMap(x=>c.tagged(x)))].filter(k=>!k.startsWith('cloth')&&!c.item(k).slot)
function raw(c,add) {
  const f=c.f,act=row(add,'Wool room')
  for(const [k,[kind,n,name,desc]] of Object.entries(cleaned))if(c.has(k)) {
    act('scour'+kind,name,n+' '+fibres[kind][1].toLowerCase()+(kind==='wool'?' and one wool grease.':'.'),()=>{
      c.give(id(word(kind)),n)
      if(kind==='wool')c.give('clothTallow')
      c.xp('craft')
      c.log(desc)
    },'',2,{[k]:1})
  }
  act('flax','Pull flax by the pond','Three sheaves. Soak them to separate the stems.',()=>{
    c.give('clothStalk',3)
    c.xp('wild')
    c.log('You take a narrow handful low on the stem and pull straight up. The root brings half the field with it.')
  },'',2)
  if(!f.stems) {
    for(const n of [1,3])if(c.has('clothStalk',n))act('ret'+n,'Soak '+n+(n===1?' sheaf':' sheaves'),'Ready in eight hours. The retting pit holds one batch.',()=>{
      f.stems=n;f.ret=c.hour+8
      c.log('The foreman puts a flat stone on your bundle. Warm water will loosen the binding under the skin. You can go away and come back.')
    },'',1,{clothStalk:n})
  } else act('break','Break and comb the flax',f.stems*2+' dressed flax. The foreman will lift it when ready.',()=>{
    c.give('clothLinen',2*f.stems);c.xp('craft',2);f.stems=0
    c.log('The dry core falls away under the wooden blade. You haul the hanging lengths through a row of steel pins until the whole strick shines.')
  },c.hour<f.ret?'Ready in '+(f.ret-c.hour)+'h.':'',2)
  const out=extras(c,['fiber','fur']).filter(k=>!c.item(k).tags.includes('yarn'))
  if(out.length){
    const p=picks(out,f.rawPage),a=row(add,'Other fibres')
    for(const k of p.entries) {
      const kind=rawKind(c,k)
      a('dress'+k,'Dress '+c.item(k).name.toLowerCase(),'Prepare two '+fibres[kind][1].toLowerCase()+'.',()=>{
        c.give(id(word(kind)),2)
        c.xp('wild');c.xp('craft')
        c.log('You try a short length over the comb first. The rest follows easily. Two bundles of '+fibres[kind][1].toLowerCase()+' lie ready for the wheel.')
      },'',2,{[k]:1})
    }
    pager(c,a,'rawPage',p)
  }
  if(c.done('silk:run')||c.done('silk:union')||c.done('silk:treaty'))act('seconds','Collect mill seconds','Trade one cloth for two bundles of silk.',()=>{
    c.give('clothSilk',2)
    c.log('The reelers have wound a pair of short ends on a piece of broken spindle. You leave a length of clean cloth for their workroom.')
  },'',1,{cloth:1})
}
function yarn(c,add) {
  const f=c.f,act=row(add,'Spinning')
  if(!f.warpPick) {
    for(const [k,[name,source]] of Object.entries(fibres)) {
      const material=id(word(k))
      act('spin'+k,'Spin '+name.toLowerCase(),source+' on hand '+c.count(material)+'. Choose twist and weight.',()=>{
        f.warpPick=k
        c.log('You fasten the '+name.toLowerCase()+' to the distaff. Turn a little between your fingers before you choose the twist.')
      },!c.has(material)?'Prepare or buy '+source.toLowerCase()+'.':'',0)
    }
  } else {
    const k=f.warpPick,K=word(k)
    for(const [type,label,n,hint] of [['Warp','Spin hard warp',4,'Tight, strong and straight.'],['Fill','Spin soft weft',4,'Good cover and drape.'],['Ply','Ply a firm yarn',3,'Sturdy in either direction.']]) {
      const qty=n+Number(f.shepherd==='lease')+Number(hand(c)>=6)
      act('draw'+type,label,qty+' skeins. '+hint,()=>{
        c.give(id(K+type),qty)
        f.warpPick=''
        c.xp('craft',2)
        c.log('You feed the fibre from one hand while the other keeps the twist from running too far up. '+qty+' skeins wound and tied.')
      },'',c.wears('clothDistaff')?1:2,{[id(K)]:1})
    }
    act('undraw','Put it back','Return to the other fibres.',()=>{
      f.warpPick='';c.log('You secure the end under the ribbon.')
    },'',0)
  }
  const act2=row(add,'Finishing')
  if(c.has('clothWool'))act2('felt','Roll wet felt','A 6 by 6 mat. No spinning needed.',()=>{
    c.give('clothFelt');c.xp('craft',2)
    c.log('You lay thin wisps across each other until the mat is even. Two people roll the bundle back and forth until no one can pinch out a tuft.')
  },'',3,{clothWool:2})
  if(c.has('clothRag',2)||c.has('clothWool')) {
    for(const [key,n] of [['clothRag',2],['clothWool',1]])if(c.has(key,n))act2('bat'+key,'Card '+(n===2?'cuttings':'wool')+' into batting','Two soft fillings for quilts and lining.',()=>{
      c.give('clothWadding',2)
      c.log('The last pass of the cards is a light one. You want to leave as much air in it as possible.')
    },'',1,{[key]:n})
  }
  const threads=extras(c,['yarn','thread']).concat(c.tagged('yarn').filter(k=>k.startsWith('cloth')))
  if(threads.length) {
    const chosen=Math.max(0,threads.indexOf(f.threadSource))
    const yarn=threads[chosen]
    if(threads.length>1)act2('switchthread','Next yarn for finish work','Using '+c.item(yarn).name+'. Change to '+c.item(threads[(chosen+1)%threads.length]).name+'.',()=>{
      f.threadSource=threads[(chosen+1)%threads.length]
      c.log('You hang the '+c.item(f.threadSource).name.toLowerCase()+' by the band loom.')
    },'',0)
    for(const [key,label,goods] of [['thread','Wax sewing thread','Thread'],['tape','Weave binding tape','Tape'],['lace','Work a bobbin edging','Lace']]) {
      const fees=key==='thread'?{[yarn]:1,[c.tagged('wax').find(k=>!c.item(k).slot)||'clothTallow']:1}:{[yarn]:1}
      act2(key,label,key==='lace'?'One insertion for the cutting table.':'Two lengths.',()=>{
        c.give('cloth'+goods,key==='lace'?1:2);c.xp('craft')
        c.log({thread:'A small lump of wax sits in a split stick at the edge of the board. You draw the thread through twice.',tape:'The band grows between your waist and a post. You bind both ends before you stand up.',lace:'One pair crosses another. You reposition a pin and feel the little weight of the bobbins come even again.'}[key])
      },'',key==='lace'?3:1,fees)
    }
  }
  if(c.has('fenPearl'))row(add,'Fastenings')('pin','Set a pearl pin','Fit the pearl to an iron stem. Trade the voice for a dress fastening.',()=>{
    c.give('clothPin');c.xp('craft',2)
    c.log('The pearl falls quiet when the glue sets. Its surface still trembles a little when a voice rises across the room.')
  },'',1,{fenPearl:1,iron:1})
  act2('starch','Boil starch paste','Two pots for sizing or resist.',()=>{
    c.give('clothSize',2);c.log('You work the crumbs into water and strain the paste through a stocking.')
  },'',1,{bread:1})
}
export function supplies(c,add) {
  const f=c.f
  if(c.at==='fell'&&f.ledger&&!f.shepherd&&!f.witness)row(add,'Grazing rights')('road','Find the road crew','Ask who paid for the drove road.',()=>{
    f.witness=true;c.xp('heart',2)
    c.log('Two men recognise the bill. One still has the receipt pressed flat inside his tobacco tin. The other turns his boot over and shows you a cross-shaped nail from the job. They will both come to the board.')
  },'',taste(c)>=4?1:3)
  if(c.at==='clothPens')pens(c,add)
  if(c.at==='clothWool') {
    if(!f.bench) {
      const act=row(add,'Wool room')
      for(const [k,label,hint] of [['raw','Prepare raw fibres','Scour fleece, ret flax, gin cotton and comb fibres brought from the road.'],['yarn','Spin, ply and finish','Make yarn, felt, batting and narrow trim.'],['shop','Visit the factor','Buy fibre, tools and haberdashery.']])act(k,label,hint,()=>{
        f.bench=k
        c.log({raw:'The steam from the wash tubs makes it hard to see from one end of the room to the other.',yarn:'A spare wheel stands below the window. You turn it once to see if it runs true.',shop:'The factor pulls a box of samples out from under the counter.'}[k])
      },'',0)
    } else {
      row(add,'Wool room')('away','Change benches','Return to the wool room menu.',()=>{
        f.bench=f.warpPick='';c.log('You put a slip with your name on the work.')
      },'',0)
      if(f.bench==='raw')raw(c,add)
      if(f.bench==='yarn')yarn(c,add)
      if(f.bench==='shop') {
        for(const [i,k] of ['Wool','Linen','Boll','Cocoon','Hemp','Nettle','Hair','Button','Shears','Distaff','Thimble','Cart'].entries()) {
          const key='cloth'+k,it=c.item(key)
          row(add,i<7?'Fibre':'Notions')('buy'+k,'Buy '+it.name.toLowerCase(),it.desc,()=>{
            c.give(key);c.log('The factor puts the '+it.name.toLowerCase()+' in your hands and records the price on the slate.')
          },'',0,{coin:Math.max(1,it.value-Number(c.done('cloth:lale')))})
        }
      }
    }
  }
}
export function supplyScene(c){
  const f=c.f
  if(c.at==='clothPens')return pensScene(c)
  if(c.at==='clothWool')return (f.stems?'Flax in the pond · '+(f.ret>c.hour?(f.ret-c.hour)+'h left.':'ready to break.')+' ':'')+
    (f.bench==='yarn'?'A length takes two warp and two weft. Two-ply fits either place. A soft weft needs sizing to bear tension as warp.':'Take fleece to the tubs. Spin prepared fibre on the wheel. The factor sells supplies if you need to start at the loom.')
}

// The standing book can be read by all three modules even if only one is
// installed. Rook Row owns the signatures. Other adventures contribute
// events through their own persistent decisions. No cross-module writes.
export const influence=c=>c.rank('heart')+Math.max(0,c.trait('speech'))
export const fingers=c=>c.rank('guile')+Math.max(0,c.trait('stealth'))
export const study=c=>c.rank('lore')+Math.max(0,c.trait('focus'))
export const tools=c=>c.rank('craft')+Math.max(0,c.trait('focus'))
export const canCarry=c=>Math.max(0,Math.floor(c.trait('haul')))
export const hasItem=(c,k)=>!!c.state.bag[k]
export const first=(c,tags)=>Object.keys(c.state.bag).find(k=>tags.some(t=>c.tagged(t).includes(k))&&!c.wears(k))
export const row='heistRow'
export const society=c=>c.state.flags.heist?.circle
export const family=['Ris','Orde','Selve','Renn']
export const shopNames=['loaders’ forewoman','retired jailer','law stationer','short-money broker']

const memories=[
 [
  ['heist:returned0',1,'Pike walks'],['heist:sold0',-3,'Pike sold'],['heist:mercy',2,'bellfounders released'],
  ['heist:crown',-3,'bellfounders bound'],['bar:won6',1,'Jory free'],['bar:law6',1,'right to stop work'],
  ['spy:law2',1,'League charter'],['spy:child',-1,'Ben stayed'],['silk:union',1,'mill union'],
  ['heist:common',2,'wages returned'],['heist:cut',-3,'diverted money'],['bar:receiver',-2,'receivership'],
  ['spy:welcome',1,'shelter open'],['spy:reward',-2,'betrayed passengers']
 ],[
  ['heist:returned2',1,'Kett speaks'],['heist:sold2',-2,'Kett sold'],['heist:trial',1,'royal inquiry'],
  ['bar:law5',1,'open notice'],['bar:law7',2,'public review'],['spy:double',-2,'a brokered arrest'],
  ['spy:law0',1,'White charter'],['host:bloodless',1,'bloodless service'],['press:charge',1,'charges heard'],
  ['heist:broker',-2,'let the clerk go'],['bar:custody',2,'Cress in custody'],['spy:reward',-1,'turned on a guest']
 ],[
  ['heist:returned1',1,'Liska restored'],['heist:sold1',-3,'Liska sold'],['bar:won3',1,'Wren free'],
  ['spy:leak',1,'found the leak'],['spy:trade',-2,'a life traded'],['stage:memoir',1,'the company’s account'],
  ['press:record',1,'a complete record'],['heist:record',2,'pay book preserved'],['bar:seal',1,'witnesses sealed'],
  ['bar:register',-2,'names in print'],['spy:welcome',1,'safe room']
 ],[
  ['heist:sold0',1,'boots bought'],['heist:sold1',1,'face bought'],['heist:sold2',1,'voice bought'],
  ['heist:rebate',-2,'old friend sentenced'],['spy:all',2,'three salaries'],['spy:people',-2,'air put in common'],
  ['heist:cut',2,'private division'],['heist:common',-2,'public distribution'],['bar:custody',-2,'clerk charged'],
  ['bar:receiver',2,'a new receiver'],['spy:reward',2,'bounty paid'],['spy:welcome',-1,'lost a tenant']
 ]
]
export function accounts(c,i){
 const list=memories[i].flatMap(([key,n,msg])=>c.done(key)?[[n,msg]]:[])
 const {bar,spy}=c.state.flags
 if(i===2&&bar?.files?.some(r=>r.exposed))list.push([-2,'a client’s secret used'])
 if(i===0&&spy?.people?.some(p=>p.favour==='hard'))list.push([-2,'sold an operative’s confidence'])
 if(i===1&&spy?.plot?.response==='price')list.push([-2,'informer handed over'])
 if(i===3&&bar?.charter==='private')list.push([-1,'records under lock'])
 return list
}
export const current=(c,i)=>accounts(c,i).reduce((v,x)=>v+x[0],0)
export function standing(c,i){
 const p=society(c)?.ties[i]
 return p?.signed?current(c,i)+p.good:0
}
export const ally=(c,i)=>standing(c,i)>=2
export const grudge=(c,i)=>standing(c,i)<0
export const stateText=(c,i)=>{
 const t=standing(c,i)
 return family[i]+' '+(ally(c,i)?'ally':grudge(c,i)?'grudge':'neutral')+' ('+t+')'
}
export const company=c=>family.flatMap((_,i)=>society(c)?.ties[i].signed?[stateText(c,i)]:[]).join(' · ')
export const uses=[
 'An ally carries 2 extra bulk on robberies and gets a witness a rail ticket. A grudge raises the opening price of wage talks and cuts your extra earnings.',
 'An ally arranges an extra bluff and helps with bail. A grudge adds 1 starting alarm in court houses and 1 pressure on a prisoner convoy.',
 'An ally helps protect a confidence in the Court of Three Kings and supplies testimony. A grudge costs one paid turn in court and raises suspicion on personal copies.',
 'An ally adds 3 coin to stolen valuables and 2 to intelligence sales. A grudge subtracts 2 from both and tips off the recovery men.'
]
export const signed=(c,i)=>!!society(c)?.ties[i]?.signed
export const contactInit=()=>({signed:false,good:0,stage:0,favour:'',made:false,spoke:false})
export const circle=()=>({ties:family.map(contactInit),seat:-1,visit:-1,paidDay:0,joined:false})
export const wage=c=>ally(c,0)?3:grudge(c,0)?0:1
export const price=(c,n)=>n+(ally(c,3)?(n===6?2:3):grudge(c,3)?-2:0)

export const gear={
 heistApron:{name:'Ris’s check apron',desc:'A load sling under the hem. Pay-window work at the green, mine, pass, coast or woods includes one daily share of the loaders’ pool.',tags:'cloth work',slot:'body',traits:{haul:2,might:1},value:12},
 heistBuckle:{name:'Gatehouse buckle',desc:'A brass token of service from the old cells. The guards know it on sight.',tags:'metal badge',slot:'charm',traits:{speech:1,guard:1},value:14},
 heistRule:{name:'Stationer’s square',desc:'Cut to the exact size of the revenue stamps. One edge is lined with fine glass.',tags:'tool wood',slot:'tool',traits:{focus:2,lore:1},value:15},
 heistGlove:{name:'Black counting glove',desc:'The palm is sewn thin enough to count the coins in a closed purse.',tags:'cloth',slot:'hand',traits:{guile:1,stealth:1},value:15},
 heistBag:{name:'Tally clerk’s sack',desc:'The clerk sewed a stiff board into the bottom so that it would stand up when he filled it.',tags:'cloth',slot:'back',traits:{haul:3},value:9},
 heistPass:{name:'Red lodging ticket',desc:'A room paid for out of wages. At the wages court it stands for a living claimant. On a journey it buys a bed.',tags:'paper pass',value:3},
 heistPage:{name:'Duplicate wage page',desc:'A certified tally of work done and money withheld. Present these in the wages court or use the names to settle a traveller on the coast.',tags:'paper proof',value:5},
 heistWax:{name:'Dressmaker’s wax',desc:'Damps a bell or fixes a paper seal. At a court house, use it to suppress a service alarm or retain it for a difficult filing.',tags:'wax',value:4}
}

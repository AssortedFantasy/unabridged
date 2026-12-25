// Shared stock can cross the boundary of the song. Each lot is actually
// consumed. All prices fixed on signing. No implicit sales or cash charges.
import {join,season,age,custom,stocks} from './camp.mjs'
import {name} from './land.mjs'
const district=c=>c.state.flags.exchange?.towns?.steppe
const firms=[
  ['A butcher’s daughter','oxen',1,'exHide',2,8,2,'Sefa buys beasts for an army on the eastern edge of the plain. She says they are still eating better than the people who follow the army with carts.'],
  ['The night loom','felt',3,'exFelt',2,5,9,'The people under Cloth City weave in the cool of the evening. This year the roof has begun to pull open at the seams. They need a lining beneath the linen.'],
  ['The milk run','milk',4,'exMilk',3,2,0,'The bakehouse at the Wall heats a big pan of milk in the morning. The children there skim the skin off in one piece and hang it on the handle of the pot.']
]
export function text(c){
  const f=c.f,t=district(c),v=f.option
  if(!t)return 'The exchange is shut.'
  return stocks(f)+'\nOutside market · health '+t.health+'/8 · '+(t.need.length?t.need.join(', ')+' short':'no shortages')+
    '\n\n'+(v?firms[v.i][7]+' Pick up at '+name(firms[v.i][5])+', deliver at '+name(firms[v.i][6])+'. '+(v.taken?'Goods loaded.':'Awaiting pickup.')+' '+v.rate+' coins. Due before crossing '+(v.until+1)+'. Current crossing '+(f.turn+1)+'.':'Take a contract while the herd travels. Supply at the first pasture and ride to the second. Payment includes your bond. The deadline counts crossings, not hours.')+
    '\n\nAt Red Apron, the price of a share in the flock changes as the buyers fill their stores.'
}
export function outside(c,add){
  const f=c.f,t=district(c),v=f.option
  if(!t)return
  const group='Winter traders'
  for(const [code,resource,take,yieldN] of [
    ['exMilk','milk',2,1],['exWool','felt',1,1],['exFelt','felt',2,1],['exHide','oxen',1,2]
  ])add('send'+code,'Pack '+c.item(code).name.toLowerCase(),{group,disabled:f[resource]<take?'Need '+take+' '+resource:'',hint:'Spend '+take+' '+resource+' to put '+yieldN+' in your bag.'},()=>{
    f[resource]-=take; c.give(code,yieldN)
    c.log(['exMilk','exHide'].includes(code)?'The marked lot goes by the slow cart.':'You flatten the air out with your knees before tying the pack.')
  })
  for(const [k,target,n] of [['exWheat','hay',4],['exFelt','felt',1],['exCheese','milk',3]])if(c.has(k))add('receive'+k,'Bring in '+c.item(k).name.toLowerCase(),{group,cost:{[k]:1},hint:'Add '+n+' '+target+' to camp stocks.'},()=>{
    f[target]+=n;c.log('The quantity goes down in the herd book under your name.')
  })
  if(f.at===5&&f.shareBuy!==f.turn){
    const fee=4+Math.max(0,8-(t.stock.exWool||0))
    add('ewes','Buy three ewes',{group,cost:{coin:fee},hint:'Once per crossing. Lower prices when the outside yard is full of fleece.'},()=>{
      f.sheep+=3;f.shareBuy=f.turn;c.log('The new ewes take one look at each other and head in three different directions. By the time they are together again everybody is out of breath.')
    })
  }
  const desk='Forward contracts'
  if(!v){
    firms.forEach(([title,k,n,good,qty,origin,dest],i)=>{
      const rate=11+Math.max(0,8-(t.stock[good]||0))+Math.min(3,c.rank('heart'))+Number(f.broker==='families')*4
      add('offer'+i,title+' · '+rate+' coins',{group:desk,cost:{coin:2},disabled:f.runs.includes(i)?'Already delivered this crossing':'',hint:'Take '+n+' '+k+' at '+name(origin)+' to '+name(dest)+'. Raises outside supplies by '+qty+'.'},()=>{
        f.option={i,rate,taken:false,until:f.turn+2};c.log('Two coins into the pot. Your word and a set of notches on a piece of willow.')
      })
    })
  }else{
    const [,k,n,,,origin,dest]=firms[v.i]
    if(!v.taken)add('collect','Load at '+name(origin),{group:desk,disabled:f.at!==origin?'Ride there first':f[k]<n?'Need '+n+' '+k:'',hint:'Hand over '+n+' '+k+' to the convoy.'},()=>{
      f[k]-=n;v.taken=true;c.log('A thumb mark in the wax for every bundle. You have another household riding with you now.')
    })
    else add('arrive','Deliver at '+name(dest),{group:desk,disabled:f.at!==dest?'Ride to '+name(dest):'',hint:'Collect '+v.rate+' coins.'},()=>{
      f.option=null; f.runs.push(v.i); c.give('coin',v.rate); c.xp('heart',2)
      if(!f.customers.includes(v.i))f.customers.push(v.i)
      c.log('The receiving agent cuts the willow in two and hands you the long end. You go round the back to pay the men who waited for you.')
    })
    add('default','Give up the contract',{group:desk,hours:0,hint:'Any loaded goods go back to camp. Lose the two coins.'},()=>{abandon(c)})
  }
  if(f.customers.length===3&&!f.broker){
    add('hands','Sign with the households',{group:desk,hint:'Permanent. All forward contracts pay 4 more.'},()=>{
      f.broker='families'; custom(f,0,2); c.mark('hands','Sent the money back to the households')
      c.log('When Sefa comes to buy again she sits at each fire in turn. The little children learn to bargain before they learn to count.')
    })
    add('markets','Bring in the outside buyers',{group:desk,hint:'Permanent. When the outside yard lacks food, its messengers pay 5 coins each crossing. Receive a shepherd’s cloak.'},()=>{
      f.broker='outside';custom(f,1,2); c.give('nomadMantle'); c.mark('buyers','Brought the distant buyers onto the grass')
      c.log('The new shelter is just a length of patched cloth on a stick. At first grass there are a dozen wagons waiting in its shadow.')
    })
  }
}
function abandon(c){
  const f=c.f,[,k,n]=firms[f.option.i]
  if(f.option.taken)f[k]+=n
  f.option=null; c.log('The convoy breaks up. Your stock comes back to you. You lose the bond.')
}
export function checkTerms(c){
  const f=c.f
  f.runs=[]
  if(f.option&&f.turn>=f.option.until)abandon(c)
  if(f.broker==='outside'&&district(c)?.need.includes('food')){
    c.give('coin',5); c.log('A messenger brings five coins to keep your camp at the top of the winter list.')
  }
}

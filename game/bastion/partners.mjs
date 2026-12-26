import {wards,ranks,clear,hurt} from './wall.mjs'
// Optional rescue school at siegeHush. A whistle is independent of orders
// but shared between animals if the player changes leads mid-bell.
export function whistle(c,add,out){
  const f=c.f,i=f.eye,l=f.lines[i],dog=c.state.flags.siege?.partner
  if(!dog||l.lost||f.whistle===f.phase+f.turn)return
  const sound=(id,label,hint,fn)=>add('hound'+id,label,{hours:0,group:'One whistle • '+wards[i],hint},()=>{
    f.whistle=f.phase+f.turn;fn()
  })
  const nearest=l.army[0]
  if(dog==='tin')for(const [j,a] of f.lines.entries()){
    if(j===i||!a.army.length)continue
    const t=a.army[0]
    sound(j,'Tin • call from '+wards[j],'Bring the nearest '+ranks[t.k][0]+' here at range '+t.d+'.',()=>{
      l.army.push(a.army.shift())
      l.army.sort((x,y)=>x.d-y.d)
      c.log('A little drumming noise. The head of the column inclines towards it as if by accident. The rest file after.')
    })
  }
  if(dog==='peg'&&nearest){
    if(!out)sound('peg','Peg • turn the charge','Push nearest one range back and deal 2 damage through armour.',()=>{
      hurt(nearest,2);nearest.d=Math.min(3,nearest.d+1);clear(l)
      l.army.sort((a,b)=>a.d-b.d)
      c.log('The little ram goes in under the knees. Behind the first man five more go down.')
    })
    else if(nearest.d<=2)sound('peg','Peg • pick out the keystone','Nearest within two. Reduce wall by 2, to a minimum of 1.',()=>{
      l.wall=Math.max(1,l.wall-2)
      c.log('Peg scratches the face of the wall with one horn. Following the mark, a miner finds the exact stone.')
    })
  }
  if(dog==='ash'){
    if(out&&!l.quiet)sound('ash','Ash • foul the flue','Silence this work for one charge.',()=>{
      l.quiet=true;c.log('A lot of hissing from under the stove. The works shudder to a stop.')
    })
    if(!out&&nearest)sound('ash','Ash • draw a firebreak','Burn every column here for 1, ignoring armour.',()=>{
      l.army.forEach(t=>hurt(t,1));clear(l)
      c.log('From above she draws one fine red thread through the field. It opens into flame.')
    })
  }
  if(dog==='rush'&&nearest){
    const t=l.army.at(-1)
    if(out)sound('rush','Rush • guide the rear','Move the last column up two before the works fire.',()=>{
      t.d=Math.max(0,t.d-2);l.army.sort((a,b)=>a.d-b.d)
      c.log('Through an alley of mountain ash. You catch sight of the pennon again almost under the walls.')
    })
    else sound('rush','Rush • carry the offer','The last column accepts quarter at 3 life or less. Otherwise hold it still.',()=>{
      if(t.hp<=3){
        f.prison.push(l.army.pop().k)
        c.log('Rush comes back with a strip of white linen in his teeth. Down below, spears are being laid on the ground.')
      }else{
        t.held=true
        c.log('A flag ripples at the very tail of the column. A hesitation runs up the line.')
      }
    })
  }
}

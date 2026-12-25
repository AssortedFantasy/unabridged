// The viaduct case. A broken contract can be settled without a weapon or
// inventory. The first choice affects who brings evidence and who has to pay.
import {selected,tag} from './forge.mjs'
import {pickPiece} from './rack.mjs'
export const caseDefaults=()=>({incident:'',observed:[],claim:'',backed:false,workshop:'',mended:false})
export function laneScene(f){
  const a=f.lane
  if(!a.incident) return 'A crew is taking the iron footbridge down for scrap. In the middle of the span three men and a girl are sitting very still. One of the chain links has opened out straight. On the bank their foreman, Ren, has his hand caught in the brake. His wages book is floating away.'
  if(!a.claim) return 'In the back room of a pub, a hearing. A crew of nine are asking for six weeks’ unpaid wages. The contractor says they walked off a sound bridge and held up his work. His son Ren has a room at the top of the stairs.\n\nEvidence · '+(a.observed.join(', ')||'none')+'. One fact will win a settlement. Three will bring the inspector. The crew can also take private aid.'
  if(!a.workshop) return 'Ada, the youngest rigger, wants to come off the bridges. She has an offer sorting clinker with her mother for sixpence a day. “I’d like a trade of my own,” she says. “Somebody’s got to be able to pay the rent past forty.” She needs a piece to take to an interview. You keep it afterwards.'
  if(!a.mended) return 'Ada has come back from her first winter at work with a plan for the bridge. The footings are good. What she needs is somebody to offer the first week’s wages. Put up twelve coins, offer three works at the town or organise a crew.'
  return a.claim==='inspect'?'The new bridge carries the names and marks of everyone who worked on it, down to the boy who brewed the tea.':'Ada’s bridge runs over the old river. You can cross to the Glass Marches or Houndfell in an hour.'
}
function found(c,k,text){
  c.f.lane.observed.push(k)
  c.log(text)
}
export function lane(c,add){
  const a=c.f.lane
  if(a.mended){
    for(const k of ['glass','fell']) add('cross'+k,'Cross to '+c.place(k).name,{group:'Viaduct'},()=>{
      c.log('High over the Kettle a pair of old men come towards you. One of them has a thumb missing. He raises the other one in greeting.')
      c.move(k)
    })
    return
  }
  if(!a.incident){
    const canCut=c.rank('blade')>=3||c.trait('focus')>=2
    const canBrace=c.rank('craft')>=3||c.trait('might')>=2
    for(const [key,label,hint,blocked] of [
      ['cut','Sever the loaded line','Keep the crew and foreman safe. The ledger goes into the water.',!canCut?'Blade 3 or focus 2.':''],
      ['brace','Prop the brake','Save Ren’s hand and the book. The deputy steps into the press.',!canBrace?'Craft 3 or might 2.':''],
      ['crew','Pull the riggers in','Rescue the four at once. The brake stays shut on Ren’s hand.',''],
      ['call','Call a second team','Save everyone, lose the contractor’s claim to salvage. Cost 4 coin.',''],
    ]) add('aid'+key,label,{group:'The broken link',hint,disabled:blocked,cost:key==='call'?{coin:4}:{}},()=>{
      a.incident=key
      if(key==='cut'){
        found(c,'fresh break','You wait for the sway to bring the rope against the rail and cut it there. Ren falls on the sand. The bad link comes over with him. The broken side is dark almost to the centre.')
        c.xp('blade',2)
      } else if(key==='brace'){
        found(c,'ledger','With the press wedged the crew can get clear. The deputy breaks two ribs going in for the book. Inside the cover a finger has smeared the last line of pay.')
        c.xp('craft',2)
      } else if(key==='crew'){
        c.log('You pull them hand over hand the last six feet. Ren lies very quietly beside the brake. The surgeon sets his little knives out on a towel and asks you to keep holding the lamp.')
      } else c.log('The timber crew throw down their work and double up on the ropes. Everyone reaches the bank. The salvage cart and half a ton of good iron go over into the gorge.')
      c.log('Six weeks later a summons finds you. Would you be willing to say what you saw?')
    })
    return
  }
  if(!a.claim){
    const lacks=k=>!a.observed.includes(k)
    if(lacks('ledger')) add('clerk','Read the pay slips',{group:'Evidence',hours:3,hint:'Lore 2 or guile 3. Compare the receipts with the contractor’s taxes.',disabled:c.rank('lore')<2&&c.rank('guile')<3?'Lore 2 or guile 3.':''},()=>{
      found(c,'ledger','A copy of the ledger went to the tax man. Ren’s father claimed a deduction for the pay of all nine hands the very morning of the accident.')
      c.xp('lore',1)
    })
    if(lacks('fresh break')) add('link','Recover a broken link',{group:'Evidence',hours:2,hint:'Use a rope, a fitted hauling chain or your own knowledge of iron.',cost:c.rank('craft')>=3||c.wears('fireChain')?{}:{rope:1}},()=>{
      found(c,'fresh break','You get a thumbnail into the seam. Half is red with old rust. The contractor offers a shilling if you will say on oath that the break is all new.')
      c.xp('craft',1)
    })
    if(lacks('foreman')) add('ren','Visit Ren upstairs',{group:'Evidence',hours:2,hint:'Bring supper, or talk him round with heart 3 or speech 2.',cost:c.rank('heart')>=3||c.trait('speech')>=2?{}:{bread:1}},()=>{
      found(c,'foreman',(a.incident==='crew'?'Ren needs help cutting his supper. Nobody has shown him how to hold the fork yet. ':'Ren has gone back to live with his mother. He has borrowed a good coat to see you. ')+'“Dad said give it a week,” he says. “If the chain was going to last another week, well. We’d have had it down by Thursday.”')
      c.xp('heart',2)
    })
    if(lacks('frames')) add('test','Stage a load test',{group:'Evidence',hours:4,hint:'Need 2 ore or a hammer with give 6 on the rack.',cost:c.f.rack.some(p=>p.kind==='hammer'&&p.v[1]>=6)?{}:{ore:2}},()=>{
      found(c,'frames','The spare links are laid across two barrels. The first opens under the weight of the contractor’s own clerk. It would have been funny in other circumstances.')
    })
    for(const [k,label,n,tip] of [
      ['settle','Press for wages',1,'The nine are paid. The contractor keeps the franchise. Gain 10 coin.'],
      ['inspect','Call the inspector',3,'Revoke the franchise. Give safety decisions to the crew. Gain three works.'],
      ['aid','Feed the families yourself',0,'Withdraw the claim. Keep Ren’s family employed. Give six coins.'],
    ]) add('award'+k,label,{group:'Decision',hint:tip,disabled:a.observed.length<n?'Need '+n+' facts.':'',cost:k==='aid'?{coin:6}:{}},()=>{
      a.claim=k
      if(k==='inspect'){
        c.f.city.stock+=3
        c.mark('inspection','Won the crew the right to stop unsafe work')
        c.log('The old man takes his hat off. “I was hoping to leave the firm to my son.” Upstairs Ren is learning to keep books for a farrier. The crew elect the deputy to carry the stop key.')
      } else if(k==='settle'){
        c.give('coin',10)
        c.log('The clerk pays each of the nine. He counts your allowance out last, loudly, where they can hear it. Nobody asks you in for a drink.')
      } else c.log('Six loaves, a crock of butter, a piece of fatback and your name on the slate. There will be a job for them again come spring.')
    })
    return
  }
  if(!a.workshop){
    pickPiece(c,add,'Bring a sample')
    const p=selected(c.f)
    if(!p){
      add('place','Ask about work for Ada',{hours:0,group:'Apprenticeship'},()=>c.log('“Show them a piece with bite, give or voice six,” says Ada. “I can do the rest.”'))
      return
    }
    for(const [i,k,label,line] of [
      [0,'edge','Place Ada with a cutler','Blade practice for both of you.'],
      [1,'brace','Place Ada with a toolmaker','A new pair of eyes. Add one strain allowance to new blanks.'],
      [2,'note','Place Ada at the foundry','Learn to quench in song.'],
    ]) add('place'+k,label,{group:'Sample · '+tag(p),hint:line,disabled:p.v[i]<6?'Need '+['bite','give','voice'][i]+' 6.':''},()=>{
      a.workshop=k
      if(i===2) c.f.unlocked.song=true
      c.xp(['blade','craft','lore'][i],3)
      c.log('The master asks her to make a hook for the door. At the end of the afternoon she hangs her apron on it. The foreman shows her where to keep her dinner away from the rats.')
    })
    return
  }
  for(const [k,label,blocked] of [
    ['money','Pay the first week',''],
    ['public','Set aside three works',c.f.city.stock<3?'Need three works.':''],
    ['help','Organise a crew',c.rank('heart')<4&&c.trait('speech')<3?'Heart 4 or speech 3.':''],
  ]) add('span'+k,label,{group:'Ada’s bridge',hours:6,cost:k==='money'?{coin:12}: {},disabled:blocked},()=>{
    if(k==='public') c.f.city.stock-=3
    a.mended=true
    c.mark('bridge','Reopened Ada’s footbridge')
    c.give('fireKey')
    c.log('You sit together on the new parapet, sharing out her week’s earnings. Rent, shoes for her sister, a bit to put in the tin. Three pennies to spend any way she likes. “Give them here,” she says. “I’ve got plans for those.” She gives you a stop key for your own shop.')
  })
}

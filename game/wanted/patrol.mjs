import {wards,here,hub,offer,award,work,study,trail,heart,influence,risk,place,issue} from './law.mjs'

// A day book is opened explicitly. Two independent details single out one
// suspect. The state of the roll determines which patrols may take orders.
const workdays=[
 ['Short bread','A load gone missing at the river gate, and a girl who begs you to find the carter before the bread goes mouldy.','A loaf split open under the seat. Inside it six letters from the transport hulks.'],
 ['Cut purses','The seller has laid the purse on a cushion, laid the cord in a little ring beside it, put out a chair for the thief.','A box of purses in a drawer, all made up alike. Inside them the names of the neighbours and the week’s rent in silver.'],
 ['False oaths','A man lay down on a stone step a widower and got up a married man with a son in arms. Someone has signed his name to a parish bond.','There is a whole cupboard of such children, on paper, ready to be assigned to anyone incapable of contesting a claim.'],
 ['Water money','An avalanche took out both troughs at the inn. Someone knew that would happen and took the trouble to bottle all the water first.','A trapdoor out to the head of the pipe, only deep enough to admit a child. A long piece of string tied in a bow.'],
 ['Wrecking','A warehouse on the shore has been dismantled. Even the rats have changed their address.','The long nails of the roof beams have been hammered cold into a row of spearheads. The men doing the hammering have yet to see a penny.'],
 ['Kid gloves','Someone has got in at a high window without any of the usual preliminaries. For instance opening the window.','A double wall of glass on a turntable. You can post another man’s reflection into an upper room as easily as a letter.']
]
const heel=['nails','bare sole'],hand=['left','right']
function suspects(c){
  const q=c.f.patrol
  return ['porter','guard','shopkeeper','porter’s boy'].map((name,n)=>{
    const k=(q.turn+n)%4
    return {k,name,hand:hand[k%2],heel:heel[Math.floor(k/2)]}
  })
}
export function patrolScene(c){
  const f=c.f,q=f.patrol
  if(f.page!=='badge')return
  if(!q)return 'The day book is open once per district per active day. Choose an investigation. You can work from the desk or visit the scene. The watch suspends new assignments in a district with a posted warrant against you.'
  return workdays[q.i][0]+' at '+place(c,q.site)+' · '+workdays[q.i][1]+'\n\nWriting hand · '+(q.hand?hand[q.key%2]:'?')+' · shoe print · '+(q.heel?heel[Math.floor(q.key/2)]:'?')+'. Orders signed here or at '+place(c,wards[q.i].seat)+'.'
}
export function police(c,add){
  const f=c.f,q=f.patrol,i=here(c),act=offer(c,add,'The day book'),day=Math.floor(f.now/24)
  if(!q){
    const w=wards[i]
    act('detail','Take a shift for '+w.watch,workdays[i][0]+'. 8 coin and a duty pass on a good identification.',()=>{
      f.tags['duty'+i]=day
      f.patrol={i,site:w.posts[c.rand(w.posts.length)],key:c.rand(4),turn:c.rand(4)}
      c.log(workdays[i][1]+' The incident was at '+place(c,f.patrol.site)+'.')
    },{disabled:f.tags['duty'+i]===day?'Already posted today':f.cases.some(x=>x.due<=f.now&&x.hold<=f.now&&(x.ward===i||f.now>=x.due+12||i===2&&f.now>=x.due+4))?'Clear local writs first':''})
    return
  }
  const at=hub(c)===q.site,station=hub(c)===wards[q.i].seat
  if(!q.hand)act('script','Compare the signatures','Travel to the scene for speed. Lore + focus 3 reads the original anywhere.',()=>{
    q.hand=true;c.xp('lore');c.log('In one place the nib catches against the grain. A '+hand[q.key%2]+' hand did this.')
  },{hours:at||study(c)>=3?1:4})
  if(!q.heel)act('track','Take a cast of the track','Wild + sight or Craft + focus 3 reads the plaster anywhere.',()=>{
    q.heel=true;c.xp('wild');c.log('A broken heel and '+heel[Math.floor(q.key/2)]+'. Just the one set of prints in the yard.')
  },{hours:at||Math.max(work(c),trail(c))>=3?1:4})
  for(const a of suspects(c))act('accuse'+a.k,'Summon the '+a.name,a.hand+' hand · '+a.heel+'. A wrong identification costs trust and a writ.',()=>{
    if(a.k===q.key){
      f.badges++;f.cover++;c.give('coin',8);influence(f,q.i,1);risk(f,q.i,-2)
      c.log('In the room of the '+a.name+' you find what the owner came to report missing. '+workdays[q.i][2]+' You receive 8 coin and a new pass.')
      if(f.badges>=3)award(c,'marshal','Sworn to three watches','wantedCloak')
    }else{
      influence(f,q.i,-2);issue(c,q.i,'False arrest',2,q.site)
      c.log('Four good citizens will swear the person you charged was waiting in line with them to give evidence.')
    }
    f.patrol=null
  },{disabled:at||station?'':'Visit '+place(c,q.site)+' or the district seat'})
  if(q.hand&&q.heel)act('cashin','Sell the correct name to the accused','13 coin. A writ unless Heart + speech 5. Lose local trust.',()=>{
    c.give('coin',13);influence(f,q.i,-2)
    c.log('The little slip of paper passes under a saucer. The accused looks at it impatiently and puts another five on top of the money.')
    if(heart(c)<5)issue(c,q.i,'Interfering with the day book',2,q.site)
    f.patrol=null
  })
  act('relinquish','Return this file','Lose this shift.',()=>{
    f.patrol=null;c.log('The sergeant lays the file face down on a box of papers going to the furnace.')
  },{hours:0})
}

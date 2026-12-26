// Figures are [name, heat/weight/voice, habit, its rule, recruitment line].
// Their printed cases refresh at the start of a new bout. Each unit is unique
// on its own side. Positions 0..2 are left, centre, right in both ranks.
export const cast={
  hen:['The red hen','322','brood','Heals the most wounded friend by half voice, rounded up, then pecks.','The wooden hen in Sallow’s examination has been laying strangely heavy eggs. This one stands up on the edge of your palm and begins to count.'],
  fox:['Station fox','413','prey','Bites the most wounded enemy. Two extra damage if they are hurt.','He has the remains of a stiff white collar round his neck. Once they employed him to turn the pages.'],
  egg:['A large egg','061','hatch','Shrugs off ordinary blows. Under 5 life cracks open into a fox at full life. Silence prevents hatching.','The writing on the outside says THIS SIDE UP. The writing from the inside is quite impossible to make out.'],
  mole:['Mole’s kite','304','kite','Ignores armour while weightless. Attacks an enemy with the highest heat.','Mole has drawn a picture of himself at the controls. He has given himself bristles.'],
  folk:['Town hall','151','wall','Protects both neighbours. While it has 4 weight they take two less damage.','In one of the windows the council has put up a notice. Visitors welcome. Until further notice.'],
  goose:['Constable Goose','225','steal','Steals one voice from the opposite figure before biting.','A goose in a green sash. Law and order henceforth, she promises, except during the annual moult.'],
  sled:['Ice sledge','342','knock','While heavier, shoves its target to the next occupied lane after it strikes.','The runners are made of two entire winters. Grass turns white where you put it down.'],
  sallow:['Sallow’s chair','135','seat','Instead of attacking, restores the most wounded friend by voice, then lends it one heat.','One spindle missing, one leg neatly splinted up. In the splint, Pate’s careful handwriting, dated the year after he died.'],
  sword:['The long rule','521','edge','Adds two damage against a figure with less voice.','The rule has inches down one edge and a list of parish offences down the other.'],
  thorn:['Gooseberry hedge','142','thorn','Strikes back for its own heat whenever it survives a hit.','It will go with you as far as the next cottage. Then it will go with you as far as the next cottage.'],
  lamp:['Potter’s lamp','233','wish','Trades its lowest quality for its target’s matching one if higher before attacking.','A golden thumbprint on the side of the lamp. A little cloud of citizens applaud the opening of the lid.'],
  hound:['The black dog','343','guard','Takes the first blow aimed at each ally while above 4 life.','The last survivor of the Keep turns round three times and lies down in the box between the pieces.'],
  mill:['Hand mill','332','mill','Hits all living enemies for one less power.','The handle has a tiny bald spot where its shadow used to be.'],
  pike:['School pike','414','dive','Bites the lightest enemy. Deals double against a weightless one.','A girl lowers a line into a dry inkpot. The other end comes up between your fingers with a tiny shining fish on it.'],
  book:['The tax roll','053','levy','Takes one heat from its target before attacking.','The names in it are in alphabetical order. Even the ones who cannot yet spell their names.'],
  doctor:['The surgeon','313','cut','Bypasses protection and tears two weight off the target before attacking.','The surgeon pulls its own face off to show you the row of needles underneath.'],
  ember:['The licking flame','605','fire','Strikes hard, then burns away two of its own heat.','They lit it with the first order of eviction.'],
  rook:['Keep tower','460','tower','Attacks last while silent. At 6 weight it ignores the first two points of damage in addition to armour.','There is a little grey smear along its base where it has been rubbed against the sky.'],
  word:['The word IF','223','if','Copies the greatest heat on the board if its voice is at least 3, then strikes.','Two letters on a strip of calfskin. You turn it over in your hand and all your life seems simultaneously possible.'],
  boy:['A boy called Pate','243','boy','Instead of a blow he lends one voice to every ally and heals them by half his heat, rounded up.','He insists on coming with you because he is going to be married. He has not yet decided to whom.'],
  bell:['Bell of Qes','252','chime','At 4 voice or more silences its opponent by two and hits all enemies. Otherwise attacks normally.','A narrow grey crack in the metal shows where they levered the bell from its stone socket.'],
  calf:['Little Moon','431','leap','When she attacks she gains a voice. At 4 voice or more she deals three extra damage.','The tusks are little splinters of new moon. To your embarrassment the piece is exactly as heavy as its subject.'],
  mirror:['The third village','333','echo','When attacked, copies the attacker’s strongest quality after taking damage.','The windows of the council chamber are dark. You can plainly see yourself inside.']
}
export const nick=id=>cast[id][0]
export const chosen=id=>nick(id).replace(/^(The |A )/,'').toLowerCase()
export const make=id=>({id,hp:10,q:[...cast[id][1]].map(Number)})
const dir=['Left','Centre','Right']
export const side=i=>dir[i%3]
const tag=(board,i)=>(i<3?'Your ':'Their ')+chosen(board[i].id)
const ability=f=>cast[f.id][2]
export const end=(b)=>!b.slice(3).some(u=>u.hp)?'win':!b.slice(0,3).some(u=>u.hp)?'loss':''
const favour=(x,i,by)=>{x.q[i]=Math.max(0,Math.min(6,x.q[i]+by))}
const defend=x=>Math.floor(x.q[1]/2)+(x.id==='rook'&&x.q[1]===6?2:0)
export function ranking(b,round){
  return b.map((_,i)=>i).filter(i=>b[i].hp).sort((i,j)=>b[j].q[2]-b[i].q[2]||((i<3)===(j<3)?i-j:(round%2?i-j:j-i)))
}
// Forecast and resolution share a full, deterministic round. damage cannot
// recurse. Guard and thorns are intentionally different from ordinary blows.
export function forecast(board,round){
  const b=board.map(x=>({...x,q:x.q.slice()})),log=[],guarded=new Set(),order=ranking(b,round)
  const slots=(allies,i)=>{
    const start=(i<3)===allies?0:3
    return [0,1,2].map(n=>start+(i+n)%3).filter(j=>b[j].hp)
  }
  function heal(i,n){
    const x=b[i],amount=Math.min(10-x.hp,n)
    x.hp+=amount
    if(amount)log.push(tag(b,i)+' +'+amount)
  }
  for(const i of order){
    const a=b[i],act=ability(a)
    if(!a.hp||end(b))continue
    const friends=slots(true,i),foes=slots(false,i)
    const weak=friends.slice().sort((x,y)=>b[x].hp-b[y].hp)[0]
    const voice=a.q[2]
    if(act==='seat'){
      heal(weak,voice);favour(b[weak],0,1);continue
    }
    if(act==='boy'){
      for(const j of friends){favour(b[j],2,1);heal(j,Math.ceil(a.q[0]/2))}
      continue
    }
    if(act==='brood')heal(weak,Math.ceil(voice/2))
    if(act==='if'&&voice>=3)a.q[0]=Math.max(...b.filter(x=>x.hp).map(x=>x.q[0]))
    if(act==='prey')foes.sort((x,y)=>b[x].hp-b[y].hp)
    if(act==='kite')foes.sort((x,y)=>b[y].q[0]-b[x].q[0])
    if(act==='dive')foes.sort((x,y)=>b[x].q[1]-b[y].q[1])
    if(act==='leap')favour(a,2,1)
    const wide=act==='mill'||(act==='chime'&&voice>=4)
    if(act==='chime'&&wide)favour(b[foes[0]],2,-2)
    for(let j of (wide?foes:[foes[0]])){
      if(!a.hp||!b[j].hp)continue
      const guard=foes.find(n=>n!==j&&ability(b[n])==='guard'&&b[n].hp>4)
      if(guard!==undefined&&!guarded.has(j)&&!wide&&act!=='cut'){
        guarded.add(j);j=guard
      }
      const t=b[j],other=ability(t)
      if(act==='cut')favour(t,1,-2)
      if(act==='wish'){
        const z=a.q.indexOf(Math.min(...a.q))
        if(a.q[z]<t.q[z])[a.q[z],t.q[z]]=[t.q[z],a.q[z]]
      }
      if(act==='steal'||act==='levy'){
        const z=act==='steal'?2:0
        if(t.q[z]&&a.q[z]<6){favour(a,z,1);favour(t,z,-1)}
      }
      const wall=act!=='cut'&&foes.some(n=>n!==j&&b[n].hp&&b[n].id==='folk'&&b[n].q[1]>=4)
      let hit=1+a.q[0]+(act==='prey'&&t.hp<10?2:0)+(act==='edge'&&a.q[2]>t.q[2]?2:0)+(act==='leap'&&a.q[2]>=4?3:0)-(act==='mill'?1:0)
      if(act==='dive'&&!t.q[1])hit*=2
      const damage=Math.max(1,hit-(act==='kite'&&!a.q[1]?0:defend(t))-(wall?2:0))
      t.hp=Math.max(0,t.hp-damage)
      log.push(nick(a.id)+' → '+tag(b,j)+' −'+damage+(t.hp?'':' out'))
      if(t.hp&&other==='thorn')a.hp=Math.max(0,a.hp-t.q[0])
      if(t.hp&&other==='echo'){
        const z=a.q.indexOf(Math.max(...a.q))
        t.q[z]=a.q[z]
      }
      if(t.hp&&t.hp<5&&other==='hatch'&&t.q[2]){
        Object.assign(t,make('fox'))
        log.push('The egg hatches')
      }
      if(t.hp&&act==='knock'&&a.q[1]>t.q[1]){
        const dest=slots(true,j).find(n=>n!==j)
        if(dest!==undefined){
          const x=order.indexOf(j),y=order.indexOf(dest)
          order[x]=dest;order[y]=j
          ;[b[j],b[dest]]=[b[dest],b[j]]
        }
      }
    }
    if(act==='fire')favour(a,0,-2)
  }
  return {next:b,text:log.join(' · ')||'No blows exchanged'}
}

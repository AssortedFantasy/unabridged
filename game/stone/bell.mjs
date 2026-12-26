// The Bell House accepts any full field section. Completed district drills
// open a rescue station, a direct cage to the Register and an optional staff.
// Public crossover for the Cutaway: state.flags.stone.bell.maps[placeId] is
// a 6 x 4 array of B/R/C rows, only after recovering that survey chest.
import {catalog} from './pit.mjs'
import {ground,define} from './ground.mjs'
import {letter,pos,team,officers,incidents,rubbing,caseAt,carry,reach,board,moves,pulse,readRun,success,patients} from './descent.mjs'

define('Breather','Caged breather','Two canisters of lime under a brass grille. The wards collect them and fill them again.','gear tool iron',18,{slot:'head',traits:{dig:2,guard:1,fire:2}})
define('Lifeline','District life line','Eight brass links between each pair of hands on the way down. Good for slinging a litter or hauling a boat.','tool rope',20,{slot:'back',traits:{haul:3,guard:1}})
export const freshBell=()=>({
  crew:['mira','silk'],run:null,tape:[],won:{},chests:[],maps:{},desk:'',page:0,t:0,
  post:'',duty:'',fold:true,box:'',appeal:'',reunion:false
})
const stations=b=>catalog.filter(site=>b.won['@'+site])
const count=b=>Object.keys(incidents).filter(id=>b.won[id]).length
const districts=f=>f.sections.filter(site=>catalog.includes(site))
const eligible=(b,id)=>id==='shed'||((id==='kiln'||id==='sluice')&&b.won.shed)||(id==='steps'&&b.won.kiln&&b.won.sluice)||(id==='lower'&&b.won.steps)
const label=b=>b.crew.map(k=>officers[k][0]).join(' and ')||'No specialists'
const siteName=(c,id)=>c.place(id).name
const paper=c=>c.state.flags.quarry?.home?.plan
const ore=c=>c.trait('dig')>=2||c.rank('craft')>=4?1:0
const duty={
  water:['Stand by the pumps','Drain water after every shift.'],
  roof:['Stand by the roof','Relieve strain after every shift, including mixed loads.'],
  spoil:['Tend the waste bank','Carry away one spoil per shift. This can prevent a full bank for reclamation.']
}
const verdicts={
  district:'The district fund pays for four air on every drill.',
  pension:'Two air on every drill from the tunnel account. A second pair on districts where you hold a charter.',
  settle:'Nett puts two air in the private reserve. Whichever side won, she says, you need a way out.'
}
function budget(c,id){
  const f=c.f,site=id.slice(1),s=id.startsWith('@')?f.plots[site]:null
  const extra=f.verdict==='district'?4:f.verdict?2:0
  return caseAt(id).limit+extra+Number(f.verdict==='pension'&&s?.tenure==='open')*2+
    (s?Math.min(5,s.timber+s.drain)+2*Number(s.done):0)+Number(c.state.bag.quarryLamp>0)*2+
    (f.bell.appeal==='night'?2:0)
}
function specs(c,id){
  const b=c.f.bell,trial=caseAt(id)
  return {id,rule:trial.rule||'',board:trial.grid.join(''),air:budget(c,id),bit:ore(c),crew:b.crew.slice(),rooms:b.fold&&paper(c)?paper(c).map(r=>r.slice()):[],match:id==='@'+c.state.flags.quarry?.home?.site}
}
function load(c,id){
  const b=c.f.bell
  b.tape=[];b.run=specs(c,id);b.t=0
  c.log(caseAt(id).desc)
}
const hold=s=>s.replaceAll('P','passenger ').replaceAll('L','chest ').trim()||'empty'
const lines=r=>team.map((name,t)=>name+' '+letter(pos(r,t))+' · '+(r.ropes[t].length-1)+'/'+reach(r)+' links · '+hold(r.bags[t])).join(' / ')
const key='A–F across, rows 1–4 down. W west, E east, P passenger, L optional chest. D gate, x handle, # wall. B hard, R soft, . gallery. ! vent, ~ smoke.'
const briefing='Move either crew one square. Each spends the same air supply. Reach P to take a passenger, then reel home from any point. Get everyone and both teams home before signing. A1 and F1 are safe. Each sling holds '
export function bellText(c){
  const f=c.f,b=f.bell
  if(b.run){
    const r=readRun(b),id=b.run.id
    return caseAt(id).title+' · pulse '+r.time+' · '+r.left+' air · '+r.home+'/'+patients(r)+' up'+(r.book?' · chest safe':'')+'\n\n'+board(r)+'\n\n'+lines(r)+'\n\n'+
      (success(r)?'Ready to sign. You can keep working for a missing chest.':caseAt(id).desc)+'\n\n'+key+(r.fold?' Air rooms left · '+r.fold+'.':'')
  }
  if(b.desk==='crew')return label(b)+'. Pick up to two. Changes apply to new drills.\n\nDig 2 or craft 4 reduces new cuts by one. '+(ore(c)?'You qualify. ':'')+
    (paper(c)?'Your first air room can cover up to six squares. '+(b.fold?'Packed.':'Left at home.'): 'At Houndfell you can bring over a whole room from the Air Parish.')+
    (c.state.bag.quarryLamp?' The parish lantern gives two air.':'')
  if(b.desk==='county')return 'A rescue test for each complete district section. Props and drains add one air per level, public works add two. Recover L in a successful drill to export that district as a working face at Houndfell. '+stations(b).length+' stations, '+Object.keys(b.maps).length+' rubbings.'
  if(b.desk==='post')return 'The cage runs between the Bell House and each certified outcrop. Call it from a field survey. A single extra crew can stand watch over one outcrop at a time.'+
    (b.post?' Now at '+siteName(c,b.post)+' · '+(b.duty?duty[b.duty][1]:'choose a duty.'):' Choose a posting.')
  if(b.desk==='office')return 'Tupp’s roll of accidents · '+count(b)+'/5 drills. '+(verdicts[f.verdict]||'Nett has hired the room on her own account.')+
    (b.chests.includes('steps')?' The drawings are on the table.':'')+(b.chests.includes('lower')?' The last tally is here.':'')
  return 'Tupp’s rescue school · '+count(b)+'/5 drills. '+label(b)+'. Each move is a rehearsal. Sign a working route to send out the crews. Time away from the table never costs air.\n\n'+
    (b.won.shed?'Try the two side drills to open Nett’s case. A complete field section buys a district drill of your own.':'Start with The pit ponies. West goes to A2, A3 and B3. Reel it home. Change crews to reach the second pony.')
}
function award(c,r){
  const f=c.f,b=f.bell,id=r.spec.id,trial=caseAt(id),fresh=!b.won[id],site=id.slice(1),field=id.startsWith('@')
  const firstBook=r.book&&!b.chests.includes(id)
  if(fresh){
    c.give('coin',field?7:10);c.xp('heart',2)
    c.log(trial.end+' '+(field?'Seven':'Ten')+' coin for the crew.')
  }else c.log('The inspector traces the whole route against the clock and signs the sheet.')
  const old=b.won[id]
  if(fresh||(r.book&&!old.book)||(r.book===old.book&&r.left>old.air))b.won[id]={air:r.left,book:r.book}
  if(firstBook){
    b.chests.push(id)
    if(field){
      b.maps[site]=rubbing(site)
      c.log('In the lining of the box is a ferrous rubbing. The Cutaway at Houndfell can pull a full-sized hill off it. '+b.maps[site].join(' / ')+'.')
    }else c.log(id==='steps'?'Under the plan, in thin brown ink, an instruction to remove the lower stair before the new one goes in.':'Eleven late shifts and the name of the man who sent them down. Nett asks you to stay behind.')
  }
  if(fresh&&id==='shed')c.mark('bell','Rang the rescue bell')
  if(fresh&&id==='lower'){
    c.mark('eleven','Ran a rescue through the disputed tunnel')
    c.give('stoneBreather')
    c.log('Tupp sets his own caged breather down in front of you.')
  }
  if(field&&fresh&&stations(b).length===3){
    c.give('stoneLifeline');c.mark('cages','Linked three districts by rescue cage');c.log('The district crews fit you with a life line of your own.')
  }
  if(field&&firstBook&&Object.keys(b.maps).length===catalog.length){
    c.give('coin',80);c.mark('sheets','A rescue sheet from every district');c.log('They lay the entire country out on the floor and cross it in eight easy strides. Eighty coin from the insurance houses.')
  }
  b.run=null;b.tape=[]
}
function playing(c,add){
  const b=c.f.bell,r=readRun(b),t=b.t
  const draw=(id,label,hint,fn,group='Bell rope',disabled='')=>add('bell'+id,label,{hours:0,hint,group,disabled},fn)
  if(success(r))add('bellSign','Sign the rescue plan',{hours:2,group:'Bell rope',hint:'Finish this trial. '+(r.book?'File the chest too.':'You can return for a chest on another run.')},()=>award(c,r))
  draw('swap','Work the '+team[1-t]+' line','Switch without a pulse.',()=>{b.t=1-t;c.log('You take the '+team[b.t]+' handle.')})
  for(const [m,i,label,reason] of moves(r,t)){
    const cmd=[t,m,i],after=reason?null:pulse(readRun(b),cmd)
    const msg=reason||((r.left-after.left)+' air → '+after.left+'. '+(m==='w'?'Return with all cargo.':m==='p'?'Push smoke back to the vents.':m==='f'?'Open rock, quench vents and stop smoke inside this room.':'')+' '+(after?board(after):''))
    draw(m+i,label,msg,()=>{
      b.tape.push(cmd);c.log(label+'. '+lines(after)+'. '+after.left+' air.')
    },team[t]+' at '+letter(pos(r,t)),reason||(after.left<0?'Not enough air.':''))
  }
  if(b.tape.length){
    draw('undo','Reverse one pulse','Restore all air, smoke, cable and cargo.',()=>{b.t=b.tape.pop()[0];c.log('The glass beads go back up the wire.')})
    draw('rewind','Restart this drill','Keep the same specialists.',()=>{b.tape=[];b.t=0;c.log('Tupp rolls the cloth back to the first mark.')})
  }
  draw('rules','Read the air rules','Smoke, rock, reels, valves and handoffs.',()=>{
    c.log(briefing+carry(r)+'. Each pulse costs one air, plus two for black rock, one for red, less your pick bonuses. Backtracking along your own cable winds in slack.\n\nSmoke spreads one open square per pulse. After it moves, pay one extra air for each crew in smoke. Reverse the fan to blow smoke back to the vents for one pulse. Reeling home costs one extra per full three links and one per smoky square along the rope unless Wisp helps. Adjacent crews can pass cargo. A partner on x lets you open D.')
    if(r.fold)c.log('Stand inside a room from your parish of up to six squares to unfold it once. '+r.spec.rooms.filter(x=>x[2]*x[3]<=6).map(([x,y,w,h])=>letter(x+6*y)+' '+w+'×'+h).join(', ')+'.')
  })
  draw('quit','Put the model away','Discard this attempt and change crews or drills.',()=>{b.tape=[];b.run=null;c.log('Tupp loosens the winding key.')})
}
function offer(c,add,id){
  const b=c.f.bell,q=caseAt(id),best=b.won[id]
  add('drill'+id,q.title+(best?' ✓ '+best.air+' spare'+(best.book?' · chest':''):''),{group:id.startsWith('@')?'District tests':'Accident book',hours:0,hint:q.desc+' '+(budget(c,id)+(b.crew.includes('aunt')?5:0))+' air.'},()=>load(c,id))
}
function office(c,add){
  const b=c.f.bell
  add('bellStory','Ask why the model has two stairs',{hours:0,group:'The hospital drawings'},()=>{
    c.log('“When the hospital fell in,” says Nett, “the steward showed the coroner the plan. Two ways out. Somebody must have gone the wrong way.”\n\nShe turns a little wooden screw. A staircase comes down on the table. A second follows it from the other side.\n\n“On the day of the fall there were no stairs at all. I took him his lunch down a ladder.”')
  })
  if(!b.box&&b.chests.includes('steps')){
    add('bellPlan','Lay one drawing over the other',{group:'The hospital drawings',hint:'Nett can bring the rescue school as a witness to the inquest.'},()=>{
      b.box='seen';c.mark('stair','Showed where the hospital stairs had been')
      c.log('The ink on one plan is an inch farther over than the ink on the other. Each draughtsman had ended his sheet short of the far wall. Laid together, the missing inch fills with people.\n\nTupp will testify for Nett. Any existing settlement stands.')
    })
  }
  if(!b.reunion&&b.box&&b.chests.includes('lower')){
    add('bellBoy','Read the name at the foot',{group:'The hospital drawings',hint:'Meet the person who signed the order.'},()=>{
      b.reunion=true
      c.log('Tupp puts a finger over the name on the tally sheet. For a moment it looks as though he is trying to rub it out. Under his hand the letters are the same size as the ones he paints on the little doors.\n\n“I rang them down,” he says. “The man who told me to do it was halfway home. I was thirteen. I knew about the stairs.”\n\nNett turns a chair round for him. “You’d better tell us the rest.”')
    })
  }
  if(b.reunion){
    for(const [id,label,hint,story] of [
      ['night','Pay a second bell keeper','Two extra air on new drills.','One boy has the right to ring them down. Another, paid out of a different pocket, has the right to ring them back up.'],
      ['day','Fund a traveling pump','On staffed districts, clear both water and your chosen hazard.','A white pump cart sets out behind the district crews. Tupp pulls it for the first mile himself.']
    ])if(b.appeal!==id)add('bellFund'+id,label,{group:'Annual accounts',hours:2,hint:hint+' Replaces the previous grant.'},()=>{
      b.appeal=id;c.log(story);c.mark('watch','Rewrote the rescue school’s orders')
    })
  }
}
export function bell(c,add){
  const f=c.f,b=f.bell
  if(b.run)return playing(c,add)
  const draw=(id,label,hint,fn,group='Bell House',disabled='')=>add('bell'+id,label,{group,hours:0,hint,disabled},fn)
  const choose=(id,label,hint)=>{if(b.desk!==id)draw('view'+id,label,hint,()=>{b.desk=id;b.page=0;c.log(hint)})}
  choose('','Accident book','Run the five rescue drills.')
  choose('crew','Pick the crews','Choose two specialists. The ordinary hands come free.')
  choose('county','District models','Survey all four beds of a level to order its model.')
  choose('office','Speak to Nett','Why is she paying to have a model made?')
  if(stations(b).length)choose('post','Dispatch and cages','Post a district crew or take a rescue cage.')
  if(!b.desk){
    for(const id of Object.keys(incidents))if(eligible(b,id))offer(c,add,id)
  }else if(b.desk==='crew'){
    for(const [k,[name,hint]] of Object.entries(officers)){
      const inTeam=b.crew.includes(k)
      draw('hand'+k,(inTeam?'Release ':'Take ')+name,hint,()=>{
        b.crew=inTeam?b.crew.filter(s=>s!==k):[...b.crew,k];c.log(label(b)+'.')
      },'Specialists',!inTeam&&b.crew.length===2?'Release another specialist.':'')
    }
    if(paper(c))draw('air',b.fold?'Leave the parish plan':'Pack the parish plan','Use one room to open a smoke-free shelter.',()=>{b.fold=!b.fold;c.log(b.fold?'You fold up the parish.':'The plan stays home.')})
  }else if(b.desk==='office')office(c,add)
  else{
    const posts=b.desk==='post',all=posts?stations(b):districts(f)
    if(all.length>6)draw('next','More districts','Return to the beginning after the last district.',()=>{b.page=(b.page+1)%Math.ceil(all.length/6);c.log('You turn the board round.')})
    for(const site of all.slice(b.page*6,b.page*6+6)){
      if(!posts){offer(c,add,'@'+site);continue}
      add('cage'+site,'Cage to '+siteName(c,site),{group:'Rescue cages',hint:ground[site].name+'.'},()=>{
        c.move(site);c.log('The walls go past as fast as the pages of a book.')
      })
      if(site!==b.post)draw('post'+site,'Staff '+ground[site].name,'Move the extra crew here.',()=>{
        b.post=site;b.duty=b.duty||'roof';c.log('You send the crew to '+ground[site].name+'. '+duty[b.duty][1])
      },'District office')
    }
    if(posts&&b.post){
      for(const [id,[name,hint]] of Object.entries(duty))if(id!==b.duty)draw('duty'+id,name,hint,()=>{b.duty=id;c.log(hint)},'Orders')
      draw('remove','Recall the crew','Stand down all duties.',()=>{b.post='';b.duty='';c.log('The crew return their tools.')},'Orders')
    }
  }
}

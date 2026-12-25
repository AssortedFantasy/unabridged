import {keys,houses,actor,people,like,gain,sum,feud,talk,count} from './shared.mjs'

export const law=[['Toll gates','Free passage'],['Seal the rolls','Publish the rolls'],['Restore Rian','Two stewards','Elected assembly']]
const clauses=[
 ['Quit the border duty','Foreigners and people born on the wrong side of a mirror may pass without leaving blood. Pike loses the pay of half its troops.'],
 ['Names of the hired dead','Anyone can read the list of people sold to the palace and find their surviving family. Buyers will also be named.'],
 ['Succession','The prince reigns alone, you and Tuesday share a regency, or the parishes send members here to make the laws.']
]
const gifts={
 Pike:['Promise Linn the orchard levy','By the time Lace hears her trees have been marked for the cut Linn has two regiments of cavalry fitted out with wooden horses.','Leave Linn in charge of the orchard patrols. Costs 2 standing with Fig.'],
 Fig:['Offer Lace the powder stores','“We shall use it to lift the stumps,” she says. They start with the ones immediately under the barracks.','Surrender Pike’s powder to the pickers. Costs 2 standing with Pike.'],
 Veil:['Mortgage the boats to Viol','“Security,” says Viol. The first thing he does with his is to have a bath run on deck. He says he likes the sensation of being afloat twice.','Put Viol in charge of funerals. Costs 2 standing with Reed.'],
 Reed:['Release the ferries from debt','The oldest boat in the fleet lifts three inches out of the water. “All those years,” says Mother Otter, “I never once thought of weighing the paper.”','Cancel a generation of interest. Costs 2 standing with Veil.']
}
const overrule={
 Pike:'Linn calls the little court clerk over and has him write down where he was and what he saw at such and such an hour. “If they ask you in thirty years I want you to tell them I voted against it.”',
 Fig:'Lace has a second mask on under her first. She takes both off before casting her vote, so the pickers can see just how she feels about it.',
 Veil:'“I dislike the look of my name there.” He spits delicately on his sleeve and tries to rub it off.',
 Reed:'From inside the big sleeve Mother Otter produces a string of knots. One tight new knot joins the others.'
}
function scores(f){
  return keys.map(k=>{
    const p=houses[k],fit=f.draft.map((n,i)=>p.law[i]===n?1:0).reduce((a,b)=>a+b)
    const voice=like(f,k)
    const regard=voice>=4?2:voice>=2?1:voice<0?-1:0
    const friend=!!(f.letters[k]&&sum(f,k)>=3)
    const lover=+!!f.kept[k]
    const due=!!f.debts[k]
    const n=fit+regard+Number(friend)+lover+(due?4:0)
    return {k,n,fit,regard,friend,lover,due,back:n>=4}
  })
}
export function votes(f){
  const rows=scores(f)
  for(const k of ['Pike','Veil'])if(feud(f,k)){
    const left=rows.find(r=>r.k===k),right=rows.find(r=>r.k===houses[k].rival)
    if(left.back&&right.back){
      const lose=left.n>=right.n?right:left
      lose.back=false;lose.pout=true
    }
  }
  return rows
}
const text=(f,row)=>row.k+' '+row.n+' · '+(row.back?'aye':row.pout?'feud':'nay')+' · '+houses[row.k].want
export function councilScene(c){
  const f=c.f
  if(!f.session||f.crowned||c.at!=='miStair')return
  const rows=votes(f)
  return ['The Antler Diet · '+rows.filter(r=>r.back).length+' of 3 votes needed. '+f.draft.map((n,i)=>law[i][n]).join(' · ')+'.',
    rows.map(r=>text(f,r)).join('\n'),
    'At 4 points a house votes aye. Each feud blocks the weaker aye (Pike and Veil win ties). End a feud with two letters and one ring in each house. Switch speakers to use personal standing.'].join('\n\n')
}
function pass(c,method){
  const f=c.f
  const rows=votes(f)
  f.crowned=method
  f.speaker=actor(f)
  f.cabinet=rows.filter(r=>r.back).map(r=>r.k)
  const [r,s,g]=f.draft
  c.log(({vote:'The clerk is only nine. You can see the tip of her tongue following the little strokes of the pen as she enters in the book the names of those who voted aye. “That’s my first government,” she says.',force:'The soldiers come in through the long windows. The clerk gets up and gives one of them her stool. He can’t write. She has to stand and show him how to make a little cross.',break:'“Did we consult the people in the glass?” says Tuesday. Nobody can remember having asked. The black surface of the table turns briefly to a field of hands. The clerk loses count at a thousand.'})[method]+'\n\n'+[
    'Rian makes it to the edge of the throne on the third try. There’s a little cushion at his feet to catch the blood. He kicks it away so people will be able to see exactly what it costs to sit up here at the head of things.',
    'You drag a second chair up from the nursery. The two of you agree on a system of government by turns, with the privilege of a casting vote in the event of a tie going to the one who’s done least talking. An era of profound silence opens in the wood.',
    'They take the windows down and lay them on the ground. Anyone may stand on one and have the floor till the glass breaks. The first member, a very small woman in slippers, holds it well into the night.'
  ][g])
  c.log((r?'A cart laden with beds, pots and children comes through the gate at a great clatter. The soldier on duty stands to attention with tears in his eyes. He has gone six years without seeing his people.':'Every hundred yards on the road a little penny whistle blows. A woman comes out of a hut to take your money with a long spoon.')+'\n\n'+(s?'Lace reads the roll from the first window. The families of the dead sing back the names they knew them by at home.':'The roll goes into an iron chest. Tuesday walks along behind it, a little space back, as if it’s a funeral.'))
  c.mark(['prince','twins','parliament'][g],['Restored the hunted prince','Took office with your own reflection','Elected an assembly in the looking glass'][g])
  if(method==='vote'){c.mark('pact','Won a majority at the Antler Diet');c.give('coin',9)}
  if(f.cabinet.length===4)c.mark('union','Brought all four houses into government')
  c.give('miSeal')
  c.xp(method==='force'?'blade':'heart',3)
  c.log('A little red hand comes out from under the lowest step and rattles a spoon against your ankle. Six fingers. The staircase shivers all the way up to the gallery.')
}
export function council(c,add){
  const f=c.f
  if(!f.session||f.crowned||c.at!=='miStair')return
  const group='Articles of government'
  for(const [i,options] of law.entries())for(const [n,label] of options.entries())if(f.draft[i]!==n){
    add('law'+i+n,label,{group,hours:0,hint:clauses[i][1]},()=>{
      f.draft[i]=n
      c.log('The clerk crosses out one line under “'+clauses[i][0]+'”. The house agents begin their sums again.')
    })
  }
  const rows=votes(f), total=rows.filter(r=>r.back).length
  add('audit','Read the division list',{group,hours:0},()=>{
    c.log('Votes for '+people[actor(f)]+'. Personal standing gives +1 at 2, +2 at 4 or −1 below zero. Add 1 for a letter with at least 3 combined standing, 1 per matching article, 1 for a tryst, 4 for a bargain. Four votes of confidence in a house win its seal, subject to feuds.\n\n'+
      rows.map(r=>r.k+' · articles '+r.fit+', speaker '+r.regard+', letter '+Number(r.friend)+', lover '+r.lover+', bargain '+(r.due?4:0)+' = '+r.n+'.'+(r.pout?' Withheld over feud.':'')).join('\n'))
  })
  for(const k of keys){
    if(f.debts[k])continue
    const p=houses[k],group='Whips and bargains'
    if(!f.debts[p.rival]||f.debts[p.rival]!=='grant')add('give'+k,gifts[k][0],{group,hint:gifts[k][2]+' +4 votes of confidence. A debt falls due later.'},()=>{
      f.debts[k]='grant'
      gain(c,p.rival,-2)
      c.log(gifts[k][1])
    })
    if(f.secrets[k])add('force'+k,'Blackmail '+p.name,{group,hint:'Secret for +4 confidence. Expect reprisals.'},()=>{
      f.debts[k]='force'
      delete f.secrets[k]
      c.log(overrule[k])
    })
  }
  add('pass','Put the articles to the vote',{group:'The division',hours:3,hint:'Bind the settlement and close the embassies. 9 coin.',disabled:total<3?'Win three house votes.':''},()=>pass(c,'vote'))
  if(f.letters.Pike||f.fell)add('swords','Enforce the draft at swordpoint',{group:'The division',hint:'Skip the vote. One extra grievance against your government.'},()=>pass(c,'force'))
  if(f.letters.Reed||count(f)>=2||f.tue)add('hands','Give the dead the casting vote',{group:'The division',hint:'Skip the vote. The dead will collect a debt. Tuesday can always do this.'},()=>pass(c,'break'))
}

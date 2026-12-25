// Documentary exercises. Each state contains a plain chronological ledger.
// Choices are computed from the board, so preview, rewind and real play agree.
import {courses,menu,title} from './common.mjs'
const moors=['east','north','west','south']
const points=[[1,0],[0,1],[-1,0],[0,-1]]
const coord=([x,y])=>'('+x+', '+y+')'
const mm=([x,y])=>x+'_'+y
function traverse(t){
  const path=[[0,0]],seen=new Set(['0_0'])
  let double=0,error=''
  for(const [dir,length] of t.turns){
    const [i,j]=points[dir]
    for(let k=1;k<=length;k++){
      const [a,b]=path.at(-1),p=[a+i,b+j]
      if(p[0]<0||p[0]>6||p[1]<0||p[1]>4) error='Outside the manor (east 0–6, north 0–4).'
      else if(seen.has(mm(p))&&(mm(p)!=='0_0'||k!==length)) error='The line may not touch itself before closing.'
      else if(path.length>1&&a===0&&b===0) error='The boundary is already closed.'
      if(error) return {error}
      double+=a*p[1]-b*p[0]
      seen.add(mm(p));path.push(p)
    }
  }
  const closed=path.length>2&&mm(path.at(-1))==='0_0'
  // Centre of the well lies at 2.5 east, 2.5 north of the south stone.
  const well=path.slice(1).filter(([x,y],n)=>x>2.5&&(y>2.5)!==(path[n][1]>2.5)).length%2
  return {path,closed,area:Math.abs(double)/2,well}
}
const survey={
  initial:()=>({turns:[],span:4}),
  description(t){
    const q=traverse(t)
    return [
      'Manor · east 0–6, north 0–4. Start and end at (0, 0). Enclose the well at (2½, 2½). Do not cross or retrace. Ten lengths allowed.',
      'Rod setting · '+t.span+'   Position · '+coord(q.path.at(-1))+'   Lengths used · '+t.turns.length,
      t.turns.map(([d,n])=>moors[d]+' '+n).join(' → '),
      q.closed?'Enclosed area '+q.area+' · well '+(q.well?'inside':'outside'):'For a rectangle multiply width by height. The parish wants 12, the tenant 16.'
    ]
  },
  choices(t,put){
    const q=traverse(t)
    if(!q.closed){
      for(let n=1;n<=6;n++)if(t.span!==n)put('rod'+n,'Set '+n+' rod'+(n>1?'s':''),'Set the length of the next leg. Does not lay a boundary.',()=>{t.span=n;return 'Line set to '+n+'.'},'','Rod setting')
      if(t.turns.length<10) moors.forEach((key,d)=>{
        const r=traverse({...t,turns:[...t.turns,[d,t.span]]})
        put(key,'Lay '+t.span+' '+key,r.error||'New endpoint '+coord(r.path.at(-1))+'.',()=>{
          t.turns.push([d,t.span]);return 'You drive the pin at '+coord(r.path.at(-1))+'.'
        },r.error)
      })
    }
  },
  verdict(t){
    const r=traverse(t)
    if(!r.closed||!r.well||![12,16].includes(r.area)) return null
    return r.area===12?
      ['parish','Confirm the parish common','The clerk leaves four rods outside the rent line. They will be cut for the poor in October. The tenant asks who is going to keep the boys off his wheat.']:
      ['tenant','Enter the tenant’s measure','The tenant puts his thumb on the figure. On the road home you pass two girls carrying the baskets they had expected to fill at haymaking.']
  },
  hint:'Four right angles suffice. On a four-rod north edge, choose three east for the common, four for the tenant. Walk back to the stone.'
}

const deeds=[
  ['A · Release of the mill', 'Year 3, first frost. “Under the green seal of Adam Bal. Witness the river keeper and Jos of Fair Hill.” The wax is red under a green wash.'],
  ['B · A farm in trust', 'Year 5, before the thaw. “I let the meadow to the six named households for the term of one life.” Blue wax. Witnessed by Marten of the Well in the tenth year of her office.'],
  ['C · Conveyance to the school','Year 6, summer. “The six households release all interest.” A full blue seal. Entered on paper from the city mill bearing the figure of an open hand.'],
  ['D · Deed of repair','Year 7, clear season. “Out of the hay price they shall maintain the mill road.” Signed Jos of Fair Hill, red silk through a blue seal. The field grant is copied on the back.']
]
const rolls=[
  ['Seal book','The office used white wax until the second month of year 4, then blue for all finished acts. Neither green nor red was admitted. Silk changed with the clerk.'],
  ['List of deaths','Adam Bal died in the rain of year 4. The river keeper died in year 3 on the last day of winter. Jos of Fair Hill died in year 8.'],
  ['Mill accounts','First piece of paper with an open hand, made in the first week of year 7. Sent under cover to the clerk with the account for his silk.'],
  ['Oath book','Marten of the Well put her name to the oath in winter. The clerk paid her tenth winter’s wages before the thaw of year 5.']
]
const law={
  initial:()=>({chosen:0,except:[],comments:[]}),
  description:t=>[
    'Strike the two false copies. Select a paper and cite an outright contradiction. A bad citation has no standing. The remaining papers will go to the hearings.',
    deeds.map(([a,b],i)=>(t.except.includes(i)?'Struck · ':i===t.chosen?'Selected · ':'')+a+'\n'+b).join('\n\n'),
    rolls.map(([a,b])=>a+' · '+b).join('\n'),...t.comments.slice(-2)
  ],
  choices(t,put){
    for(const [i,[name]] of deeds.entries())if(i!==t.chosen&&!t.except.includes(i))put('deed'+i,'Select '+name,'Examine this copy.',()=>{t.chosen=i;return name+'.'},'','Papers')
    for(const [i,[name,body]] of rolls.entries())put('cite'+i,'Cite '+name.toLowerCase(),body,()=>{
      const j=t.chosen
      const found=(j===0&&i===0)||(j===2&&i===2)
      const line=deeds[j][0]+' · '+(found?i===0?'Neither colour could have left the seal room that year. Strike the release.':'The grant predates the paper. Strike the conveyance.':'The '+name.toLowerCase()+' does not disprove this act.')
      t.comments=[...t.comments.slice(-1),line]
      if(found){t.except.push(j);t.chosen=deeds.findIndex((_,d)=>!t.except.includes(d))}
      return line
    },'','Objections')
  },
  verdict:t=>t.except.length===2?['trust','Confirm the surviving trust','The grant is for one life. No one wrote down whose. The school keeps a share of the hay money in return for repairing the road. The tenants go home with a claim that will outlive at least five of them.']:null,
  hint:'A thread is not wax. Question the seal on the release and the age of the sheet on the conveyance.'
}

const families=['Limeburners','Carters','Ferrymen']
const losses=[[1,1,2],[1,2,1],[2,1,1],[1,1,1]]
const ward={
  initial:()=>({heat:[3,3,3],turns:[],quilts:1}),
  description:t=>[
    'Four watches. At each, bring the stove to one household for +3 warmth. The weather then takes its toll. Keep all households at 1 or above. A spare quilt transfers one point for free.',
    families.map((k,i)=>k+' · '+t.heat[i]).join('   '),
    losses.map((v,i)=>(i===t.turns.length?'Next · ':'')+'Watch '+(i+1)+' loses '+v.join('/')+(t.turns[i]!=null?' · served '+families[t.turns[i]]:'')).join('\n'),
    t.heat.some(v=>v<1)?'The cold has forced a household out. Rewind the slate to try a different round.':''
  ],
  choices(t,put){
    if(t.turns.length===4||t.heat.some(v=>v<1))return
    for(const [i,fam] of families.entries()){
      const after=t.heat.map((v,k)=>v+(i===k?3:0)-losses[t.turns.length][k])
      put('heat'+i,'Bring the stove to the '+fam,'Result · '+after.join('/'),()=>{
        t.heat=after;t.turns.push(i)
        return ['The men sleep against the wall with their boots round the stove.','One boy leans forward to see his shadow shrink on the stone.','The old ferryman gets three letters out from under his coat and sets them out to dry.'][i]
      })
      if(t.quilts&&t.heat[i]>1)for(let j=0;j<3;j++)if(j!==i)put('quilt'+i+j,fam+' → '+families[j],'Move one warmth. One transfer allowed.',()=>{
        t.quilts=0;t.heat[i]--;t.heat[j]++;return 'It takes two people to lift the quilt.'
      },'','Move a quilt')
    }
  },
  verdict:t=>t.turns.length===4&&Math.min(...t.heat)>0?['winter','Submit the relief schedule','The boat arrives at dawn with the wrong cargo. For the first hour of daylight nobody has the courage to go downstairs and tell the families. Maret puts on her coat.']:null,
  hint:'Let the Ferrymen have first turn and the Carters second. The Limeburners need help before the third frost.'
}

const rain=[1,3,2,0,2,1,3]
const outlets=[
  ['house','Feed the ward',2,0],['mill','Feed the mills',0,2],['both','Split the head',1,1],
  ['fast','Flush both races',2,2],['save','Hold the gates shut',0,0]
]
// The first dispatch determines whose night receipts can be proved at the
// Commission. Slates already in progress without a dispatch keep the old brief.
const dispatch=(house,mill)=>house>=3?mill>=3?'both':'ward':mill>=3?'mills':'missed'
const receipts={
  pending:'Before the night boats leave at the end of watch 2, get at least 3 to the ward or 3 to the mills. Each boat that can leave gives its witness a stronger case at the Commission.',
  missed:'Both boats ran aground. Undo a watch and get 3 measures to at least one landing by watch 2.',
  ward:'Only the ward boat got away. Maret’s receipt shows how many sheets went to the laundry. The number is odd.',
  mills:'Only the mill boat got away. Cam finds the weight of the missing sacks entered as passengers.',
  both:'Both boats got away. Cam lays the list of passengers over Maret’s laundry bill. At every name a little hole in the paper lets through the number of a bed.',
  head:'You have proved that both users could have had water. The receipts for loss of grinding time are still legible. Cam turns the stack over and weighs it in his palm.'
}
const tide={
  initial:()=>({pool:5,house:0,mill:0,turns:[],dispatch:'pending'}),
  description:t=>[
    'Start with 5 measures. Let out water FIRST, then the river adds the printed inflow. Keep the pond between 1 and 6 after each inflow. Supply at least 7 to the ward and 6 to the mills over seven watches.',
    t.turns.length<7&&receipts[t.dispatch],
    'Pond '+t.pool+'   Ward '+t.house+'/7   Mills '+t.mill+'/6',
    rain.map((v,i)=>(t.turns.length===i?'Next · ':'')+'Watch '+(i+1)+' · +'+v+(t.turns[i]?' · '+t.turns[i]:'')).join('\n'),
    t.pool>6?'The head wall is lost. Rewind.':t.pool===0?'The upper reach is dry. Rewind.':
    t.turns.length===7&&(t.house<7||t.mill<6)?'Short delivery. Undo a watch to adjust the allocation.':''
  ],
  choices(t,put){
    if(t.turns.length>=7||!t.pool||t.pool>6||t.dispatch==='missed')return
    const flow=rain[t.turns.length]
    for(const [id,label,h,m] of outlets){
      const result=t.pool+flow-h-m
      put(id,label,'Send '+h+' to ward, '+m+' to mills. End with '+result+' in the pond.',()=>{
        t.house+=h;t.mill+=m;t.pool=result;t.turns.push(label)
        if(t.dispatch&&t.turns.length===2)t.dispatch=dispatch(t.house,t.mill)
        return 'The marker settles at '+result+'.'
      },h+m>t.pool?'Insufficient head before the inflow.':'')
    }
  },
  verdict:t=>t.turns.length===7&&t.pool>=1&&t.pool<=6&&t.house>=7&&t.mill>=6?[t.dispatch||'head','File the water account',receipts[t.dispatch||'head']]:null,
  hint:'Split the first watch, then flush both races with the four measures left. Keep the gates shut during the dry watch.'
}

const assayMoves=[
  ['fire','Charge the fire','Raise heat by 3, up to 6.',t=>{t.heat=Math.min(6,t.heat+3)}],
  ['slag','Draw off slag','At heat 4 or higher remove two slag and spend 1 heat.',t=>{t.slag=Math.max(0,t.slag-2);t.heat--},t=>!t.slag||t.heat<4],
  ['hammer','Work the bar','At heat 2–5 gain 2 strength if clean, otherwise 1. Lose 1 heat.',t=>{t.strength+=t.slag?1:2;t.heat--},t=>t.heat<2||t.heat>5],
  ['temper','Hold it at red','At 1–3 heat, add 2 strength once without heat loss.',t=>{t.held=true;t.strength+=2},t=>t.held||t.heat>3||!t.heat],
  ['cool','Cool on the rack','Lose 2 heat.',t=>{t.heat=Math.max(0,t.heat-2)},t=>!t.heat]
]
const assay={
  initial:()=>({heat:2,slag:4,strength:0,turns:[]}),
  description:t=>[
    'Heat '+t.heat+'/6   Slag '+t.slag+'   Strength '+t.strength+'/6   Tongs '+(8-t.turns.length)+' moves left',
    'Finish with no slag, strength at least 6 and heat no higher than 2. The assay is a reconstruction on a slate.',
    t.turns.join(' → ')
  ],
  choices(t,put){
    if(t.turns.length>=8)return
    for(const [id,name,hint,run,no] of assayMoves)put(id,name,hint,()=>{
      run(t);t.turns.push(name)
      return 'Heat '+t.heat+', slag '+t.slag+', strength '+t.strength+'.'
    },no?.(t)?'The bar is outside this operation’s range.':'')
  },
  verdict:t=>!t.slag&&t.strength>=6&&t.heat<=2?['iron','Break the finished coupon','A shallow shell of dark metal breaks away from the centre. The old lift bar in the court display case has the same flaw running right through the middle.']:null,
  hint:'One charge gets the heat to 5. Draw off the slag twice, then finish at red after two strokes on the bar.'
}

const hands=[['west','Western arm',[1,1,0]],['east','Eastern arm',[0,1,1]],['moon','Lunar rim',[1,0,2]]]
const orient=(rings,delta,sign)=>rings.map((x,i)=>(x+sign*delta[i]+8)%8)
const star={
  initial:()=>({rings:[0,0,0],turns:[]}),
  description:t=>[
    'Set the clock to 3 / 5 / 5 in at most seven turns. Each ring runs from 0 to 7 and wraps to zero. Reverse a lever to subtract its movement.',
    'Readings · '+t.rings.join(' / ')+'   Turns left · '+(7-t.turns.length),
    hands.map(([,name,d])=>name+' · '+d.join('/')).join('\n'),
    t.turns.join(' → ')
  ],
  choices(t,put){
    if(t.turns.length===7)return
    for(const [id,name,d] of hands)for(const dir of [1,-1]){
      const target=orient(t.rings,d,dir),label=name+(dir>0?' +':' −')
      put(id+(dir===1?'Up':'Down'),label,'Will read '+target.join('/'),()=>{
        t.rings=target;t.turns.push(label)
        return 'The pointer lifts. '+target.join(' / ')+'.'
      })
    }
  },
  verdict:t=>t.rings.join('')==='355'?['day','Publish a corrected date','The eclipse was real. The surcharge for working during the eclipse was collected twice. Ilse dates the correction with deliberate care.']:null,
  hint:'The western and eastern arms account for the whole middle reading. Put two turns on the west, three on the east. Use the rim for what remains.'
}

const cases={survey,law,ward,tide,assay,star}
export function start(f,k){
  f.practice={k,t:cases[k].initial(),past:[]}
  f.page='case'
}
export function caseView(f){
  const {k,t}=f.practice,p=cases[k],d=courses[k],out=p.verdict(t)
  return [title(k)+' · '+d.teacher,d.start,...p.description(t),out&&out[2]].filter(Boolean).join('\n\n')
}
export function exercise(c,add,finish){
  const f=c.f,{k,t,past}=f.practice,p=cases[k],out=p.verdict(t)
  const button=menu(add,'Slate'),controls=menu(add,'Examination')
  if(out){
    add('attest',out[1],{hours:2,group:'Examination',hint:'File a permanent finding. Receive the licence and its instrument.'},()=>{
      f.verdicts[k]=out[0];f.practice=null;f.page='course'
      c.log(out[2]);finish(k)
    })
  }else p.choices(t,(id,label,hint,run,disabled,group)=>button(id,label,hint,()=>{
    if(past.length===24)past.shift()
    past.push(JSON.parse(JSON.stringify(t)))
    c.log(run())
  },disabled,group))
  if(past.length)controls('undo','Undo the last entry','Return to the previous state of the slate.',()=>{
    f.practice.t=past.pop();c.log('You sponge off the last entry.')
  })
  controls('clear','Rewind the exercise','Start this practical again.',()=>{
    start(f,k);c.log('A clean slate.')
  })
  controls('hint','Ask '+courses[k].teacher+' for help','Receive a concrete solution hint.',()=>c.log(p.hint))
}

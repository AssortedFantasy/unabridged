// A crossing of the two assemblies. Only marks cross the module boundary.
// Digits are paired interjections. Letters, which occur only once, are words
// of the surviving motion. The scratch history is bounded by thirteen cuts.
const pages=[
  {
    title:'A power of attorney',left:'1A23',right:'312CB',
    words:['','Carried','Contrary','Seconded'],motion:['The operator','shall answer for','Patience'],
    lead:'In the back of the cupboard you find your first public speech. It was delivered in your absence, to a room of empty chairs. On the other spool the small voice that supplied all the objections is asking for the use of your name.',
    yes:['Commission a fourth signature at Sugar’s press. You may transfer the penalties to a printed company.',
      '“You’re willing?” Patience asks. You put your head on the side and hear the operator say yes. There is no denying the resemblance. She takes a long pin out of her hair and pricks you on the arm to be quite certain.','proxy'],
    no:['Patience lends an extra stamp and a standing officer for stolen voices. Settle future complaints free at the press.',
      'Patience signs on the narrow line. The nib goes through the page. “I ought to have two surnames,” she says. “I’ve never been called so much as Miss.”','surety']
  },{
    title:'The price of applause',left:'4132A',right:'14C2B3',
    words:['','Payday','House full','Laugh','Bells'],motion:['The theatre','shall compensate','the women'],
    lead:'Every week a woman came to the stage door with a bill for the washing. Every week a man came to the laundry with a bill for the use of the women’s names on the posters. They usually passed one another on the same small bridge.',
    yes:['Sever any surviving monitor and open the paid linen shift on the roof.',
      'The treasurer puts his finger into each woman’s pay envelope to show how little is left for him. The last one has put a needle in hers.','pay'],
    no:['Keep a copy of the laughter, a fee of 12 coin and the right to play it at future meetings.',
      'A man from the theatre comes down with a barrow to collect the week’s laughter. It was a very bad week for happiness. You can see the cobbles through what he’s got in the bottom of it.','clap']
  },{
    title:'A right of audience',left:'31A425',right:'23541BC',
    words:['','Stand','Please','Swear','Wait','Sit'],motion:['The prisoner','shall hear','the judge'],
    lead:'The court keeps a little copy of every sentence the judges say. There is an afternoon in there when the eldest judge forgot to take his chains of office off before lying down beside his sleeping wife. It was a hot afternoon. The little links went into her skin.',
    yes:['Give Nell the judge’s private hour. An affidavit for a further case and the right to clear a stolen voice.',
      'The old man says, “Dorothy, do you ever think I should have been a doctor?” His wife turns over with a pillow against one ear. “Not if you were going to talk to me about that too.”\n\nFor the rest of the afternoon Nell sits very still. Other people’s lives are such a restful thing to listen to.','judge'],
    no:['Bring Nell to the bench. Secure a separate discharge, leaving the original judgment in the record.',
      'She starts by telling the judge how much a pear should cost. By the time she gets to the death of her brother the judge has quietly crossed out the order that keeps her at work inside the prison.','spoke']
  }
]
const save=t=>[t.left,t.right,t.hold,t.out]
const current=f=>pages[f.splices.length]
const motion=(p,k)=>p.motion[k.charCodeAt(0)-65]
const name=(p,k)=>!k?'—':p.words[k]||motion(p,k)
const line=(p,s)=>s?[...s].map(k=>name(p,k)).join(' / '):'—'
const ends=t=>[t.left[0],t.left.at(-1),t.right[0],t.right.at(-1),t.hold]
const label=['I left','I right','II left','II right','pin']
const shown=t=>[0,1,2,3,4].filter(i=>ends(t)[i]&&!(i===1&&t.left.length<2)&&!(i===3&&t.right.length<2))
const take=(t,i)=>{
  if(i===4)t.hold=''
  else{
    const key=i<2?'left':'right'
    t[key]=i%2?t[key].slice(0,-1):t[key].slice(1)
  }
}
const empty=p=>({left:p.left,right:p.right,hold:'',out:'',past:[]})
const sentence=(p,s)=>[...s].map(k=>motion(p,k)).join(' ')
const available=c=>c.done('disgrace:choir')||c.done('disgrace:laundry')
function finish(c,key){
  const f=c.f,p=current(f)
  const veto=key==='veto'
  const [hint,log,mark]=veto?['Earn the names of the missing hands. Block the tap and claim back pay.',
    'All fourteen shirts have put in a word for their owners. One of the girls comes over to see what a veto looks like. “Oh,” she says, “I can do that.” She takes a piece of chalk and puts a thick bar through the agreement on each side of the bridge.','veto']:p[key]
  c.log(log+'\n\n'+hint)
  c.mark(mark,veto?'Exercised the laundresses’ veto':sentence(p,key==='yes'?'ABC':'CBA'))
  if(['pay','veto'].includes(mark))f.silence=true
  if(['clap','veto'].includes(mark)){c.give('coin',12);c.give('confessionBootleg')}
  if(mark==='judge')f.affidavit=true
  if(mark==='spoke')f.release=true
  f.splices.push(mark);f.reels=null;f.desk='';c.xp('lore',2)
}
export function stock(c,add){
  const f=c.f
  if(!available(c)||!current(f))return
  const p=current(f)
  add('minutes',f.reels?'Return to the meeting rolls':'Play the meeting rolls',{hours:0,group:'Patience’s company',
    hint:p.title+'. Remove applause to recover a motion. '+(f.splices.length===2&&!f.done?'Needs a judgment.':''),
    disabled:f.splices.length===2&&!f.done?'Enter judgment before hearing the judges.':''},()=>{
    f.desk='reels';f.reels??=empty(p);c.log(p.lead)
  })
}
export function cutScene(c){
  const f=c.f,p=current(f),t=f.reels
  return p.title+'\n\nI · '+line(p,t.left)+'\nII · '+line(p,t.right)+'\nPin · '+name(p,t.hold)+'\nMotion · '+(sentence(p,t.out)||'—')+
    '\n\nErase matching sounds at opposite reels’ ends. You can save one end on the pin to use later. Splice the three surviving parts in either legal order.\n\n'+
    sentence(p,'ABC')+'. '+p.yes[0]+'\n'+sentence(p,'CBA')+'. '+p.no[0]
}
export function cutRoll(c,add){
  const f=c.f,p=current(f),t=f.reels,spots=shown(t),letters=ends(t)
  const act=(id,title,group,fn)=>add(id,title,{group,hours:0},()=>{t.past.push(save(t));fn();c.log(title+'.')})
  for(const i of spots){
    const k=letters[i]
    for(const j of spots)if(j>i&&(j===4||i<2&&j>=2)&&letters[j]===k){
      act('rub'+i+j,'Erase '+name(p,k)+' · '+label[i]+' + '+label[j],'Counter-rotate',()=>{take(t,i);take(t,j)})
    }
    if(['ABC','CBA'].some(s=>s.startsWith(t.out+k))){
      act('keep'+i,'Splice “'+name(p,k)+'” · '+label[i],'The motion',()=>{t.out+=k;take(t,i)})
    }
    if(!t.hold&&i!==4)act('pin'+i,'Pin '+name(p,k)+' · '+label[i],'Set aside',()=>{t.hold=k;take(t,i)})
  }
  if(!spots.length){
    const k=t.out==='ABC'?'yes':'no'
    add('passroll','Pass this motion',{group:'The motion',hours:1,hint:'Permanent. '+p[k][0]},()=>finish(c,k))
    if(f.splices.length===1&&c.done('disgrace:laundry')){
      add('veto','Call in the laundresses’ veto',{group:'The motion',hours:1,hint:'Replace this motion. Void both contracts, close the tap and take back pay and the recording.'},()=>finish(c,'veto'))
    }
  }
  if(t.past.length){
    add('undo','Undo a cut',{group:'Meeting rolls',hours:0},()=>{
      const [left,right,hold,out]=t.past.pop()
      Object.assign(t,{left,right,hold,out});c.log('The two ends run together again.')
    })
    add('fresh','Rewind both reels',{group:'Meeting rolls',hours:0},()=>{f.reels=empty(p);c.log(p.lead)})
  }
  add('exitroll','Return to the exchange',{group:'Meeting rolls',hours:0,hint:'Keep both reels.'},()=>{f.desk='';c.log('The needles stand at attention.')})
}

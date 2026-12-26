import {breeds,coords,directions,collars,heading,orders,key,courses,start,blow,position,plan} from './leads.mjs'

const sequence=['straw','latch','mill','lock','bells','court']
const abilities={
  tin:'Ring a false alarm to lure a pack or summon the watch early.',
  peg:'Force a barred passage or knock a pack off its feet.',
  ash:'Carry someone through a blaze and put it out.',
  rush:'Slip under shut doors or run a neighbour to shelter.'
}
const ready=f=>f.lessons.mill?Object.keys(breeds):['tin','peg']
const summary=h=>breeds[h][0]+' the '+breeds[h][1]
const notes=(g,i)=>summary(g.dogs[i].breed)+' • '+orders(g.dogs[i].ear)+' • '+breeds[g.dogs[i].breed][2]
const next=f=>sequence.find(k=>!f.lessons[k])
const extra=(c,k)=>Number(c.rank('wild')>=4||c.trait('sight')>=3)+Number(c.f.result?.saved>0&&k==='house')+Number(c.done('bastion:prison')&&k==='crown')
export function centre(c){
  const f=c.f,g=f.exercise
  if(!g)return '“A gaunt won’t let go of you,” says Mari. “Very well. Let’s put her at the other end of the rope.”\n\n'+
    (next(f)?'Next • '+courses[next(f)].title+'.':'The council sent down a flag for the little house. It is always up, even in rain.')+
    (f.partner?' '+summary(f.partner)+' walks with you.':'')+
    (f.lessons.latch?' A partner can help on a real night watch and at the castle of Glory.':' Pass the first two carries to take a partner.')+
    (f.result&&!f.lessons.house?' The house you defended has appeared in the glass.':'')
  const spec=courses[g.k]
  return spec.title+' • '+g.out+'/'+g.total+' delivered • '+g.left+' calls'+(spec.flood&&spec.flood>g.turn?' • flood in '+(spec.flood-g.turn):'')+
    '\n\n'+plan(g)+'\n'+key+'\n\n¹ '+notes(g,0)+'\n² '+notes(g,1)+'\n'+position(g)+
    '\nWhistle north, east, south or west. Each collar answers in the order shown. First animal moves first. Pick up one passenger automatically. Reach any + to deliver.'+
    (g.turn?'':' Change the second collar freely before the first call.')+(g.leash?' Hold one animal back for a call once per run.':'')
}
function begin(c,k){
  const f=c.f,s=courses[k]
  f.exercise=start(k,s.pair,4,extra(c,k));f.clip=-1;f.book=false;f.collarMenu=false
  c.log(s.brief)
  if(k==='house')c.log(f.result.folk.map(p=>p.name+(p.dead?' • a stone in the pocket':p.out?' • white thread on the sleeve':' • a strip of grey ribbon')).join('\n'))
}
function succeed(c,g){
  const f=c.f,k=g.k,s=courses[k]
  const old=f.lessons[k]
  f.lessons[k]=old?Math.min(old,g.turn):g.turn
  f.exercise=null
  if(old){
    c.log('Everyone in. '+g.turn+' calls. '+(old>g.turn?'A new record.':'Best '+old+'.'))
    return
  }
  c.log(s.clear)
  c.xp('wild',1)
  if(k==='latch'){
    c.give('siegePipe');c.mark('leads','Trained two young pack beasts for rescues')
    c.log('Mari gives you a two-note pipe and offers to let you take a partner. Choose one here. Bring your partner to Glory or to a night attack on a house you manage.')
  }
  if(k==='mill')c.log('Ash and Rush can take a turn on the lead now too.')
  if(k==='court'){
    c.give('siegeHarness')
    c.mark('house','Saved Mari’s rescue house')
    c.log('Mari unpicks the constable’s plaited belt. The harness she makes of it will carry a man. Your partner will answer four extra calls on the night the pack comes.')
  }
  if(k==='crown'){
    c.mark('whelps','Brought the pups out from under Glory')
    c.give('siegeLitter')
    c.log('One of the handlers fits your lead with a little folding litter. You can pull a wrecked ward back into the fight in the lakes.')
  }
  if(k==='house'){
    c.mark('names','Remembered the household in glass')
    c.give('siegeSlate')
    c.log(f.result.dead.length?'You write their names, including the ones you never learned to say properly. You have the stone set low enough to touch from a chair.':'No names for the stone. You draw a little map instead, showing the way out.')
  }
}
function run(c,add){
  const f=c.f,g=f.exercise
  if(!g.turn){
    add('collars','Turn the second collar',{hours:0,hint:'Choose which way it hears the four calls.'},()=>{f.collarMenu=!f.collarMenu;c.log('Only the second collar turns. First four straps run clockwise, last four counterclockwise.')})
    if(f.collarMenu)for(const [i,n] of collars.entries())if(i!==g.dogs[1].ear){
      add('ear'+i,n+' • '+orders(i),{hours:0,group:'Second collar'},()=>{g.dogs[1].ear=i;f.collarMenu=false;c.log(notes(g,1))})
    }
  }
  if(g.leash)for(const [i,h] of g.dogs.entries()){
    add('clip'+i,(f.clip===i?'Release ':'Hold ')+breeds[h.breed][0],{hours:0,group:'Lead',hint:'Once per run. Only the other animal will move on the next call.'},()=>{
      f.clip=f.clip===i?-1:i;c.log(f.clip===i?breeds[h.breed][0]+' stays on the lead for the next call.':'Both leads loose.')
    })
  }
  for(const [i,d] of directions.entries()){
    const {g:after,report}=blow(g,i,f.clip)
    const moves=g.dogs.map((h,j)=>j===f.clip?'hold':directions[heading(i,h.ear)])
    add('blow'+i,'Call '+d+' • '+moves.join(' / '),{hours:0,group:'Whistle',hint:position(after)+' · '+after.out+' delivered. '+report.join(' ')},()=>{
      f.exercise=after;f.clip=-1;f.collarMenu=false
      c.log(position(after)+'. '+report.join(' '))
      if(after.out===after.total)succeed(c,after)
      else if(!after.left){
        c.log('Mari sends in the reserve team. The handlers run through it again for you in glass. Try a different collar, or hold one lead tight on the hard turn.')
        f.exercise=start(g.k,g.dogs.map(h=>h.breed),4,extra(c,g.k))
      }
    })
  }
  add('stand','Stand the pair down',{hours:0,group:'Lead',hint:'Return to the kennels. Restart freely.'},()=>{
    f.exercise=null;f.collarMenu=false;c.log('Two wet noses in one hand.')
  })
}
export function kennel(c,add){
  const f=c.f
  if(f.exercise)return run(c,add)
  const offer=(k,replay=false)=>{
    const s=courses[k]
    add('course'+k,(replay?'Repeat ':'')+s.title,{group:replay?'Practice':'Carries',hours:replay?0:1,
      hint:s.pair.map(summary).join(' and ')+'. '+(s.n+extra(c,k))+' calls.'+(replay?' Best '+f.lessons[k]+'.':'')},()=>begin(c,k))
  }
  if(next(f))offer(next(f))
  if(f.lessons.latch){
    if(f.result&&!f.lessons.house)offer('house')
    if(c.state.flags.bastion?.end!==undefined&&!f.lessons.crown)offer('crown')
    for(const k of ready(f))if(k!==f.partner)add('partner'+k,'Take '+summary(k),{hours:0,group:'Lead',hint:abilities[k]+' Return to change partners freely.'},()=>{
      f.partner=k
      c.log(breeds[k][0]+[' runs out ahead and waits at the fork.',' stops twice to sniff the wind.',' walks just close enough to scorch your coat.',' is at the gate before you can find the buckle.'][Object.keys(breeds).indexOf(k)])
    })
  }
  if(f.lessons.straw){
    add('book',f.book?'Close exercise book':'Repeat a carry',{hours:0},()=>{f.book=!f.book;c.log(f.book?'Best calls • '+Object.keys(f.lessons).map(k=>courses[k].title+' '+f.lessons[k]).join(' · '):'Mari slips the book into her apron.')})
    if(f.book)for(const k of Object.keys(courses))if(f.lessons[k])offer(k,true)
  }
}

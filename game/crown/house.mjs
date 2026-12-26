import {secondCourt} from './second.mjs'
import {endorsed,nominee,rightful,veteran,lawText} from './law.mjs'
import {lands,gifts,powers,titles,person,idName,adult,living,kinAt,elder,ruler,reign,orders,short,describe,spend,sub,quiet,back,grant,free} from './common.mjs'

// Fia and Iva are the unnamed women from “Of a girl older than her mother”
// in the West Bank archive. Oren and their children are named here.
const lines=[
  ['Fia',19,0,0,0,'Iva’s mother','She still has the spare copper buttons on her dress. As soon as you have a child, she had been told, you start to lose them.',
    '“When she was born I was ill for a week. When I came downstairs they had sent her to school.”',
    '“I have seen my daughter grow old. What I would like is to have seen her young.”',
    'They find the little dress under her mattress with four shiny new copper buttons, laid out ready to be worn in the morning.'],
  ['Iva',46,1,1,1,'Fia’s daughter, wife of Oren','The high queen has a small pale streak over her eye from a horse kick. She dislikes being helped to her feet.',
    '“Some girls sleep with a knife under the pillow. I slept on a ladder. I thought she’d be back any minute.”',
    '“I told Oren I’d wait for him as long as there was breath in me. I never thought I’d have to do the breathing for him too.”',
    'At the very last, Iva asks someone to get her down. The bed is hardly a foot off the ground.'],
  ['Tern',24,2,2,2,'eldest child of Iva','Tern has both sleeves sewn up at the cuff. At sea he gives orders in a language of whistles.',
    '“My father sailed east into a wind so strong it blew the years off him. This is a true story. I will show you his beard caught in our rigging.”',
    '“The Admiralty offer to pay me a great sum to tell them how to get that wind in a bag.”',
    'The great ships sail with their bells wrapped. For an hour the only sound in the city is a man practising a whistle.'],
  ['Edra',17,3,3,2,'second child of Iva','Edra has stitched a padded case for the royal sword. She carries her violin in it.',
    '“You can tell they expect me to inherit. Every time I make a mistake they laugh and say that’s how the piece goes.”',
    '“I have written a little thing for four hands. I am learning a spell to grow the other two.”',
    'The church musicians let the last chord hang in the air. Someone in the yard, half a beat late, supplies the third.'],
  ['Kit',12,1,0,2,'third child of Iva','Kit wears a kitchen pot with a tail of red cloth tied to the handle. There are dents in it made from the inside.',
    '“All the other knights get a squire. I should at least be allowed a horse.”',
    '“You know, I would have been perfectly happy as the horse.”',
    'In the end it takes six men and three lengths of stout rope to get the pot down from the steeple.'],
  ['Olve',5,0,3,2,'youngest child of Iva','Olve has a ladybird asleep in her palm. She is beginning to get cramp.',
    '“It was under the tree when we came down. If I put it back it will never find us again.”',
    '“I kept count until the first thousand. After that I took them a spoonful of sugar each on the first of the month.”',
    'The mourners come away from the grave with red specks on their shoulders. Each household takes a few home.']
]
const names=['Lark','Erris','Thyme','Sayer','Sorrel','Orra','Vint','Sedge','Hild','Bell','Wren','Dunlin','Ned','Lowri','Arthur','Meg']
export function newKin(id,name,age,gift,land,parent){
  return {id,name,age,gift,land,parent,second:-1,ward:0,sworn:false,met:false,ruled:false}
}
export function founders(){
  const kin=lines.map(([n,a,g,l,p],i)=>newKin(i+1,n,a,g,l,p))
  kin[1].ruled=true
  return kin
}
export const skills=p=>p.second<0?[p.gift]:[p.gift,p.second]
export const known=p=>skills(p).map(i=>gifts[i]).join(' + ')
export const heir=f=>living(f).find(p=>p.id===f.heir&&adult(p)&&p.id!==f.king)
export const first=f=>living(f).filter(p=>adult(p)&&p.id!==f.king).sort((a,b)=>b.age-a.age||a.id-b.id)[0]
const desc=(f,p)=>p.foreign?'child of '+idName(f,p.parent):(lines[p.id-1]?.[5]||'sworn child of '+idName(f,p.parent))
const running=(f,p)=>p.id===f.king?' · sovereign':p.id===f.heir?' · named heir':p.id===first(f)?.id?' · next by age':''
const relation=(f,p)=>desc(f,p)+(p.consort?' · married to '+p.consort:p.widowed?' · mourns '+p.widowed:'')+(p.foreign?' · heir of '+p.foreign:'')+(p.veteran?' · veteran':'')+(p.ward?' · raised '+idName(f,p.ward):'')
const say=(f,p)=>{
  const row=lines[p.id-1]
  if(row)return row[6]+' '+row[p.age>=35?8:7]
  const a=idName(f,p.parent), b=lands[p.land]
  if(p.foreign)return [
    '“My mother always said to watch where I put my feet. Here I have to watch where I put my head.”',
    '“When I am away from the valley they only let me be a dog at night. But little children can always tell.”',
    '',
    '“There are things you have to do before the sun comes up. I know them all. I do sometimes wonder what you do afterwards.”'
  ][p.gift]
  if(adult(p))return [
    '“We have brought in the corn at '+b+'. There is enough to feed the poor and quite a bit left over to feed the pigeons.”',
    '“When I stood in the line for the first time I remember looking down the row and thinking how many buttons it took to put an army in the field.”',
    '“I have named a ship after '+a+'. The men are afraid to swear on board in case somebody answers.”',
    '“Last night I saw a little black dot cross the whole face of a star. Something up there is going home.”'
  ][p.gift]
  return [
    '“The other children say '+a+' found me growing inside a corn dolly. I have been checking every sheaf.”',
    '“I was allowed to choose my own wooden sword. They had a little one just my size and one as long as the table. Obviously I chose the big one.”',
    '“Our schoolmaster says '+b+' will be under the sea again in ten thousand years. I have started a fleet.”',
    '“I wonder if '+a+' will be older than me when I’m grown.”'
  ][p.gift]
}
export function funeral(p){
  return lines[p.id-1]?.[9]||[
    'Every family in the valley sends an apple. The little barrow lies under a red and gold mountain.',
    'The guard turn their shields about. On the back of each is written a single deed of the dead.',
    'A flotilla of paper boats goes over the falls. The children hurry down to the foot to watch them go out to sea.',
    'In Vesper the singers ask for a rest of one full bar in all music played that day.'
  ][p.gift]
}
export const epitaph=(f,p)=>p.name+' · '+relation(f,p)+' · '+known(p)+(p.ruled?' · wore the crown':'')+(p.sworn?' · kept faith':'')

export function crown(f,next,report){
  if(f.king===next?.id)return
  const rival=first(f)
  for(const d of f.fiefs)if(d.rebel===next?.id)d.rebel=0
  const clear=next&&rightful(f,next)
  f.elected=!!next&&endorsed(f,next)
  f.votes=[0,0,0,0]
  f.heir=0
  f.bearer=0
  f.king=next?.id||0
  if(!next){
    report.push('The chair is empty. The Commons rule until an adult can take the crown. Any fief may foster a foundling at the high table.')
    return
  }
  f.reigns++
  next.ruled=true
  report.push('The bells clash for '+next.name+' '+titles[next.gift]+', aged '+next.age+'. '+powers[next.gift])
  if(!clear&&rival&&rival.id!==next.id&&!rival.sworn){
    const district=f.fiefs[rival.land]
    district.rebel=rival.id
    report.push('“I am the elder.” '+rival.name+' bars the road into '+lands[rival.land]+'. No tribute until you win a settlement there or the claimant dies.')
  }
}

// Children learn their first different art from the oldest adult present at
// the beginning of a six-year span. Their first gift alone governs a reign.
export function tutor(f,p){
  const master=kinAt(f,p.land).filter(q=>adult(q)&&(q.gift!==p.gift||f.cities[3]===1&&q.second>=0)).sort((a,b)=>b.age-a.age||a.id-b.id)[0]
  return master&&{name:master.name,gift:master.gift===p.gift?master.second:master.gift}
}
export function years(f,i,report){
  const group=kinAt(f,i)
  for(const p of group.filter(q=>!adult(q)&&q.second<0)){
    const master=tutor(f,p)
    if(master){
      p.second=master.gift
      report.push(p.name+' learns '+gifts[p.second]+' from '+master.name+'.')
    }
  }
  for(const p of group){
    if(f.fiefs[i].wall===2&&adult(p))p.veteran=true
    p.age=Math.min(70,p.age+6)
    if(p.age>=70){
      f.burials.push(p.id)
      if(f.burials.length>12)f.burials.shift()
      report.push(p.name+' dies at seventy. '+funeral(p))
      if(f.bearer===p.id)f.bearer=0
      if(f.heir===p.id)f.heir=0
      f.votes=f.votes.map(id=>id===p.id?0:id)
      for(const d of f.fiefs)if(d.rebel===p.id){d.rebel=0;report.push('The claim lapses. The gates swing open.')}
    }else if(p.age>=18&&p.age<24){
      report.push(p.name+' comes of age. '+[
        'The poor get their first rents back in baskets tied with green ribbon.',
        'A thousand old campaigners kiss the flat of the new sword.',
        'The city turns out to see the launch. Even the figurehead looks pleased.',
        'A star flies to the outstretched hand. It smells of hot tin.'
      ][p.gift])
    }
  }
}
export function succession(f,report){
  if(!ruler(f)||!adult(ruler(f))){
    const child=person(f,f.heir)
    if(f.law==='testament'&&child&&child.age<18){
      if(f.king)report.push('The Commons guard the chair for '+child.name+'.')
      f.king=0;f.elected=false;f.bearer=0;return
    }
    const next=heir(f)||elder(f)
    if(next||f.king)crown(f,next,report)
  }
}
export function familyScene(f){
  const p=person(f,f.selected)
  if(!p){
    const claimant=first(f)
    return (f.law?lawText(f)+'\n\n':'')+'Seniority follows age, even across generations. The eldest eligible adult'+(claimant?' is '+claimant.name:' will inherit')+'. Pass over an unsworn elder and they withhold the tribute of their fief. Death comes at 70. Children learn from an adult with a different gift and serve from 18.'
  }
  return epitaph(f,p)+'\n\n'+(p.age>=70?'At rest in '+lands[p.land]+'. '+funeral(p):say(f,p)+'\n\n'+
    'Age '+p.age+running(f,p)+' · '+lands[p.land]+'. If crowned, '+powers[p.gift].toLowerCase()+
    (p.age<18&&p.second<0?' Tutor here · '+(tutor(f,p)?.name||'none')+'.':''))
}
const talk=['Spend a day making buttons','Dismount and walk together','Learn the fleet whistle','Play the wrong notes together','Hold the stirrup for Kit','Mind the ladybird']
const reply=[
  'Fia tries each button by biting it. “When she was small I thought I had to be in time for everything. I wish I’d picked just one thing and been there.” She sews the best button on your coat.',
  '“If I put down the sword one day,” says Iva, “I shall turn my back on the person who takes it. That’s the part of the ceremony people notice.”',
  'Your first attempt brings in two warships. Tern shows you the little curl of the tongue you need to send them home again.',
  'It is a very fine tune. Halfway through you know Edra has put in a place where it needs your particular mistake.',
  'Kit goes headfirst into a bramble bush. You get down in the mud too and pretend to be looking for lost treasure. Between you, you find a sixpence.',
  'There is a terrific buzzing in your fist. The creature turns round twice, quite deliberately, and lies down again.'
]
function foster(c,add,p,i){
  const f=c.f,n=f.next,name=names[(n-7)%names.length]+(n>=23?' '+Math.floor((n-7)/names.length+1):'')
  const cost=p?[2]:[], parent=p?.id||0
  add('foster'+i,(p?'Take a child of ':'Seat a foundling of ')+lands[i],{
    group:p?'Fostering':'The empty chair',hours:1,
    disabled:orders(f)||short(f,cost),
    input:{label:'Name the child',initial:name,limit:22},
    hint:'One order'+(p?', 2 grain':'')+'. Age six, gift of '+gifts[i]+'. Grows up in '+lands[p?.land??i]+'.'
  },s=>{
    const child=newKin(n,s||name,6,i,p?.land??i,parent)
    spend(f,cost)
    f.next++;f.kin.push(child)
    if(p)p.ward=n
    c.log(quiet(f,'The child comes to '+idName(f,parent)+' carrying a wooden box with a hole bored in the lid. At the naming, '+child.name+' opens it and sets a little piece of the '+['harvest moon','king’s thunder','evening tide','first light'][i]+' free.'))
    grant(c,'foster','Gave a child a place in the royal line')
  })
}
export function family(c,add){
  const f=c.f,p=person(f,f.selected)
  back(c,add)
  if(!p){
    for(const q of living(f)){
      sub(add,'kin'+q.id,q.name+' · '+q.age+' · '+lands[q.land]+running(f,q),known(q)+' · '+relation(f,q)+(q.sworn?' · sworn':''),()=>{
        f.selected=q.id;c.log(familyScene(f))
      },adult(q)?'Royal house':'Nursery')
    }
    if(!living(f).some(adult)&&living(f).length<4)for(let i=0;i<4;i++)foster(c,add,null,i)
    if(f.burials.length){
      sub(add,'tombs','Visit the family vault','The last twelve burials.',()=>{
        f.page='vault';c.log('In the dark every face on every tomb looks like yours.')
      })
    }
    return
  }
  sub(add,'list','See the whole family','',()=>{f.selected=0;f.page='house';c.log('The pages bring back the great roll.')})
  nominee(c,add,p)
  secondCourt(c,add,p)
  if(p.age>=70)return
  const meeting=f.cities[3]===2?0:1
  if(!adult(p)&&p.second<0&&f.cities[0]===2)for(const [i,g] of gifts.entries())if(i!==p.gift)sub(add,'lesson'+i,'Learn '+g+' in the City in a Sheaf','Permanent second gift.',()=>{p.second=i;c.log('In the cornfields the child learns the art of '+g+'.')},'Childhood')
  if(!p.met)add('oath',talk[p.id-1]||'Stand witness at the family shrine',{
    group:'Personal bond',disabled:orders(f,meeting),hint:(meeting?'One order. ':'Free. ')+'Swear friendship. They will accept being passed over.'
  },()=>{
    spend(f,[],meeting);p.met=true;p.sworn=true
    c.log((reply[p.id-1]||'You spend the day learning how '+p.name+' came to the steps of the palace, and the name by which the family knew them then.')+'\n\n'+p.name+' swears to stand by your choice of heir.')
    c.xp('heart')
  })
  if(p.id!==f.king&&adult(p)){
    if(f.heir!==p.id)sub(add,'heir','Name '+p.name+' as heir','Free to change until the succession.',()=>{
      f.heir=p.id;c.log('The herald works the sign of the heir into the hem of '+p.name+'’s cloak.')
    },'Succession')
    else{
      sub(add,'revoke','Withdraw the nomination','Return to seniority.',()=>{f.heir=0;c.log('The herald picks out the gold thread.')},'Succession')
      const rival=first(f),service=veteran(f,p),cost=service?[]:[0,0,2],n=service?0:1
      add('retire','Hold a coronation now',{hours:1,group:'Succession',disabled:orders(f,n)||short(f,cost)||(f.retired?'One coronation by decree per council':''),
        hint:(service?'Free by service. ':'One order and 2 silver. ')+powers[p.gift]+(!rightful(f,p)&&rival&&rival.id!==p.id&&!rival.sworn?' '+rival.name+' will secede with '+lands[rival.land]+'.':'')
      },()=>{
        const report=[]
        spend(f,cost,n);f.retired=true
        crown(f,p,report)
        c.log(quiet(f,report.join('\n\n')))
        grant(c,'succession','Set the next sovereign on the throne of the Yearwood')
      })
    }
  }
  const fee=reign(f,3)||f.ending==='Oren keeps the royal roads.'?0:1
  for(let i=0;i<4;i++)if(i!==p.land){
    const teacher=tutor(f,{...p,land:i})
    sub(add,'send'+i,'Send '+p.name+' to '+lands[i],(fee?'One order.':'Free royal roads.')+
      (!adult(p)&&p.second<0&&teacher?' Learn '+gifts[teacher.gift]+' from '+teacher.name+' when years pass.':'')+
      (!free(f,i)?' The fief pays no tribute.':''),()=>{
      f.orders-=fee;p.land=i;c.log(quiet(f,p.name+' rides through the year gate to '+lands[i]+'.'))
    },'Royal progress',f.fiefs[p.land].rebel===p.id?'Resolve the secession before moving the claimant.':orders(f,fee))
  }
  if(adult(p)&&!p.ward&&living(f).length<10)for(let i=0;i<4;i++)foster(c,add,p,i)
}
export function vault(c,add){
  const f=c.f
  back(c,add)
  for(const p of f.burials.map(id=>person(f,id)).reverse()){
    sub(add,'tomb'+p.id,p.name+' · '+lands[p.land],epitaph(f,p),()=>{
      f.page='house';f.selected=p.id;c.log(familyScene(f))
    },'Family vault')
  }
}

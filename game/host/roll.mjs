// The missing. The provost will not sign for anyone without a witness and
// a destination. Folios persist after demobilisation, including false reports.
export const fresh=()=>({missing:[],recovered:0,found:[],commands:[],service:'',file:'',evidence:{},signed:{},errors:0,unit:'',clear:false})
const jobs={
  letters:['Read the letters','Stand with the families and read the mail to those who cannot. Unlock Call the roll in battle.','A woman asks you to read the same four lines every evening. She likes the way you do her son’s voice.'],
  wheels:['Repair carts','Work on the hospital wagons. Unlock covered screens in battle.','The winter grease has come out of every axle. By evening your sleeves are as stiff as the wheels.'],
  road:['Carry the stretchers','Walk the road from the line. Unlock river scouts in battle.','Between the two handles the canvas is stretched so tight the man on it complains he is lying on a door. You pad it with your spare shirt.'],
}
export function lost(c,k,where,label){
  const a=c.f.roll
  if(a.missing.some(m=>m.k===k)) return
  a.missing.push({k,where,label})
  c.log('A name is missing at the count of the '+label+'. Their last position was '+where+'. Ask in the receiving tent.')
}
const cases={
  jon:{
    title:'One man, two pay lines',name:'Jon Reed',opens:0,
    intro:'A thin woman has walked up from the river to collect a month of her husband’s pay. The clerk has a pay line for one Jon Reed in the Potters and another in the red company at Long Lock. He has stamped both of them FRAUD.',
    clues:[
      ['pot','Visit the clay pits','craft','Reed is a common name among the potters. Jon used to sign the bottom of his jugs with the print of a hand missing its ring finger.'],
      ['tax','Look up the fishing tax','lore','A Jon Reed died at Long Lock in the third year of the first king. On the back of the certificate is a description of a man with two good hands and no feet.'],
      ['ask','Sit with his wife','heart','“He took his ring off at work after that.” She moves the band on her little finger. “Had to. There was nowhere to put it.”'],
    ],
    options:['One man serving twice','Two different men','Neither is her husband'],right:1,
    log:'Two lines of pay go out. The dead man asks for his in little silver so he can leave a piece in each of his grandchildren’s graves.',
    aid:'Jon comes to the tent with a batch of shallow drinking cups. Men lying flat can get their mouths round them.',
  },
  non:{
    title:'A cart without a driver',name:'Non Pike',opens:2,
    intro:'A cart of salt meat has been found at a mile post with a coat folded on the seat. The provost is going to try the missing driver in her absence. Non Pike’s older brother is in charge of the search.',
    clues:[
      ['rut','Track the iron wheels','wild','The ruts stop at a deep hole. The rear wheel has been righted using a stout lever. Two sets of footprints lead out into the reeds. Only one comes back.'],
      ['post','Question the sentry','guile','“Her brother drove it in. I told him about the bridge. Took the south road for the surgeon, I think.” He tries twice to take back the last sentence.'],
      ['lint','Read the laundry tickets','lore','The south station has a fresh ticket for a woman admitted that morning with a wheel injury to the foot. Coat held by a relative.'],
    ],
    options:['Search the southern sick house','Follow the northern levy','Declare a desertion'],right:0,
    log:'Non is sitting on a bucket with her foot in a splint. She has dictated six letters to her brother. All six have come here to wait for a cart.',
    aid:'Non insists on driving the short route to the river. Her brother loads the carts and minds the little ones on her street.',
  },
  cole:{
    title:'The officer’s knuckles',name:'Jan Cole',opens:4,
    intro:'The deputy paymaster accuses a private of breaking his sword hand outside the pay tent. The regimental surgeon has seen the injury and is willing to swear to a blow with a pole. The private has lost his front teeth.',
    clues:[
      ['grip','Try the practice grips','blade','The deputy is left-handed. On the knuckle bow of his rapier three fresh dents match the gaps in the private’s smile.'],
      ['strap','Examine the gauntlet','craft','The left glove is cut along the fingers so he can turn the counting slips. A little broken tooth has caught in one of the seams.'],
      ['stew','Take food to the guardroom','heart','A cook saw Jan walk in to ask for his pay. “Walked in empty-handed. He came out on a door.”'],
    ],
    options:['The private struck with a pole','There was no fight','The officer hit him first'],right:2,
    log:'The surgeon asks to see the glove. He is a long time taking his oath back. It takes another week to get Jan a set of false teeth and twice that to have the pay restored.',
    aid:'Jan takes over the count in person. The line moves more slowly now. Men at the end have started bringing stools.',
  },
  robin:{
    title:'Seven red blankets',name:'Robin Harrow',opens:6,
    intro:'At the end of the south ward a man has been sleeping in seven blankets. Each morning he peels off one and folds it on the neighbouring bed. There is nothing on his token but the words I HAVE BEEN HERE BEFORE.',
    clues:[
      ['yarn','Tease out a thread','craft','The blankets are cut from a single bolt of red cloth. Each edge has been neatly overcast by the same hand. The first blanket is much more worn than the seventh.'],
      ['relic','Talk to the oldest redcoat','lore','“We sent a man to look for the paymaster each year. Always the same man. His wife made him a blanket for each trip. He’d never get cold, she said.”'],
      ['ward','Take the night seat','heart','At midnight the man asks the question that has kept him here all these years. “If I get as far as the river, which side is home?”'],
    ],
    options:['Seven men occupy the bed','One messenger made seven trips','The cloth was stolen'],right:1,
    log:'You put his true name, Robin Harrow, into the book of those permitted to cross. A bundle of seven men’s pay is made out in his name and then, on his insistence, reduced to one.',
    aid:'Robin leaves six red blankets on the beds of the men who cannot walk. He takes the oldest home.',
  },
}
const names=Object.keys(cases)
function open(f,k){return f.end||f.won||f.watch>=cases[k].opens}
function evidence(f,k){return f.roll.evidence[k]||[]}
const all=f=>names.every(k=>f.roll.signed[k])
function close(c){
  const f=c.f,a=f.roll
  if(!all(f)||a.missing.length||a.clear) return
  a.clear=true
  c.mark('register','Put names to the beds in the receiving tent')
  c.give('hostBook')
  c.log('For the first time every cot in the tent has a name at the foot. The last man through the door is a father who has come looking for a girl with a splinted foot. You open the register without having to ask him to sit down.')
}
export function scene(f){
  const a=f.roll
  if(!f.started) return 'A temporary ward for both sides. Take the king’s commission in the muster to see the files.'
  if(a.file){
    const h=cases[a.file],read=evidence(f,a.file)
    return h.title+'. '+h.intro+'\n\n'+(read.length?h.clues.filter(([key])=>read.includes(key)).map(v=>v[3]).join('\n'):'Open two sources to file a report.')+'\n\nA mistaken report stays in the book, but you can correct it.'
  }
  if(a.unit){
    const m=a.missing.find(u=>u.k===a.unit)
    if(m) return m.label+' · last seen at '+m.where+'. A stretcher party can work from any district. Recovery brings the company back to strength. Search before demobilisation or bring them home after the fighting.'
  }
  return 'Service · '+(a.service?jobs[a.service][0]:'none')+'. Reports '+Object.keys(a.signed).length+'/4. Amendments '+a.errors+'.\nUnaccounted for · '+(a.missing.map(m=>m.label).join(', ')||'none')+'. Retrieved '+a.recovered+'.\n\n'+(a.clear?'There is a good register on the desk now.':'A boy with a red pencil moves from bed to bed, taking down names and last known addresses.')
}
function search(c,add){
  const f=c.f,a=f.roll,m=a.missing.find(u=>u.k===a.unit)
  if(!m) return
  const methods=[
    f.post.done.includes('hunt')?
      ['trail','Give the white hound their scent',true,'Follow the hound from the kennel road.','You give him an empty boot. Halfway along the cutting he comes back with the other boot in his mouth. Then a second dog comes round the corner in a coat you recognise. Your people have been running a little hospital down there.']:
      ['trail','Follow their tracks',c.rank('wild')>=2||a.service==='road','Wild 2 or stretcher duty.','A little way beyond the last fence you find a broken bootlace tied round a sapling. The foraging party have taken shelter in a sawpit.'],
    ['rescue','Cut through the picket',c.rank('blade')>=3,'Blade 3. Risk 2 harm.','You go in light, cut the guy ropes and come out with the men who were detailed to pack away the tents.'],
    ['treat','Negotiate an exchange',c.rank('heart')>=3||c.trait('speech')>=2||f.end,'Heart 3, speech 2 or peace.','It takes all afternoon to find the right men in the other camp. They come over in pairs with an extra pair of boots between them.'],
    ['coach','Hire a carrier',true,'Three coin.','An old sheep cart comes in with six men in the bed and one upright in the seat, pretending to be the driver.'],
  ]
  for(const [id,label,available,hint,text] of methods) add(id,label,{group:'Search',hours:2,cost:id==='coach'?{coin:3}:{},hint,disabled:available?'':hint},()=>{
    c.log(text)
    if(id==='rescue') c.hurt(2)
    f.wounds[m.k]=0
    a.missing=a.missing.filter(n=>n.k!==m.k)
    a.recovered++
    a.unit=''
    c.xp(({trail:'wild',rescue:'blade',treat:'heart',coach:'guile'})[id])
    close(c)
  })
}
function dossier(c,add){
  const f=c.f,a=f.roll,k=a.file,h=cases[k],have=evidence(f,k)
  for(const [id,title,skill,story] of h.clues) if(!have.includes(id)){
    const quick=c.rank(skill)>=3||a.service==='letters'&&skill==='heart'
    add(id,title,{group:'Inquiries',hours:quick?1:4,hint:skill+' 3 reduces the search to an hour. Campaign watches stand still.'},()=>{
      a.evidence[k]=[...have,id]
      c.log(story)
      c.xp(skill)
    })
  }
  if(have.length<2) return
  h.options.forEach((label,i)=>{
    add('report'+i,label,{group:'Sign a finding',hours:1,hint:'A mistake costs time and remains on file.'},()=>{
      if(i!==h.right){
        a.errors++
        c.log('The clerk hands it back. “I need something I can defend when his lordship calls me a liar.” He copies your report into the book of amendments.')
        return
      }
      a.file=''
      a.signed[k]=true
      c.log(h.log+' '+h.aid)
      c.give('coin',4)
      c.xp('heart',2)
      close(c)
    })
  })
}
export function actions(c,add){
  const f=c.f,a=f.roll
  if(!f.started) return
  if(a.file||a.unit){
    add('index','Return to the register',{hours:0,group:'Tent'},()=>{
      a.file='';a.unit=''
      c.log('You close the folder and slip it back under the canvas.')
    })
    if(a.file) dossier(c,add)
    else search(c,add)
    return
  }
  for(const m of a.missing) add('missing'+m.k,'Search for the '+m.label,{group:'Missing',hours:0,hint:'Last seen at '+m.where+'.'},()=>{
    a.unit=m.k
    c.log('The boy gives you a folded piece of paper with the names of the men and their next of kin.')
  })
  for(const k of names) if(!a.signed[k]){
    const h=cases[k]
    add('file'+k,h.title+' · '+h.name,{hours:0,group:'Claims',disabled:open(f,k)?'':'Opens on watch '+h.opens+'.'},()=>{
      a.file=k
      c.log(h.intro)
    })
  }
  if(!f.end&&!f.won) for(const [k,[label,hint,text]] of Object.entries(jobs)) if(a.service!==k){
    add('job'+k,label,{hours:3,group:'One posting',hint:hint+' Replaces the last posting.'},()=>{
      a.service=k
      c.log(text)
    })
  }
}

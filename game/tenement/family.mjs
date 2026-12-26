import {ids,links,mate,choose,name,reach,addTin} from './house.mjs'
// Eska's correspondence and Dar's childcare. Both have overnight consequences.
export const familyInit=()=>({
  lines:[],own:'',posted:0,postEnd:'',reply:0,mail:0,polly:[],mum:'',keys:false
})
export const familyItems={
  tenementNib:{name:'Eska’s two-way nib',desc:'Turn it over for a hand ten years younger.',slot:'tool',traits:{lore:1,guile:1,focus:1},tags:'tool metal',value:16},
  tenementClogs:{name:'Boiler shoes',desc:'Rows of wooden pegs keep your soles clear of the red-hot ground.',slot:'feet',traits:{fire:2,guard:1},tags:'wood garment',value:15}
}
const topics=[
 ['Explain the silence','I did not throw your notes away. I opened every one of them with a fish knife. I have them under the bed.','regret'],
 ['Name the harm','I sold your letters to the clerk who made a song of them. I would give much to have the money back in his hand.','regret'],
 ['Forget the old fight','Every mother in the city knows a girl’s heart better than she knows it herself.','excuse'],
 ['Call her home','There is a spare place here, and a card of your hooks and eyes, and your winter things.','home'],
 ['Offer a share','I make eleven crowns a month at my desk. Half will do for me if you take the other half and all the morning work.','work'],
 ['Ask for her news','Are you still drawing the coast on vellum? Was the bit beside the oyster beds ever fixed?','work'],
 ['Give her time','You need not reply. I shall always be at this address, even if the number on the door should change.','room'],
 ['Speak of the neighbours','Every night a man comes home in the blue light and carries his daughter straight from her bed to the breakfast table without her toes ever touching the floor.','home']
]
const effects={
  work:['trade','A map comes back with the low country sketched in all round the edges of the paper. “I can spare my mornings if you can spare your pride. I’ve laid down the lines for our new sign. Make sure we have a good view of the road.”'],
  home:['meals','A woman with Eska’s nose is standing down by the pump with her sea chest. “Leave it there,” she tells you. “Let me just come in for dinner.” The potatoes are black on one side by the time anyone remembers the pan.'],
  room:['quiet','“I’ll have the letters you kept,” Piri writes. “They’re mine to burn. And if you ever want to tell me about yourself, send it on paper. I like getting post.” She encloses three small blue envelopes.']
}
function response(f){
  const said=f.lines.map(i=>topics[i][2])
  if(!said.includes('regret')||said.includes('excuse'))return ''
  if(said.includes('room')&&said.includes('home'))return 'home'
  return said.includes('work')?'work':'room'
}
const letters=[
  ['Dar','Who is the woman wearing the green coat in the picture over your stove?',f=>f.mum?'Polly writes back for him. The answer covers both sides and the flap.':'Dar writes “Her mother” and returns the picture, face down.','lift'],
  ['Tess','When do you think things dry quickest?',f=>f.acts[3]===9?'Tess draws a diagram of the new copper and marks the time and temperature in every corner.':'Tess doesn’t look up. “When you have another one.”','sun'],
  ['Len','Have you ever had a bird forget its way home?',f=>f.acts[5]===9?'“Once,” he admits in the dead of night. “We run a whole service now for birds who know a better place.”':'Len asks you to tell her he does not discuss professional losses.','water'],
  ['Rook','Will it matter which foot I start on?',f=>f.acts[4]===9?'Rook encloses a dance that starts with a great leap straight up in the air.':'“Very much,” he writes, “to the person standing next to you.”','company']
]
const draft=f=>['Piri,',...f.lines.map(i=>topics[i][1]),f.own,'Your mother'].filter(Boolean).join(' ')
export function letterView(c){
  const f=c.f
  switch(f.acts[0]){
    case 1:return '“I wrote clean lies for six copper a page. My daughter Piri wrote the truth and I sold it to a ballad man. I don’t know how to write to her.”\n\nChoose three lines. Piri wants an apology. She still makes maps. Eska hopes she’ll come home, but she won’t be told what to do.\n\n'+draft(f)
    case 2:return 'Take the letter to the Lettered Coast, one stop from Twelve Towers.\n\n'+draft(f)
    case 3:return 'A reply will come with the next supper.'
    case 4:return f.postEnd?effects[f.postEnd][1]:'The paper bears a print of a cheek and the words “I won’t have a letter about how I deserved it. Give me an honest one or leave it there.”'
    case 9:return 'On the wall in the space once occupied by a ballad, Eska pins the last draft.\n\n'+draft(f)+'\n\n'+effects[f.postEnd][1]+'\n\nPiri asks '+letters[f.reply][0]+', “'+letters[f.reply][1]+'”'
  }
}
export function letter(c,add){
  const f=c.f
  switch(f.acts[0]){
    case 1:
      if(f.lines.length<3)topics.forEach(([label,text],i)=>{
        if(!f.lines.includes(i))add('line'+i,label,{hours:0,group:'Three lines',hint:text},()=>{f.lines.push(i);c.log(text)})
      })
      if(f.lines.length)add('erase','Strike the last line',{hours:0},()=>{f.lines.pop();c.log('Eska takes a clean sheet.')})
      add('ps','Add a postscript of your own',{hours:0,input:{label:'In your hand',initial:f.own,limit:120},hint:'Optional. Stays on the copy at Eska’s desk. Piri judges her mother’s lines alone.'},v=>{f.own=v;c.log(draft(f))})
      if(f.lines.length===3)add('seal','Fold for delivery',{hours:0,hint:'Take it to the Lettered Coast.'},()=>{
        f.acts[0]=2;c.log('“Leave it on the sand, dear. She walks the line of the tide.”')
      })
      break
    case 2:
      add('unseal','Try another draft',{hours:0},()=>{f.acts[0]=1;c.log('You take a wet thread to the seam.')})
      break
    case 4:
      if(!f.postEnd)add('again','Give her an honest one',{},()=>{
        f.lines=[];f.acts[0]=1;c.log('“She’s right,” says Eska. “Leave me out of it. Write about what I did.”')
      })
      else add('welcome','Hang up the new sign',{hint:'Permanent. Eska shares '+effects[f.postEnd][0]+' too. Receive her pen.'},()=>{
        f.boon[0]=effects[f.postEnd][0];f.acts[0]=9;c.give('tenementNib');c.xp('lore',3)
        c.mark('piri','Brought Piri’s words home');c.log('On the brass plate two birds are looking over their shoulders at one another. You have plenty of room for another line of lettering.')
      })
      break
    case 9:{
      const [who,,reply,kind]=letters[f.reply]
      add('answer','Take down '+who+'’s answer',{hint:'All doors get '+kind+' until supper. Counts as your treat.',disabled:f.guest?'One treat per supper.':''},()=>{
        f.guest=kind;f.reply=(f.reply+1)%letters.length;c.log(reply(f)+' Eska arranges '+kind+' for the house.')
      })
    }
  }
}
export function familyAway(c,add){
  const f=c.f
  if(c.at==='ink'&&f.acts[0]===2)add('send','Leave Eska’s letter on the sand',{hint:'Read Piri’s reply at Basket End after one supper.'},()=>{
    f.acts[0]=3;f.posted=f.week;f.postEnd=response(f)
    c.log('For half an hour you see nothing but a group of women gutting flatfish in the shallows. One straightens, wipes her hands on her skirts and walks up the beach towards the letter. You leave her to it.')
  })
  if(c.at==='brass'&&f.acts[1]===2)add('green','Find Polly’s mother in the Ninth Borough',{},()=>{
    f.acts[1]=3;c.log('In the scratch yard women are breaking open condemned kettles for the good tin inside them. Venn, in a green army coat shiny with wear, sits down on a broken stove. “They let us keep the coat. No money. No room. No daughter.”')
  })
  if(c.at==='brass'&&f.acts[1]===3)for(const [k,label,hint,line] of [
    ['shop','Offer work as a fitter','Visit at the works. Dar shares trade.','She covers your sketch of the new hinge in tiny crosses. “That one will pull straight out of the jamb. Can I show the girl myself?”'],
    ['room','Offer a latchkey','Let Venn stay over. Dar shares company.','She tries the key in a dozen locks as you walk back. “Habit,” she says. “You’ve got to know where the warm doors are.”']
  ])add(k,label,{hours:0,hint:'Permanent arrangement. '+hint},()=>{
    f.acts[1]=4;f.mum=k;c.log(line+' Tell Dar at home.')
  })
}
// A week of night watches. Each sitter is free on specific nights. A friend
// covers twice if needed, but never on successive nights. The player may fill
// any two. Polly needs a reader on her first and last nights.
const watchers=[
 ['Eska','1356',true],['Dar','24',true],['Una','134',false],
 ['Tess','235',false],['Rook','146',true],['Len','256',false],['You','123456',true]
]
const reader=n=>n===1||n===6
function reason(c,i){
  const f=c.f,n=f.polly.length+1,a=f.polly.filter(x=>x===i).length
  if(i!==6&&i!==1&&!reach(f,1).includes(i)&&!f.keys)return 'Invite the rest of the house first.'
  if(!watchers[i][1].includes(String(n)))return 'Out this night.'
  if(i===f.polly.at(-1))return 'Needs a night off.'
  if(a>=(i===6||i===1||links(f,1).includes(i)?2:1))return 'All watches used.'
  if(reader(n)&&!watchers[i][2])return 'Polly wants an old tale.'
  return ''
}
export function watchView(c){
  const f=c.f
  switch(f.acts[1]){
    case 1:return 'Dar has six nights to work off the debt on Polly’s boots. He gets the second and fourth evenings free. Plan all six watches. She wants someone to read the story of the green soldier on the first and last nights.\n\nYou, Dar and his friends can cover two nights each. Others can offer one. Nobody twice running. Add neighbours by moving Dar or inviting everyone.\n\n'+(f.polly.map((v,i)=>(i+1)+' '+watchers[v][0]).join(' · ')||'No names yet.')+(f.polly.length<6?'\nNext · '+(f.polly.length+1)+(reader(f.polly.length+1)?' · story night':''):'')
    case 2:return 'On the last night Polly finds her mother’s real name in the back of the storybook. Venn, kettle breaker. Ask after her in the Ninth Borough, beyond Twelve Towers.'
    case 3:return 'Go back to Venn in the Ninth Borough to agree a meeting.'
    case 4:return '“I kept thinking if I just put her to sleep in the same bed every night, she’d be all right.” Dar turns Polly’s new boots over in his hands. “Did Venn agree to see us?”'
    case 9:return f.mum==='room'?'Venn’s new key turns so quietly even the cat sleeps through it. Polly sleeps with one of her mother’s sleeves over her shoulder.':'On Sundays Polly goes into the works with her mother. A row of hinges on the wall show what she’s learned so far.'
  }
}
export function watch(c,add){
  const f=c.f
  if(f.acts[1]===1){
    if(f.polly.length<6){
      watchers.forEach(([who,nights,read],i)=>{
        add('sit'+i,who+' · nights '+nights.split('').join(', '),{hours:0,hint:read?'Can read the old tale.':'Keeps watch.',group:'Bedtime',disabled:reason(c,i)},()=>{
          f.polly.push(i);c.log(who+' · night '+f.polly.length+'.')
        })
      })
      if(!f.keys)add('sitall','Invite everyone to sit',{hours:c.state.bag.scPin||c.rank('heart')>=3?0:2,hint:'Open the rota to the whole building.'},()=>{
        f.keys=true;c.log('Polly leans out of bed to wave as you come round with the slate.')
      })
    }else add('sitend','Put the rota into practice',{hours:5,hint:'Each watch you take yourself earns 2 coin. Keep the boiler shoes for a sitter bonus if four different people share the work.'},()=>{
      const n=f.polly.filter(x=>x===6).length
      if(n)c.give('coin',2*n)
      if(new Set(f.polly).size>=4){c.give('tenementClogs');c.log('Dar fits you for a pair of wooden shoes.')}
      f.acts[1]=2;c.log(watchView(c))
    })
    if(f.polly.length)add('situndo','Erase last watch',{hours:0},()=>{f.polly.pop();c.log('Polly works the sponge.')})
  }
  if(f.acts[1]===4)add('dar','Go with them to meet Venn',{hours:2,hint:'Dar shares '+(f.mum==='room'?'company':'trade')+' too.'},()=>{
    f.acts[1]=9;f.boon[1]=f.mum==='room'?'company':'trade';c.mark('polly','Made a place for Venn in Polly’s life');c.xp('heart',3)
    c.log('“I know how it ends,” says Polly as her mother reaches for the storybook. “Tell me what you did next.”\n\n'+watchView(c))
  })
  if(f.acts[1]===9&&f.mail!==f.week+1)add('mind','Cover the next watch',{hours:3,hint:f.mum==='room'?'Venn brings home iron. Once per supper.':'Venn pays 4 coin and adds 2 tin. Once per supper.'},()=>{
    f.mail=f.week+1
    if(f.mum==='room')c.give('iron')
    else{c.give('coin',4);addTin(f,2)}
    c.log('Polly catches you missing out the bit about the horse. She makes you go back and read the whole page again.')
  })
}


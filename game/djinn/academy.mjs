// The sparrow has six feathers. Each is a comparison and a transfer on three
// registers of six. All transfers preserve their sum. Only a sealed program
// compiles to the public 343-row quill protocol described at the bottom.
export const academyPlace={
  djinnSchool:{name:'School on the shoulder',links:[],desc:'A single plank bridges two rooftops. The children sit in a row on one side, bare feet dangling over the gutter. On the other side, a bird made of bent pins.'}
}
export const academyItems={
  djinnSparrow:{name:'Sparrow of the three cases',desc:'Inscribed on its six feathers, a lesson in moving heat, weight and voice. Try it on the stores of Qes or at the School of Cases.',slot:'offhand',tags:'tool metal toy',traits:{craft:2,focus:2}},
  djinnReader:{name:'The primer of Qes',desc:'The script changes direction with every breath. Pupils in the other Stint have been asking for this book.',tags:'paper book',slot:'hand',traits:{lore:2,heart:1,speech:1}}
}
const tests=[
  ['Nard’s dirty shoes','The door opens by weight. Nard wants to get in without bringing in all the mud. “Could we weigh the sun instead?”','Exchange heat and weight for every pair of shoes.',1,
    ['134','402','061'],['314','042','601'],
    'Nard jumps down and does a little stamp in both shoes. An entire morning splashes across the floor. Under the toes you find the first two letters of her name.'],
  ['The brood box','A black bird has laid four eggs under the stove. Half its heat should go to voice for the ones that still weigh something. The empty shells must be left quite alone.','Where weight is positive, give half the heat to voice. Weight is the spare value.',1,
    ['620','501','312','103'],['323','501','213','103'],
    'The shells open in sets of three. Little black heads, still smoking, cry out for food. The nest is made entirely of old school reports from Stint.'],
  ['Weights and measures','The water seller has a thumb so heavy the scale pans turn over. His daughter would like her accounts sorted, with the smallest number first.','Sort each row in increasing order. Try the sorting operation on adjacent pairs, then repeat the first.',3,
    ['641','263','412','532','152','314'],['146','236','124','235','125','134'],
    'The clerk rubs her father’s thumb off seven years’ worth of accounts. By evening he owes the city a small fortune. He comes to the door in his best suit to ask if you do night classes.'],
  ['The two bridges','Pera has lost a little boy in the crowd by the river. Hot people should cross by voice, but if the cold bridge has more than the hot, use the cold bridge first.','Sort heat and weight. Pour the smaller into voice. Now take exactly one from the larger and give it to heat.',3,
    ['132','421','043','253','531'],['123','133','133','145','144'],
    'A small hand comes through the railings and tugs your cuff. “I was watching the fish.” He shows you a stick with a line tied to it. You sit with him until Pera arrives.'],
  ['The red well','A woman climbs the ladder from the well with the fresh, clear face of someone who has just been born. She speaks in gasps. The cellar underneath the school is filling up with people like her.','Pour heat into voice only for the silent. Then, only for the weightless, exchange heat and voice. Finally give one voice to weight wherever possible.',3,
    ['330','510','602','304','050','414'],['042','024','215','412','050','423'],
    'The new arrivals all know the way to the square. They have lived in Qes for years. At their wrists are the little rings that mark an answer to a wish. “We are everything you thought of doing,” one of them says, “just before you chose.”'],
  ['The unchosen','Every unused life must be folded down small enough to ride on the shoulder of the life that did get chosen. The children decide to put the spare life where the conscience used to go.','Sort all three. Give half the largest to the smallest. Then, if the middle number is greater than the last, exchange those two.',5,
    ['615','302','240','432','016','453'],['435','122','222','423','313','534'],
    'On the plank, a girl who stayed behind and a girl who went on a ship are busily comparing their hands. The sailor has lost a finger. The other one fits hers into the gap. The little sparrow opens its beak and all the things you might have said come tumbling out.']
]
const names=['heat','weight','voice']
const parse=s=>[...s].map(Number)
const guards=['Always','If the spare is zero','If the spare is positive','If the source exceeds the target','If the target is empty','If the source is odd']
const ops=['Give one','Pour all that fits','Exchange','Give half, rounded down','Sort low to high','Share evenly, odd one to target']
const pair=([a,b])=>names[a]+' → '+names[b]
const describe=([a,b,t,g])=>guards[g]+' · '+ops[t]+' · '+pair([a,b])
function run(program,seed){
  const row=[...seed]
  for(const [a,b,t,g] of program){
    const x=row[a],y=row[b],spare=row[3-a-b]
    if(![true,!spare,spare>0,x>y,!y,x%2][g])continue
    const amount=[1,Math.min(x,6-y),x-y,Math.floor(x/2),Math.max(0,x-y),x-Math.floor((x+y)/2)][t]
    if(amount>x||amount+y>6)continue
    row[a]-=amount;row[b]+=amount
  }
  return row
}
export const academyInit=()=>({academy:false,lesson:0,drawing:[],nib:[],inscribed:null,table:'',governor:false})
const stock=f=>[Math.min(6,f.food),Math.min(6,f.water),f.guard]
function projected(f){
  const before=stock(f),after=run(f.inscribed,before)
  return [f.food+after[0]-before[0],f.water+after[1]-before[1],after[2]]
}
function fits(row){return row[0]<=12&&row[1]<=12&&row[2]<=6}
function execute(f){
  const row=projected(f)
  if(!fits(row))return false
  ;[f.food,f.water,f.guard]=row
  return true
}
export function flyAfterMarch(c){
  const f=c.f
  if(!f.governor||!f.inscribed)return
  c.log(execute(f)?'The sparrow sorts the march stores. Food '+f.food+', water '+f.water+', guard '+f.guard+'.':'The sparrow leaves a full bin alone.')
}
function wires(f){
  const n=f.nib
  return f.drawing.map((line,i)=>(i+1)+'. '+describe(line)).join('\n')+(n.length?'\nWriting · '+pair(n)+(n.length===3?' · '+ops[n[2]]:'')+'. Spare · '+names[3-n[0]-n[1]]+'.':'')
}
const samples=(f,lesson)=>lesson[4].map((s,i)=>{
  const r=run(f.drawing,parse(s)).join('')
  return [s,r,lesson[5][i]]
})
const pass=rows=>rows.every(([a,b,d])=>b===d)
function ink(f){
  const stockline=f.inscribed?'Sealed · '+f.inscribed.map(describe).join(' / ')+'. March sorting '+(f.governor?'on':'off')+'.':'No sealed program.'
  if(!f.awake||!f.inscribed)return stockline
  return stockline+'\n\nFood / water / guard · '+[f.food,f.water,f.guard].join('/')+' → '+projected(f).join('/')+'. The first six of each go through the bird. Overflow leaves the stores unchanged.'
}
export function academyScene(c){
  if(c.at!=='djinnSchool')return
  const f=c.f,t=tests[f.lesson]
  if(f.menu==='press')return ink(f)+'\n\nDraft · '+(wires(f)||'empty')
  const data=t?samples(f,t):[]
  return (t?t[0]+' · '+(f.lesson+1)+' of '+tests.length+'. '+t[1]+'\n\n'+t[2]+' '+t[3]+' lines or fewer. Read as heat, weight, voice.\nInput → yours / wanted · '+data.map(([a,b,z])=>a+' → '+b+(b===z?' ✓':' / '+z)).join(' · '):'No more examinations. Make up your own lessons and seal the ones worth keeping. Every command acts on a pair. The third number is the spare.')+
    '\n\n'+(wires(f)||'Add a line. Choose two numbers, an operation and a condition. A gift that cannot fit is skipped.')
}
// Public imprint table shared with words: for 0<=h,w,v<=6, row 49h+7w+v
// is three ASCII digits HWV concatenated. No evaluation, imports or dependency.
function seal(f){
  f.inscribed=f.drawing.map(a=>a.slice());f.governor=false
  f.table=Array.from({length:343},(_,i)=>run(f.inscribed,[Math.floor(i/49),Math.floor(i/7)%7,i%7]).join('')).join('')
}
function press(c,add){
  const f=c.f
  add('returnPage','Back to the plank',{hours:0},()=>{f.menu='';c.log('The bird folds its tail.')})
  if(f.drawing.length)add('imprint','Seal the current lines',{hours:1,hint:'Replace the bird’s program. Turn off march sorting. Use on the stores or the lead-shod quill.'},()=>{
    seal(f);c.log('You snap the sixth feather shut. A perfect mechanical replica of your lesson. The bird fixes you with its one black eye.')
  })
  if(!f.inscribed)return
  add('recopy','Copy sealed lines onto the slate',{hours:0,hint:'Replace your draft.'},()=>{
    f.drawing=f.inscribed.map(a=>a.slice());f.menu='';c.log('A faint clicking sound, like a beetle in a matchbox.')
  })
  if(!f.awake)return
  add('stock','Sort the stores once',{hint:'Heat stands for food, weight for water, voice for guard.',disabled:!fits(projected(f))?'The result would overflow a bin.':''},()=>{
    execute(f);c.log('Two little feet stamp the manifest. Food '+f.food+', water '+f.water+', guard '+f.guard+'.')
  })
  add('automatic',f.governor?'Stop sorting after marches':'Sort after every march',{hours:0,hint:'Run after all arrival bonuses. Return here to switch off.'},()=>{
    f.governor=!f.governor;c.log(f.governor?'The bird takes up a post above the city stores.':'The bird comes home to roost.')
  })
}
function draft(c,add){
  const f=c.f,n=f.nib,t=tests[f.lesson]
  if(n.length)add('wipe','Cancel this line',{hours:0},()=>{f.nib=[];c.log('A small shower of filings falls into the gutter.')})
  if(n.length===2){
    ops.forEach((op,i)=>add('op'+i,op,{group:'How to move',hours:0,hint:pair(n)+'. The third value stays as it is.'},()=>{
      n.push(i);c.log(op+' · '+pair(n)+'. Choose when. The spare is '+names[3-n[0]-n[1]]+'.')
    }))
    return
  }
  if(n.length===3){
    guards.forEach((condition,i)=>add('if'+i,condition,{group:'When',hours:0,hint:ops[n[2]]+' · '+pair(n)+'. Spare · '+names[3-n[0]-n[1]]+'.'},()=>{
      const line=[...n,i];f.drawing.push(line);f.nib=[];c.log(describe(line)+'.')
    }))
    return
  }
  if(f.drawing.length<6){
    for(const a of [0,1,2])for(const b of [0,1,2])if(a!==b)add('wire'+a+b,'Move '+pair([a,b]),{group:'Add a line',hours:0,hint:'The spare value will be '+names[3-a-b]+'.'},()=>{
      f.nib=[a,b];c.log(pair(f.nib)+'. Choose an operation.')
    })
  }
  if(f.drawing.length){
    add('erase','Erase the last line',{hours:0},()=>{const last=f.drawing.pop();c.log('You rub out '+describe(last)+'.')})
    add('clean','Clean the slate',{hours:0,hint:'Clear the current draft. Keep sealed lines.'},()=>{f.drawing=[];c.log('A wet sponge squeals across the slate.')})
  }
  if(t)add('teach','Let the children wind the spring',{hint:'Pass this lesson. Your draft stays available at the press. Clear it at will.',disabled:f.drawing.length>t[3]?'Use '+t[3]+' lines or fewer.':!pass(samples(f,t))?'Match every row first.':''},()=>{
    f.lesson++;c.log(t[6]);c.xp('craft',2)
    if(f.lesson===1){c.give('djinnSparrow');c.log('Your sparrow can hold six lines. Take it to the press here to seal a program. You can wind it on the city stores or, if you study there, at the School of Cases.')}
    if(f.lesson===3){
      c.give('djinnReader');c.mark('primer','Taught the children of Qes to read accounts')
      c.log('A little primer, bound in the hide of an onion. There is a new column in it every time you look. Bring it to the Stint beneath the school.')
    }
    if(f.lesson===6){c.mark('sparrow','Gave unchosen lives a second chance');c.give('gem',2);c.log('Two tiny eyes of glass. You may now write school lessons for the night shift.')}
  })
  if(f.lesson)add('press','Open the sparrow press',{hours:0,hint:'Seal or retrieve a program. Use one on the city stores.'},()=>{f.menu='press';c.log('There are three little bins under the beak.')})
  if(!t)add('night','Give a night lesson',{hours:3,hint:'Earn 6 coin and 2 ink.'},()=>{
    c.give('coin',6);c.give('ink',2);c.log('A roomful of tired adults. For the first hour everyone drinks tea. Then Nard comes in and shows them how to walk across the sun.')
  })
}
export function academy(c,add){
  const f=c.f
  if(c.at==='djinnSquare'){
    if(f.academy)add('school','Cross the plank to school',{hours:0,hint:'Program a clockwork sparrow. '+f.lesson+' lessons finished.'},()=>{c.move('djinnSchool');c.log('A row of bare feet swings out of your way.')})
    else{
      const charter=c.done('words:matchbell')
      add('found','Open a school in Qes',{hours:2,hint:charter?'Your charter brings a visiting teacher and two bottles of ink.':'Grant the three wishes or win the embassy match beneath the School of Cases.',disabled:charter||Object.keys(f.wishes).length===3?'':'Requires three wishes or the charter from the other Stint.'},()=>{
        f.academy=true;c.mark('academy','Opened a school on the shoulder of Qes');c.move('djinnSchool')
        if(charter)c.give('ink',2)
        c.log((charter?'Lark climbs through the aperture with a tuning fork clenched between her teeth. She brings two bottles of ink and a bird made of pins.':'The watchman has repaired a bird he found on the palace roof. Inside it, in beautiful lettering, instructions for teaching it to speak.')+'\n\n“Three numbers,” says Nard. “The first one is how hot. The next is how heavy. The last is how loud.” Put the same lesson through every example, one line after another.')
      })
    }
    return
  }
  if(c.at!=='djinnSchool')return
  add('classout','Go back to the square',{hours:0,hint:'Keep the draft and the sealed program.'},()=>{c.move('djinnSquare');c.log('A chorus of disappointed noises as the lesson ends.')})
  if(f.menu==='press')press(c,add)
  else draft(c,add)
}

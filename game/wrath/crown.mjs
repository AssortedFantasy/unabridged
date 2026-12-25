import {techniques,birth,hosts,summoned} from './hosts.mjs'
import {kept} from './storm.mjs'
import {origin} from './incense.mjs'

const parts=['Eye','Crown','Breast','Heart']
const caps=[10,12,12,18]
const armor=f=>caps.map((n,i)=>n-(breached(f)===3&&i<3?2:0)-(f.ash?4:0))
const vow=['iron','breath','salt']
const intent=[
  ['iron','Chains down','I see a chain coming through the clouds with a sheer wall of prisoners swinging at the end.',5,1,0],
  ['salt','Molten gold','The hair comes down over my head in streams of hot metal. At the ends of the hair people are running out of their little round houses.',2,3,0],
  ['breath','Inhale','From all the valleys he draws up the good wet air with the birds still rising in it. My lungs slam together like the covers of a book.',3,0,3],
  ['iron','The king steps','A shadow falls on the floor of the sky. The moving foot, the arch big enough to take the sun under it. It comes down.',6,2,0],
  ['breath','Cry of command','The mouth of Doru comes open wide enough for me to see a second morning breaking in the back of his head.',4,2,1],
  ['salt','Into the furnace','The tongues of fire come out at his command. Down in the great blue space between my feet I see the white steps of Amar begin to run like milk.',2,4,0],
  ['iron','The mailed fist','What is left of the arm swings down on the wall where the girl is beating her pan. I hear it coming long after it strikes.',7,1,0],
  ['salt','Sweat of a god','One drop of it could drown a man. A white stream goes raging down the face, taking the noses off rows and rows of little statues of himself.',3,2,1],
  ['breath','Last silence','The noise goes out of the world. I see the little hole through which it goes, opening in the middle of my tongue.',5,1,4]
]
const ruin=[
  'I go in up to the elbow. I find the cord on which the light comes in and I TAKE IT OFF HIM. The whole sky goes dark for the space of a shout. When I can see again I see the things he saw. Every flame on the face of the world. Every door I have to open.',
  'In at the joint where two leaves of the crown come together. I get my foot against his forehead. The little patch of skin I saw before I came to the city. Here it is. My heel goes through it. The crown splits and goes down in a hail of hot suns.',
  'I tear the plate back. With a noise like the decks of ships breaking up in ice I tear it back. Under the gleaming vessel of his breast the world goes on turning, a globe of scarlet muscle.',
  'I have a hold of the thing. It is running under my hands like a horse. Down one side of it I see a streak of white. My nail has made that mark. My nail has made a river of white across his heart.'
]
const full=f=>f.ash?0:6+(f.voice==='loose'?2:0)+(f.streams.includes(1)?2:0)+Number(kept(f,'M'))
const rage=c=>Math.min(10,6+Number(c.trait('spirit')>=2)+Number(c.rank('heart')>=5)+Number(c.f.twin)+Number(c.f.ash))
export const breached=f=>Number(!!f.voice)+Number(!!f.fist)+Number(f.rain)
const pickTarget=(hp,to,step=0)=>{
  if(!hp.slice(0,3).some(Boolean))return 3
  for(let i=0;i<3;i++){
    const n=(to+step+i+3)%3
    if(hp[n])return n
  }
}
function begin(c) {
  const f=c.f,limits=armor(f)
  f.war={
    hp:limits.slice(),limits,struck:[false,false,false,false],
    turn:0,to:0,city:full(f),power:Math.min(rage(c),3+Number(c.rank('blade')>=4)+Number(kept(f,'O'))),used:[],
    frozen:Number(f.streams.includes(0)),echo:Number(f.twin),
    career:c.job,host:f.host,gold:c.count('coin'),repair:false,open:false
  }
  c.log('I put my foot in the stirrup of a hanging lock of hair and rise into the face of Doru. All the fires in the world leap with me. He knows what I have come for.\n\n“Little animal,” says the mouth that ate the sound of my first cry.\n\nI PUT MY HAND IN HIS EYE.')
}
const special=(f,turn)=>{
  const i=turn%9
  if(f.fist&&i===6)return 'The Bronze Hand is gone. I hear him beat the empty sleeve against his side.'
  if(f.voice&&i===4)return 'The command sticks in his throat on the stump of the tongue.'
  if(f.harmony&&i===8)return 'All my lives in perfect agreement. The silence breaks like a string.'
  return ''
}
function answer(c,s){
  const f=c.f,t=s.turn%intent.length
  const [key,title,line,harm,loss,drain]=intent[t]
  const skip=s.frozen?'Held still':special(f,s.turn)
  const health=Math.max(0,harm-Number(t===1||t===5)*Math.min(3,Math.floor(c.trait('fire'))))
  const city=f.ash?0:loss
  const raw=skip||[health?'−'+health+' health':'',city?'−'+city+' city':'',drain?'−'+drain+' fury':''].filter(Boolean).join(', ')
  const empty=f.ash&&({
    1:'The gold comes down in sheets. In it the windows of Amar burn a second time, all of them empty.',
    5:'The tongues of fire go looking for the white stairs. There is only my shadow, spread on the side of the pit.',
    6:'His fist comes down where the little girl stood. The ash rises as high as his shoulder.'
  })[t]
  return {key,title,line:empty||line,health,city,drain,skip,text:title+' · '+raw+(skip?'':' · answer with '+key.toUpperCase()+'.')}
}
function profile(c,s) {
  return s.hp.map((n,i)=>i===3&&!s.open?'':parts[i]+' '+(n||'broken')+(s.to===i?' (here)':'')).filter(Boolean).join(' · ')+'\nFury '+s.power+'/'+rage(c)+(c.f.ash?' · nothing below': ' · Amar '+s.city+'/'+full(c.f))+(s.echo?' · next '+s.echo+' attacks doubled':'')+(s.frozen?' · still '+s.frozen:'')
}
export function crownScene(c){
  const f=c.f,s=f.war
  if(f.end)return 'I stand where a head once held up the weight of heaven. There is an open road here, where the weather blows from star to star.'
  if(f.collapse)return warning
  if(f.finish)return 'The last piece of Doru beats in my hands. Each time it closes a little flame comes out between my fingers. The whole weight of the great god is in it. There is nothing left of him anywhere else. I have time enough to choose the shape of his extinction.'
  if(!s)return 'I am at the root of his hair. A black forest without a single living leaf. A path goes up the face, as vertical as a shout, from eye to crown to breast. '+(f.host===-1?'I go with my own strength.':hosts[f.host][0]+' will march with me.')+'\n\nBreak Eye, Crown and Breast, then the Heart. Answer his open attacks with the named stroke. A fall or the loss of Amar’s footing resets this climb. All three earlier victories reduce his armor. Changing profession takes effect on the next climb.'
  const a=answer(c,s),b=answer(c,{...s,turn:s.turn+1,frozen:Math.max(0,s.frozen-1)})
  return profile(c,s)+'\n\nNow · '+a.text+'\nThen · '+b.text+'\n\nAnswer his attack or take the hit after your strike. Your health loss is before Guard. '+(s.open?'I have him by the heart!':'My stroke lands here. I can also run freely to another part before striking.')+(s.turn===2&&!s.repair&&!f.streams.includes(2)?' The Anvil will heal a surviving plate this turn.':'')
}
// Pure combat resolution. Apply c.hurt only in the commit step. The printed
// damage is prior to guard; this intentionally leaves guard to the engine.
function predict(c,s,move) {
  const f=c.f,a=answer(c,s)
  const hits=move.hits||[]
  const swung=hits.some(([i])=>s.hp[i]&&(s.open?i===3:i!==3))
  const hp=s.hp.map((n,i)=>{
    if(!n || (s.open?i!==3:i===3))return n
    const val=hits.reduce((p,[j,amount])=>p+(i===j?amount:0),0)
    const doubled=s.echo>0||!s.struck[i]&&f.voice==='host'
    return Math.max(0,n-val*(doubled?2:1))
  })
  const struck=hp.map((n,i)=>s.struck[i]||n<s.hp[i])
  const snapped=hp.flatMap((n,i)=>!n&&s.hp[i]?[i]:[])
  const to=pickTarget(hp,s.to,move.step||0)
  const won=!hp[3]
  const stopped=won||a.skip||move.parry==='*'||move.parry===a.key||Number(move.freeze)>0
  const city=f.ash?0:Math.min(full(f),s.city+(move.mend||0))-(stopped?0:a.city)
  const power=Math.max(0,Math.min(rage(c),s.power+(move.power||0))-(stopped?0:a.drain))
  const heal=move.heal||0
  const damage=stopped?0:a.health
  const turn=s.turn+1
  const frozen=Math.max(0,s.frozen+(move.freeze||0)-1)
  const echo=Math.max(0,s.echo-Number(swung))+(move.echo||0)
  const repair=turn===3&&!f.streams.includes(2)&&!s.open
  const before=hp.map((n,i)=>s.hp[i]-n)
  // The anvil closes wounds. It cannot undo a victory won before the climb.
  const limits=s.limits??armor(f)
  const mend=repair?hp.findIndex((n,i)=>i<3&&n>0&&n<limits[i]):-1
  const restored=mend<0?0:Math.min(3,limits[mend]-hp[mend])
  if(mend>=0)hp[mend]+=restored
  return {hp,to,city,power,heal,damage,turn,frozen,echo,struck,snapped,stopped,before,mend,restored,open:to===3}
}
function forecast(c,s,p) {
  const n=p.before.flatMap((x,i)=>x?[parts[i]+' −'+x]:[])
  if(p.heal)n.push('heal '+p.heal)
  if(p.damage)n.push('hit '+p.damage+' before Guard')
  else n.push('safe')
  if(p.mend>=0)n.push('repair '+parts[p.mend]+' +'+p.restored)
  if(!p.hp[3]&&!c.f.ash&&(breached(c.f)<3||c.f.rescued.length<5||!c.done('wrath:untouched')))n.push('Final blow. Closes the storm and unfinished battles.')
  if(p.city!==s.city)n.push(p.city<=0?'climb lost':'Amar → '+p.city)
  if(p.power!==s.power)n.push('fury → '+p.power)
  if(p.echo)n.push('double '+p.echo)
  if(p.frozen)n.push('still '+p.frozen)
  if(p.to!==s.to)n.push('next '+parts[p.to])
  return n.join(' · ')
}
function play(c,s,id,line,p,once) {
  const f=c.f,a=answer(c,s)
  c.log(line)
  for(const i of p.snapped)c.log(ruin[i])
  if(p.heal)c.heal(p.heal)
  if(!p.hp[3]) {
    f.finish=true;f.war=null
    c.mark('heart','Took all that was left of Doru into my hands')
    c.xp('blade',3)
    c.log('There is one beat left in the world. I have my two hands about it. '+(f.ash?'I hear the perfect quiet of the great pit beneath me.':'Down on the wet white steps a little girl cries, “'+f.cry+'!”'))
    return
  }
  if(a.skip)c.log(a.skip==='Held still'?'Held! He strains against the air that holds him still.':a.skip)
  else if(!p.stopped){
    c.log(a.line)
    if(p.damage)c.hurt(p.damage)
  }
  else c.log('I break '+a.title.toLowerCase()+' on the way down.')
  if(p.mend>=0)c.log('The sparks on the anvil gather in the wound of his '+parts[p.mend]+'. It knits over.')
  if(!f.ash&&p.city<=0){
    c.log('The tower under my feet folds like rush matting. The people drop through the trapdoors set for this very hour and I with them. No, great husband! NO. I will come back till I have you! I must begin the climb anew.')
    f.war=null;return
  }
  if(p.open&&!s.open)c.log('There he is. THE WHOLE OF HIM IN THAT ONE RED THING. The heart flings itself from side to side against the broken cage of the god.')
  const {to,hp,turn,city,struck,power,frozen,echo,open}=p
  Object.assign(s,{to,hp,turn,city,struck,power,frozen,echo,open})
  if(once)s.used.push(id)
}

const warning='All Amar will burn to nothing. Every person in this city dies, including Red Tam’s family and all companions you raised. No more city visits with the living, no more rescues, no remaining side battles or gifts. Permanent −1 Heart, +2 Might everywhere. Cannot be undone. Doru loses four strength on every part. Broken plates stay broken. His heart keeps at least one beat. His attacks can no longer break your footing. He still has to die by your hand.'
// The fire can be lit in the middle of an ascent. Keep the blow sequence,
// spent strokes and existing wounds, including a heart already laid bare.
function burn(f){
  const s=f.war
  const limits=s?.limits??armor(f)
  f.ash=true
  if(!s)return
  s.city=0
  s.limits=limits.map(n=>n-4)
  s.hp=s.hp.map((n,i)=>Math.max(i===3?1:0,n-4))
  s.to=pickTarget(s.hp,s.to)
  s.open=s.to===3
}
function fire(c,add) {
  const f=c.f,group='The last fire'
  if(f.ash||f.end||f.finish)return
  if(!f.collapse) {
    add('kindle','Consider feeding the city to the flame…',{group,hours:0,hint:'Irreversible devastation after confirmation. Read the cost first.'},()=>{
      f.collapse=true
      c.log('He hangs over them all. I know how to bring him down. Put the whole city through the little door of the fire at once. Burn up the place that burns. Leave him without his ground. I see Red Tam below me shouting up the stair to his wife. I see the light on the little copper pan.\n\n'+warning)
    })
    return
  }
  add('never','I keep the city under me',{group,hours:0,hint:'Continue without sacrifice.'},()=>{
    f.collapse=false;c.log('I kick the mouth of the fire shut. “Hold my foot, Amar!” A hundred hands shoot up between the steps.')
  })
  add('ash','Destroy Amar and everyone in it forever',{group,hours:0,hint:warning+' Type ASH to confirm. A different answer spares the city.',input:{label:'Write ASH to destroy Amar',initial:'',limit:12}},word=>{
    f.collapse=false
    if(word!=='ASH') {
      c.log('My mouth stays open. No word comes out to do the work. The city lives.')
      return
    }
    burn(f)
    c.mark('ash','Burned Amar and every living soul in it')
    c.log('I give the word.\n\nEvery mouth in Amar opens. I see the white of every eye. I see the man with the ham lift it above his head as the water comes in. I see Tam run up the stair against the weight of the women coming down it. My girl has dropped her hammer to use both hands upon the pan. I hear in the pan the sound of my first name.\n\nAND I AM THE FIRE.\n\nI eat them to the last one. I eat the noise of the pan. I take my heel from the back of the world. There is no more weight on it. There is not a soul in all Amar. The huge man falls toward me through the light, his fingers reaching everywhere for a thing to hold. I have unmade the ground of my enemy.\n\nI rise out of the pit with two more Might, one less Heart. Forever.')
  })
}
export function fight(c,add) {
  const f=c.f,s=f.war,group='On the face of Doru'
  if(f.finish||f.end)return
  fire(c,add)
  if(f.collapse)return
  if(!s){
    add('climb','Up into the face of Doru',{group,hours:1,hint:'He answers each blow. '+(f.ash?'The city is gone.':full(f)+' city strength. If it runs out I start again.')+' Ordinary defeat sends me to the inn. Return through the Velvet Border.'},()=>begin(c))
    for(const i of summoned(c)){
      const [name,,,fn]=hosts[i]
      const m=fn({to:0})
      add('host'+i,(f.host===i?'Release · ':'Call · ')+name,{group:'Who comes with me',hours:0,hint:'Bring one past deed to the battle. '+moveText(m)},()=>{
        f.host=f.host===i?-1:i
        c.log(f.host<0?'I open my fingers and the road closes behind the last of them.':'“'+f.cry+'!” I cry down all the roads that brought me here. '+name+'. They are coming.')
      })
    }
    return
  }
  if(!s.open)for(let i=0;i<3;i++)if(s.hp[i]&&i!==s.to)add('aim'+i,'Run to '+parts[i],{group:'Change target',hours:0,hint:'No counterblow.'},()=>{
    s.to=i
    c.log(['I leap from eyelash to eyelash through the thunder of his blinking.','Along the ridge of the forehead to the burning root of the crown.','I drop from his cheek to his collar in a shower of sparks.'][i])
  })
  const attack=(id,label,m,line,once=false)=>{
    if(once&&s.used.includes(id))return
    const p=predict(c,s,m)
    const hint=(once?'Once. ':'')+(m.parry?'Parry '+m.parry.replace('*','any')+'. ':'')+forecast(c,s,p)
    add('blow'+id,label,{hours:0,group:once?'Great strokes':'Fury',hint,disabled:s.power+(m.power||0)<0?'Not enough fury':''},()=>play(c,s,id,line,p,once))
  }
  const t=s.to
  attack('iron','Iron · drive down',{parry:'iron',hits:[[t,6+Number(c.trait('might')>=4)]],power:-2},
    'Blow for blow, O king! The hammer goes down through the place where I have set the word '+f.cry+'.')
  attack('salt','Salt · sweep across',{parry:'salt',hits:[[t,3],[pickTarget(s.hp,t,1),1]],power:1,step:1},
    'I run before the wind of my own stroke. I see the white of the salt come out on the wound.')
  attack('breath','Breath · tear upward',{parry:'breath',hits:[[t,2]],power:3},
    'I sink the hook of my arm into him and sing through my teeth. All the great air of the world comes up into my back.')
  attack('howl','Spend all fury in one stroke',{hits:[[t,Math.max(1,s.power*2)]],power:-s.power},
    'I AM COME TO THE PLACE THAT WAS SHOWN TO ME. I strike with all I am.')
  const named=(id,record)=>{
    if(record){
      const [label,line,fn]=record
      attack(id,label,fn(s),line,true)
    }
  }
  named('past',birth[f.origin]||birth.open)
  named('calling',techniques[s.career])
  if(s.host>=0)named('host',hosts[s.host].filter((_,i)=>i!==1))
  if(f.fist)attack('hook','Hang him on his own nerve',{parry:'*',hits:[[t,5]],power:2},'I pull on the nerve that runs all the way to his hand. The wreckage below rises on the other end and swings like a wrecking ball into his jaw.',true)
  if(f.rain)attack('wash','Give him all the rivers',{freeze:2,hits:[[t,3]],mend:2},'Up from below, Hunt! Cup! Grief! Let the cold blue water break his will to stand!',true)
  if(kept(f,'M'))attack('pin','Miri’s pin',{freeze:1,hits:[[t,4]],power:1},'Miri runs up the edge of my arm and drives her spike through the pupil of the night.',true)
  if(!f.ash&&s.city<full(f)){
    const bell=c.has('wrBell'),flag=c.has('wrFlag')
    attack('rally','Hold the stair with Amar',{parry:'*',mend:3+Number(bell)+Number(flag),power:-2},
      'I turn my back on him. “I need you up here,” I call.'+(bell?' I strike the bell with my elbow.':'')+
      (flag?' I drop the long end of the flag. Tam winds it round his waist.':'')+
      ' The first person up is a woman with a hod of wet mortar. The second has a trowel. A whole street of them, coming up to meet me.',true)
  }
  add('retreat','Abandon the climb',{group,hours:0,hint:'Reset the climb. Keep earlier victories. Choose another ally or calling at the foot.'},()=>{
    f.war=null
    c.log('I wrap my legs around a lock of his hair and let myself down laughing. He has had a look at me. He knows who it is coming up after him.')
  })
}
function moveText(m) {
  return [m.hits?'Damage '+m.hits.map(q=>q[1]).join('/'):'',m.parry?'parry '+m.parry.replace('*','any'):'',m.heal?'heal '+m.heal:'',m.power?'fury +'+m.power:'',m.echo?'double next '+m.echo:'',m.freeze?'hold '+m.freeze:'',m.mend?'city +'+m.mend:''].filter(Boolean).join(', ')+'.'
}

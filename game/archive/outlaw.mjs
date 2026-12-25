
// The archive of contraband. A bundle always contains a principal work and
// a second piece. The second can turn the first on its head. The three strong
// pairings have distinct effects on the business campaign in the press.
import {sides,sects} from './nine.mjs'
export const pit='arCut'
export const banInit=()=>({outlaw:false,casebox:'',tract:'',opened:[],pins:[],load:null,
  sold:{},rag:false,lettersMade:[],scar:0,passage:'',memorial:'',knifeBook:false})
const pieces=Object.fromEntries(sides.flatMap(s=>sects[s].texts.map(a=>[a[0],[...a,s]])))
const owner=k=>pieces[k][5]
const short=k=>pieces[k][1]
const turn=k=>pieces[k][4]
const worn=(c,id)=>c.state.gear&&Object.values(c.state.gear).includes(id)
const cross=(a,b)=>[a,b].sort().join('/')
// Contradictions with an identifiable third party capable of acting on them.
const cuts={
  'audit/gone':['Twenty-one','The official nineteen and a bill for burying two more. When the Loose End cut their losses they cut off the names of two soldiers. When the Buyers did their accounts they restored the soldiers and charged the other nineteen for the burial.',
    'Two blue coats, stiff with salt and dried blood, are brought out of the store at the back of the lower hospital and laid at the feet of the man who gave the order to turn. He has refused to pay for cleaning them.'],
  'dry/shaft':['The crooked boot','The private with the short leg had to go first across a turning shaft. He got four seconds. Two respectable men have made whole careers out of the question of his courage.',
    'Borr’s other boot, the one his mother paid to have built up, is carried through the streets on a long pike. Enn Rusk walks the wrong way through the procession calling his name until his voice gives out.'],
  'animals/girls':['The small investor','What the laundry can put aside out of the high price of a bath comes directly out of the low price of a woman. We should like a price on the next forty years of washing both kinds of dirt off the same skin.',
    'The women with their savings in the company come down in force to tell the women in the slings how little it comes to a head. The first one down takes such a fright at the drop that the men at the winch have to hold her over the edge to be sick.'],
  'settle/wind':['The second engine','Mera Cray wants to get rid of the gangs as soon as the new water wheel is ready. Jit Moult wants the shed by the water. Between them a country’s worth of iron and unemployment.',
    'The men who were to have built the machine for Mera make her an offer on the stock of iron. “Supposing,” begins the engineer, standing at the head of the great slipway, “you had to come to us for your bath.”'],
  'quiet/weight':['The view from above','A man above the reservoir bought the right to be feared. A woman at the foot of the slope has exercised it for nothing. Look how far the smallest drop of your filth can go.',
    'They find out which of the old officers had his quarters directly over the scales. When he leaves for his club he has to step round thirty women standing on the pavement with their legs together.'],
  'olive/terms':['The only safe exit','The insurers won’t pay out if a sling leaves the wheel. The guard was free to walk off the job altogether. Who signed for the girl in the sling?',
    'Three men from the Crag company walk out and sit down on the grass. A good many more have turned their backs on the lift. In the shade of a broken cart a man with a triangular file is cutting all the company marks off his equipment.'],
  'cost/heel':['We pass it along','He hurts your back because his feet hurt. He takes the water to sell it back to you. Both those men live by the fable that you turned up by chance in time to put things right.',
    'The people who make the boots of the Border Horse have shut up their shop and gone with a party of travelling showmen. For a ticket they offer you the experience of trying on an officer’s boots and strutting on a board above the crowd.']
}
function face(c){
  if(c.done('press:butcher')||c.done('press:baron'))return ['baron','The man on the door spots you. He asks the photographer, very clearly, to get your face and the faces of both your companions in the same frame. He opens the door with a grin that makes the cut in his cheek show white. “Got the buyer. Let’s have the stock.”']
  if(c.done('library:founder'))return ['laet','A young woman on a horsehair stool gets up to shake your hand. “You got the other strips off the books. We thought it would be you. I’m Rose. If you hear them coming through the door I want you to get my boy well away from here.”']
  if(c.job==='salt'||c.job==='palm'||c.done('heist:quiet'))return ['trade','The boy at the hatch asks how much for a winter’s work and a pony. Without a word about your character he shows you the little rack full of coats with false backs.']
  if(c.past==='siege'||worn(c,'pathHelm'))return ['guard','The man in the corner with a horse crudely tattooed over his knuckles gets between you and the door and stands there with one finger raised. For a moment there is a smell of hot leather. “You come down here to find names? I’ll start you a list. Mine’s Lem.”']
  if(c.past==='mill'||c.job==='join'||c.job==='waste')return ['pit','The door comes open at once. You checked the little wedge under the moving jaw of the press without having to think about it. “Got a hand in!” a woman calls. “Move your great bodies. Let the worker through.”']
  if(c.past==='cell')return ['lash','They’re arguing over the right way of getting a coat off a man with his arms still bound to the post when somebody notices your face. You have to step back into the passage. A woman with half a hand comes out. “They flogged my dad in the street. He had a word for the ones that come to watch.”']
  if(c.count('coin')>=80||c.job==='barter')return ['money','The woman at the hatch looks you over and whistles. A boy comes out with a leather bag on a string. “Admissions. We’ve got us a special rate for the friends of commerce.”']
  if(c.past==='court')return ['song','Through the panel you hear three voices trying to find the top part of a particularly filthy song. It is a tune generally played at weddings when the couple are required to remove articles of clothing. You finish the verse for them. In the silence you hear the bolt go over.']
  return ['other','The passage stinks of scorched hair. At the end of it a boy is burning the names off the corner of a bundle of cheap novels. “Are you going to read these or are you here to be insulted?”']
}
const faces={
  trade:'Borrow a false coat for free.',
  money:'Ten coin for immediate access or get your hands dirty.',
  guard:'Lem puts a copy of his own account into your hand.',
  pit:'A piece of work ready to go and a wage of six.',
  lash:'Sura gives you her account before she lets you speak.',
  song:'They teach you the words of the song.',
  laet:'Rose still owes you for Laet’s book. Take the hidden way.',
  baron:'A porter has been paid to follow you. First crossing costs two more suspicion.',
  other:'They want help at the machine.'
}
const risks=c=>Math.max(0,2+Number(c.count('coin')>60||c.fame>=40)+Number(worn(c,'pathHelm'))+
  (c.f.passage==='baron'&&!Object.keys(c.f.sold).length?2:0)-
  Number(c.job==='salt'||c.job==='palm'||c.done('heist:quiet'))-Number(c.trait('stealth')>=2))
const target=(f,s)=>f.sold[s]
const next=f=>sides.filter(s=>!target(f,s))
const ready=f=>next(f).length===0
const result=f=>f.pins.length===2&&cuts[cross(...f.pins)]
const status=(f,s)=>target(f,s)?' · '+target(f,s).style:''
function text(c,id){
  const f=c.f,q=pieces[id]
  if(!f.opened.includes(id)){
    f.opened.push(id)
    if(f.opened.length%3===0)c.xp('guile')
    if(f.opened.length===15)c.mark('black','Read all fifteen works proscribed under the Order of the Nine')
  }
  f.tract=id
  f.casebox=owner(id)
  c.log(q[1]+'\n'+q[2]+'\n\n'+q[3]+'\n\nAcross the foot in block letters — '+q[4])
}
function init(c,kind){
  const f=c.f
  f.outlaw=true
  f.passage=kind
  c.log('Three years ago at Twelve Towers nineteen people were cut to pieces on the ninth water hoist. The company, the veterans in its pay and the women who haul the water each turned out a paper. The ban on printing the names of the dead put the best work of all three underground.\n\nRose, the woman whose child burns the addresses, lets the pressure off a rack of folded sheets. “Take two. A story and something that cuts it. If the whole bundle’s friendly, the bastards will buy their own.”')
  if(kind==='guard')text(c,'olive')
  if(kind==='pit'){c.give('coin',6);text(c,'animals')}
  if(kind==='song')text(c,'fly')
  if(kind==='lash')text(c,'weight')
  if(kind==='trade'||kind==='laet'){f.rag=true;c.log('Your first bundle will travel under cover.')}
}
const title=(c,s)=>c.place(sects[s].place).name
const history=f=>sides.map(s=>sects[s].paper+status(f,s)).join(' · ')
const homeScene=f=>f.casebox?sects[f.casebox].cause+' '+sects[f.casebox].price:
  'Each town gets one raid on its bookstalls. Pick two texts. Sell the first side’s account alone, or give both sides the wall. Some pairs expose a buried detail. Pin two to see the connection.'
export function outlawScene(c){
  const f=c.f
  if(c.at===pit){
    if(!f.outlaw)return face(c)[1]+' '+faces[face(c)[0]]
    if(f.load)return 'Destination · '+title(c,f.load.side)+'. '+f.load.pins.map(short).join(' / ')+'. Deliver or bring it back to break up the bundle.'
    const named=f.pins.map(short).join(' / ')||'none'
    return homeScene(f)+'\n\n'+history(f)+'. Opened '+f.opened.length+'/15. Pinned · '+named+'. '+(result(f)?'Cut · '+result(f)[0]+'. ':'')+
      (ready(f)?'Every town has a copy.':f.rag?'Under cover.':'Suspicion '+f.scar+'/4. The next exposed delivery adds '+risks(c)+'. At four, lose the delivery fee and go to ground here.')
  }
  if(!f.outlaw)return
  const s=sides.find(k=>sects[k].place===c.at)
  if(s&&f.load?.side===s)return 'A rectangle of whitewash with the last week of news showing through it in patches. A man on a ladder asks what you’ve got.'
}
export function outlawNote(c){
  const f=c.f
  if(f.load)return 'Take the banned pair to '+title(c,f.load.side)+'. Choose how to use them there.'
  if(f.scar>=4&&!ready(f))return 'Lose the tail in the cuttings cellar at Stillwater.'
  if(f.outlaw&&ready(f)&&!f.memorial)return 'Return to the cuttings cellar to read the reckoning.'
  return ''
}
const splash=(x,s)=>({
  turn:[
    'Every seat in the hoist yard fills. A ladder is brought for the woman at the back who says she was in the first sling. They let her get her first word out. After that you can hear the abuse halfway up the tower.',
    'A boy with a horse sewn on his sleeve goes through the little crowd handing out the torn halves to veterans. The old men read to the men at the back who have lost their sight. A surprisingly high voice comes from the third row. “Read the other one too, you bloody liar.”',
    'The men who deal in sections of the pipe at Lorn have sent a lad with a bag of coin to buy up every copy before the noon price goes out. They get a bagful of sheets with a large hole torn in the middle. The printed bits have been fastened to the outside of the windows.'
  ],
  paid:[
    'Sura walks up and lifts the sheet to see whose name has been left underneath. “You think I like the way you’ve done that? It stinks.” She turns back to the others. “See it gets up all the same.”',
    'A man in blue takes the second part of the bundle from you. All down the front of the works men are studying the first part. In the passage behind you a cat jumps off the sill ahead of a brief hot flash.',
    'The payment goes through three different hands on its way across the room. The printed account will go in a packet with each certificate of a right to water. The stuff you were paid to hold back will be wrapped round the cuttings from the barber’s floor.'
  ],
  names:[
    'The man from the works goes in behind you with a squad of watchmen. “Those hands. Those four. Keep them out of the sling.” One of the women spits on your back. None of them looks away.',
    'The collector makes a cross against the men who used to serve in the ranks. A little later a cart is driven into the foundry yard for their belongings. Someone throws a boot up at your head.',
    'They tear out the names of the printers from the working copy. A boy on the lower stair takes a knock in the face for saying he’s got the wrong coat on. The man in the photograph turns the frame to face the wall.'
  ]
})[x][sides.indexOf(s)]
function deliver(c,style){
  const f=c.f,l=f.load,s=l.side,[a,b]=l.pins,cut=cuts[cross(a,b)]
  const hit=style==='names', honest=style==='turn',auth=honest&&cut
  let pay=hit?24:honest?(cut?12:5):16
  const company=c.done('press:own'+s)
  if(company&&hit)pay+=12
  const cost=hit?0:f.rag?0:risks(c)
  f.scar=hit?0:f.scar+cost
  const caught=f.scar>=4
  const rec=f.sold[s]={style,pins:l.pins,cut:!!auth}
  f.rag=false
  f.load=null
  f.pins=[]
  f.tract=''
  f.casebox=''
  if(!caught)c.give('coin',pay)
  c.mark(style+s,(hit?'Sold the underground printers at ':honest?'Carried two accounts into ':'Sold an exclusive account in ')+title(c,s))
  if(auth){c.mark('cut'+s,cut[0]);c.xp('lore',2)}
  if(hit)c.mark('blood','Sold a proscribed writer’s address')
  c.xp(honest?'heart':'guile',2)
  c.log('AT '+title(c,s).toUpperCase()+'\n\n'+turn(a)+(honest?'\n\n'+turn(b):'')+'\n\n'+splash(rec.style,s)+
    (auth?'\n\n'+cut[1]+'\n\n'+cut[2]:'')+(company?'\n\nThe local sheet is yours. They don’t need to ask which way the story will go.':'')+
    (caught?'\n\nYou have a face to lose now. You spend the fee getting out through a freight depot where they only look at the size of a man’s hands.':'\n\nYou take '+pay+' coin.'))
}
function ending(c,choice){
  const f=c.f,list=Object.values(f.sold),six=list.filter(x=>x.cut).length,rap=list.filter(x=>x.style==='names').length
  f.memorial=choice
  c.mark(choice,choice==='mouths'?'Sent the outlaw books back out through their readers':choice==='ironbox'?'Sold the plates to the Ring':'Reconstructed the last minutes of the Nine')
  if(choice==='ironbox'){
    c.give('coin',rap?65:42)
    c.give('arLicence')
    c.log('“To do as we please with?” Lath asks. You touch the edge of the nearest plate to show him the little catch. The raised surface slips off the backing into your hand. Lath looks at it with a kind of animal interest. “Can it be made smooth again?”\n\nHe is still polishing the name off a woman’s mouth when you leave with your licence and '+(rap?65:42)+' coin.'+(rap?' Rose has gone. Her boy’s coat hangs on a hook. One sleeve is turned inside out.':' Rose asks you for a loan of the price of two passages up the coast.'))
  }else if(choice==='shaft'){
    c.give('arWeight')
    c.log('You paste the last of the strips round the cylinder. Under the little slit there is a gap just wide enough for the heel of a hand to turn the thing. You do.\n\nFirst a woman taps her toe on an iron plate. Three men walk towards her. Their backs are to a drop of a hundred feet. A rope parts, a guard takes a step. The woman reaches past him and takes hold of the bar. He brings his arm down hard on hers. The next instant he is under her, with his body between her and the teeth of the wheel.\n\nShe is beating his head with a piece of shoe. He is keeping the wheel off her with his left arm. When the bar comes round again it takes both of them.\n\nRose watches '+six+' times. She stops the picture at the moment of impact. “That’s her. I thought I’d want him dead when I saw it. Run it through for me again.”')
  }else{
    c.give('arBite')
    c.log('You pick the work apart. Each person leaving the cellar takes two or three words fixed in the mind, hidden under the roof of the mouth. In a matter of hours the whole banned run of the Nine is walking about the town, talking to strangers on the steep roads.'+
      (rap?' They have put a passage in about you. A man who first knew you in a place with a low ceiling. A coat and the shape of a person in it. A terrible price on a name. It will follow you.':'\n\nA girl on the market steps gives a flawless account of the man dying on the shaft. The boy next to her has every name they’d sooner have kept out of it. They fight like fishwives over which of them ought to go first.'))
  }
}
const group='Order of the Nine'
export function outlaw(c,add){
  const f=c.f
  if(f.load&&sects[f.load.side].place===c.at){
    const cut=cuts[cross(...f.load.pins)],cost=f.rag?0:risks(c)
    const warned=f.scar+cost>=4?'Watch intercepts the fee.':''
    const a=f.load.pins[0],s=f.load.side
    const effects=(n)=>'Suspicion +'+cost+'. '+(warned||n+' coin.')
    add('both','Post both pieces',{group,hint:(cut?'Expose “'+cut[0]+'”. Gain leverage on the local paper. ':'A little leverage in the local paper war. ')+effects(cut?12:5)},()=>deliver(c,'turn'))
    add('exclusive','Suppress the second piece',{group,hint:sects[owner(a)].name+' gets the whole wall. A bribe to silence the other side. '+effects(16)},()=>deliver(c,'paid'))
    add('betray','Hand over the printers’ addresses',{group,hint:'People will lose work. Clear suspicion. Take '+(c.done('press:own'+s)?36:24)+' coin. Readers will remember.'},()=>deliver(c,'names'))
    return
  }
  if(c.at!==pit)return
  const button=(key,label,fn,hint='',g=group)=>add(key,label,{group:g,hours:0,hint},fn)
  if(!f.outlaw){
    const [kind]=face(c)
    if(kind==='money')add('admit','Pay the special rate',{group,cost:{coin:10},hours:0},()=>init(c,kind))
    const hours=kind==='money'||kind==='other'?2:0
    add('enter',hours?'Work a turn at the press':'Enter the proscribed collection',{group,hours},()=>init(c,kind))
    return
  }
  if(f.load){
    button('break','Break up the bundle',()=>{
      f.load=null
      c.log('The wrappers come off. You have both pieces back before you.')
    })
    return
  }
  if(f.scar>=4)add('hide','Go to ground in a disused bath',{hours:c.job==='ford'?1:5,group,hint:'Clear suspicion.'},()=>{
    f.scar=0
    c.log('The pipes are choked with fur and the stuff they put in perfume to make it last longer on the skin. A man goes by the door three times at intervals, unbuckling something each time. When he is called away you go back to the table.')
  })
  if(ready(f)&&!f.memorial){
    const all=Object.values(f.sold).filter(r=>r.cut).length
    add('plates','Sell the plates to the Buyers’ Ring',{group,hint:'Permanent. Gain a licence for commerce and at least 42 coin.'},()=>ending(c,'ironbox'))
    add('mouths','Teach the forbidden run by heart',{group,hint:'Permanent. Gain a charm for voice and nerve.'},()=>ending(c,'mouths'))
    if(all>=2)add('shaft','Turn the cylinder of the dead',{group,hint:'Permanent. Two pairs of linked accounts let you reconstruct the disaster. Gain the weight.'},()=>ending(c,'shaft'))
  }
  if(!f.casebox){
    for(const s of sides){
      const j=sects[s]
      button('box'+s,'Read '+j.paper,()=>{
        f.casebox=s
        f.tract=''
        c.log(j.name+'\n\n'+j.cause+'\n\n'+j.price+' '+j.opening)
      },j.name+' · '+j.mouth+'.')
    }
  }else{
    button('sides','See all three papers',()=>{
      f.casebox=f.tract=''
      c.log('Rose tilts a drawer forward with her knee. It takes all her weight to keep the bed of type from slipping out.')
    })
    for(const [id,heading,by] of sects[f.casebox].texts)add('black'+id,heading+(f.opened.includes(id)?' · read':''),{group:sects[f.casebox].paper,hint:by,hours:f.opened.includes(id)?0:1},()=>text(c,id))
  }
  const id=f.tract
  if(id&&!ready(f)&&!f.pins.includes(id)){
    button('pin','Pin “'+short(id)+'”',()=>{
      f.pins=[...f.pins.slice(-1),id]
      c.log(turn(id)+(result(f)?'\n\n'+result(f)[1]:''))
    },'Put this one last. A third piece pushes out the first.')
    if(c.rank('lore')>=4||c.done('library:founder'))button('foil','Look for another side of the story',()=>{
      const k=Object.keys(pieces).find(b=>cuts[cross(id,b)])
      c.log(k?'Try '+short(k)+' in '+sects[owner(k)].paper+'.':'A powerful piece by itself. No surviving text answers it directly.')
    })
  }
  if(f.pins.length!==2||ready(f)||f.scar>=4)return
  const g='Street publishing'
  button('flip','Reverse the order',()=>{
    f.pins.reverse()
    c.log(f.pins.map(turn).join('\n\n'))
  },'Only the first will appear if you sell an exclusive.',g)
  if(!f.rag){
    const free=c.job==='waste'||c.job==='folio'||c.done('archive:edition')&&c.rank('craft')>=5
    add('false','Bind inside a legal book',{group:g,cost:free?{}:{cloth:1},hint:'Protect this delivery from suspicion. Rag pickers, copyists and skilled binders with a commonplace book save cloth.'},()=>{
      f.rag=true
      c.log('You can see the seam against a strong light. Then again half the books coming up the road are patched and remade a dozen times before they get to their destination.')
    })
  }
  for(const s of next(f))button('run'+s,'Carry to '+title(c,s),()=>{
    f.load={side:s,pins:[...f.pins]}
    c.log(f.pins.map(turn).join('\n\n')+'\n\nAt '+title(c,s)+', decide how much of this will see the light of day.')
  },'A single visit to the territory of '+sects[s].paper+'. Bring an undelivered bundle back here to change your mind.',g)
}

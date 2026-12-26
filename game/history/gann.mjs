import { legacy, end, complete, built, has, bit } from './layers.mjs'

// Press three scents into one pass, from the centre out. Each dog samples a
// different part. The innermost scent determines who may carry the document.
const scent=['milk','blood','fur','fennel','smoke','fish']
const owners=['Households','Wounded','Kennel dogs']
const names=['Box','Hush','Candle']
const law=[
  'Box reads the outer coat. Only food or a road herb counts. Fish or fennel.',
  'Hush reads across the fold. No blood may touch fish. Smoke must touch blood.',
  'Candle sees only the middle. A pup wants a fish, a soldier needs smoke, a family must carry the scent of a dog.'
]
const gifts=[
  ['Ask the wet nurse for milk','The nurse fills a tiny thimble for you. A row of soldiers with broken hands are waiting for her to feed them their soup.'],
  ['Take blood from a bandage','The scarlet seeps rapidly up the hairs of the little brush. The wounded soldier asks you to watch for a grey dog with three white feet.'],
  ['Comb out a dog’s coat','A minute’s work with a rib of wood leaves you with enough hair to make a second dog.'],
  ['Rub a hill off the map','The boy’s paper ears stand up straight. “You can’t leave a gap like that! Here, I’ll put in a valley.”'],
  ['Collect the camp smoke','You hold a cold lid over the truce fire. The man in fur has been burning the petitions he promised to take to the king.'],
  ['Steal scraps from the negotiator','“There’s more in the king’s tent,” he says without looking up. “Go round the back and tell them Hare sent you.”']
]
const quarters=[[0],[3],[1,2],[4,5]]
const allowed=(f,i)=>!!(f.scents&bit(i))
const read=s=>[...s].map(i=>scent[i]).join(' → ')
function judges(pass){
  const [a,b,t]=pass
  return [
    '35'.includes(t),
    !/15|51/.test(pass)&&(!pass.includes('4')||/14|41/.test(pass)),
    b==='245'[a]
  ]
}
const freed=[
  'A woman leads the families out in pairs under a single laundry line. The last carries a little box of earth from each hearth. It takes six trips to get all the earth through.',
  'The soldiers move in the deep slow tide of a single injured creature. A grey dog with three white feet walks the length of the line, and then all the way back.',
  'The gate guard unclips every collar. Half the dogs run out. The others turn round twice and lie down to sleep. A decision, freely made.'
]

export function gannScene(c,q) {
  const f=c.f
  return (f.gann===7?'The city has emptied of everyone who wanted to leave.':'Passes for '+owners.filter((_,i)=>!(f.gann&bit(i))).join(', ')+'. Choose who carries the pass, then two distinct outer scents. All three dogs must agree at the north gate.')+
    '\n'+(f.pass?'Scent inside to outside · '+read(f.pass)+'. ':'')+
    'Sources · milk at gate, fennel at lodge, blood and fur in yard, smoke and fish in field.'+
    (f.law&&f.gann!==7?'\n'+law.join(' '):'')+
    (!f.truce&&f.gann?' Hare is hiding something in the field.':'')
}

export function gann(c,q,a) {
  const f=c.f,s=f.pass
  if(f.wall.includes(6)&&!allowed(f,5))a('plate','Feed the guard from the twins’ bowl','Keep the scent of fish and some fish for the road.',()=>{
    f.scents|=bit(5);c.give('fish',2)
    c.log('You divide the fish along its backbone and the dogs attend solemnly to the ceremony.')
  })
  for(const i of quarters[q])if(!allowed(f,i))a('scent'+i,gifts[i][0],'Reusable '+scent[i]+' for making passes.',()=>{
    f.scents|=bit(i)
    c.log(gifts[i][1])
  })
  if(q===1&&!f.law)a('rules','Learn the kennel laws','The boy has learned the dogs’ speech with paper ears.',()=>{
    f.law=true
    c.log('“The old lady in the field would read the king’s letter for us, if he hadn’t fed it to the fire first. But we can write new ones. Here.”\n\n'+law.join('\n'))
  })
  if(f.gann!==7) {
    function free(i) {
      f.gann|=bit(i)
      f.pass=''
      c.log(freed[i]); c.xp('guile',2)
      legacy(c,2,[1,0,2][i])
      if(f.gann===7) {
        end(c,2,'gate','Let all Gann go free')
        c.give('hsCollar')
        c.log('They have left you a collar of rank. Any dog that will come to your whistle is entitled to cross a frontier.')
      }
    }
    if(s.length<3){
      for(let i=0;i<6;i++) {
        if(!allowed(f,i)||s.includes(String(i)))continue
        if(!s&&(i>=3||(f.gann&bit(i))))continue
        a('rub'+i,s?'Coat with '+scent[i]:owners[i]+' · '+scent[i],s?'Next layer, going outwards.':'Name the bearer of this pass.',()=>{
          f.pass+=i;c.log('The warm wax takes the print of your thumb. '+read(f.pass)+'.')
        },0,'Make a pass')
      }
    }
    if(s)a('peel','Peel back a layer','Remove the outermost scent.',()=>{
      f.pass=s.slice(0,-1);c.log('The wax rolls up into a little curl.')
    },0,'Make a pass')
    if(q===0) {
      if(f.wall.includes(4)&&!(f.gann&bit(2)))a('jaw','Bite a leaf with the wooden jaw','Pass the kennel dogs. Clears any partial pass.',()=>free(2))
      if(s.length===3)a('sniff','Present the pass','The dogs point out the first failing layer. A rejected pass can be reworked.',()=>{
        const i=judges(s).indexOf(false)
        if(i<0)free(Number(s[0]))
        else c.log(names[i]+' sits down on your foot. The boy makes you a little sign. '+law[i])
      })
      if(!(f.gann&bit(2))&&s.length===1&&s==='2'&&(complete(f,2)||has(c,'hsCaptain')))a('smuggle','Present the old scent of fish','Carry on the terms of the original safe conduct. Releases the kennel dogs.',()=>{
        c.log('An old memory of oily fish rises off the pass. All three dogs sit back on their haunches to sing.')
        free(2)
      },1,'The old pass','',has(c,'hsCaptain')?{}:{fish:1})
      if(!(f.gann&1)&&built(f,3,3))a('translate','Read the treaty in two tongues','An older treaty gives the households passage. Discards a pass in progress.',()=>{
        c.log('Box listens with the peculiar look of someone hearing the voice of a parent long dead.'); free(0)
      })
      if(!(f.gann&2)&&built(f,4,2))a('carry','Move stretchers beneath the arch','The herd’s road has no gate. Discards a pass in progress.',()=>{
        c.log('The stretchers take a much older road beneath the walls.');free(1)
      })
    }
  }
  if(!f.truce&&q===3) {
    if(!f.mask)a('mask','Watch the man feed the old dog','Find out why Hare has taken the ivory treaty from her.',()=>{
      f.mask=true
      c.log('His mask slips as he bends. The face underneath has a red groove around its neck, the mark of a soldier. “She was mine,” he says. “She gave away our position three winters running. Every time we tried to make a fight of it, she would run and fetch the other side.”\n\nHe buries a piece of ivory under the dog. “If word reaches them we’re ready to talk they’ll hang us as traitors. You’ve seen the frame.”')
    })
    if(f.mask) {
      a('hound','Let the hound carry the ivory','Trust in the custom of safe conduct. Needs a pass for the dogs.',()=>{
        f.truce='dog'
        c.log('With great care she takes the ivory in her mouth. Two armies watch her halve the distance, rest on her belly and start again. The conqueror comes down from his seat to help her with the last few yards.\n\nHare pulls his mask straight. “Four winters,” he says.')
        c.mark('hound','The fourth winter of the peace dog')
        legacy(c,2,3)
      },1,'Truce',f.gann&4?'':'Free the kennel dogs first')
      a('forge','Forge the king’s invitation','Smuggle the treaty back into the king’s own papers. Keeps the hound here.',()=>{
        f.truce='ink'
        c.log('You use a pair of paper ears to hold the new seal. In the morning the generals are astonished to discover their own surrender in their handwriting. They blame the drink and agree to honour it. The dog spends her last winter asleep in the sun beside Hare.')
        c.give('coin',5);legacy(c,2,3)
      },2,'Truce',f.law||c.rank('guile')>=3?'':'Learn the kennel laws or reach guile 3',{ink:1})
    }
  }
}

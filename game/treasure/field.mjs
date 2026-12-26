import { cases,local,stories,letters,known,cleared,discovered,offended,location,finds,progress,countRead,stateOf,stolen } from './catalogue.mjs'
import { ui,point,record,mark,shortLead,reason,kept,attuned,rank,wearing } from './common.mjs'

// First stabilise the deposit. Each local history then calls for a different
// way of separating it. Mistakes lose evidence, never the objects themselves.
const soils={
  soot:['Soot','A black film comes away at the least touch. Even your breath disturbs it.','fix','wax','cloth','A veil of soot settles into the corners of the backing like a drawing in charcoal.'],
  root:['Roots','Thick white threads pass through the lid and back into the earth. The case moves when the branch above you moves.','brace','wood','wood','The tree takes your weight. For a moment you can see a little white world of intersections under the bark.'],
  loam:['Wet earth','Water runs into the pit as fast as you can scrape the mud out. A scrap poking through the surface curls up the moment it sees air.','bath','clay','oil','An inch of water in the tray keeps all the edges from curling. A worm unpacks itself and goes home.'],
  lime:['Mortar','The lid is held fast by a mass of yellow lime with sparks of shell in it. The letters on the lime are terribly faint.','fix','paper','ink','Every stroke comes off on the paper. The hand gets easier to read as it grows tired.'],
  scree:['Loose stone','A column of rubble leans in against one end of the cache. A little stone comes skidding down it.','brace','stone','ore','The little pile stops moving. There are strange bright beetles in the dry cracks between the stones.'],
  salt:['Salt','White crystals fill the joints. Drying has already split one small packet into three parts.','bath','salt','salt','A fine white smoke streaks the water as the crystals loosen their hold.'],
  cloth:['Textile','A weave as fine as cobweb holds everything in its place. You can count threads where the light comes through.','fix','silk','cloth','The strands come up on the backing in the shape of a flattened bird. A faint smell of burnt lavender.']
}
const techniques={
  fix:['Lift a contact print','Save a film of writing or loose fibres on a backing.'],
  bath:['Build a shallow bath','Keep a waterlogged deposit wet or ease out salt.'],
  brace:['Take the load on props','Keep moving roots or loose stone from bearing on the lid.']
}
const second={
  A:['sieve','A scatter of meal surrounds the objects. We want the grains as well as the sack.','You tip the screen and a line of tiny black seeds rolls into the light.'],
  B:['measure','Everything lies along a straight line leading into the dark. Its bearing is important.','Two crossed strings and a pencilled bearing give you the direction of the old tunnels.'],
  C:['cast','The lid has a line of negative marks where it bit into something softer.','The marks come up in relief. Even the king’s old measurements look small in your hand.'],
  D:['sieve','A gritty scarlet powder runs right through the deposit. Keep a sample apart from the larger particles.','The fine material passes through. For a moment the bottom of the white tray is red as a cut.'],
  E:['cast','Someone left a little hollow impression in the base of the box. Collect the shape of the missing thing.','The tip of a delicate wing comes up against your thumb in plaster.'],
  F:['measure','An unfamiliar animal has left a distinct trail in and out. Note exactly which way it went.','The bearings are strange. Some of the tracks go straight up.'],
  G:['cast','A hollow mark of sealing wax has been pressed into the lid. Find the shape of the seal.','Your copy is so good that one of the children present asks you to sign a letter.'],
  H:['measure','The remains lie exactly where they fell. Someone was facing the wind. Trace the direction.','You catch the wind on your cheek from the side the deer would have known best.']
}
const finish={
  measure:['Plot the alignment','Retain direction using a pair of strings.'],
  sieve:['Screen over a tray','Separate fine material from coarse.'],
  cast:['Take a cast','Retain the shape of a cavity.']
}

function blank() {
  return {step:0,hurt:0,wrong:[],taken:[],debt:[],returned:[]}
}
function resolver(c){
  const f=c.f
  return f.on===c.at&&f.site&&cases[f.site]?.at===c.at?cases[f.site]:null
}
const textCount=(c,s)=>s.ids.filter(id=>stateOf(c,id)==='on site').length
function intro(c,s){
  const f=c.f,g=record(f),soil=soils[s.soil]
  if(!g.open) {
    const phase=g.step?second[s.t][1]:soil[1]
    const clue=rank(c,'lore')>=2||c.trait('dig')>=2||kept(c,'hsBook')
    const intended=g.step?finish[second[s.t][0]][0]:techniques[soil[2]][0]
    return s.name+' · '+soil[0]+'. '+phase+(clue?' Suggested technique · '+intended+'.':'')+'\nA wrong technique mixes evidence. You can restore the records later. Objects survive.'
  }
  const rights=g.rights?'Removal agreed.':g.debt.length?'Disputed removals · '+g.debt.length+'.':'Ask for permission after identifying the evidence, or risk a claim.'
  const notes=s.ids.map((id,i)=>(g.read&&s.answer===i?'✓ ':'')+c.item(id).name+' · '+stateOf(c,id)+'. '+finds[id].detail)
  if(f.inspect)return reason(c,f.inspect)+'\n'+rights+' '+labelPrice(c,f.inspect)
  return [s.name+' · '+s.story, ...notes, g.read?'Attribution recorded. '+rights:s.question, g.hurt?'Mixed evidence. Casts and full prices require conservation.':''].filter(Boolean).join('\n')
}
export const active=c=>!!local[c.at]&&c.f.joined&&c.f.on===c.at
export function fieldScene(c){
  if(!active(c))return
  const s=resolver(c)
  if(s)return intro(c,s)
  return 'Field book · '+local[c.at].map(s=>!known(c.f,s.id)?'One unreported site.':s.name+' · '+(discovered(c.f,s.id)?textCount(c,s)+' objects here.':s.lead)).join('\n')
}
export const compensation=(c,id)=>Math.ceil(c.item(id).value/2)
export function appraisal(c,id){
  const f=c.f,g=f.files[finds[id].site],v=c.item(id).value
  const proof=g?.proofs?.includes(id)?4:0
  if(!g?.read)return Math.max(1,Math.floor(v/3))+proof
  return Math.max(2,v+(g.hurt?-3:rank(c,'lore')>=5?4:1)+proof)
}
function labelPrice(c,id) {
  const f=c.f,g=record(f)
  return 'Base value · '+appraisal(c,id)+' coin. '+(g.proofs?.includes(id)?'Maker identified.':'Proving the maker at the saleroom adds four before any claim.')
}
function uncover(c,s,g) {
  const f=c.f
  g.open=true
  c.log(s.story+'\n\n'+s.question)
  if(!g.hurt)c.xp('craft')
  if(!f.first) {
    f.first=s.id
    c.mark('first','Opened a cache for the House of Small Things')
  }
  if(s.n<7) {
    const k=s.t+(s.n+1)
    if(!discovered(f,k))point(c,k)
  } else c.log('The trail reaches its end here. File the evidence at the House of Small Things in Cloth Market.')
  const other=local[s.at].find(p=>p!==s)
  if(!known(f,other.id)) {
    mark(c,other.id)
    c.log('Beneath your first plan someone has marked another site nearby. '+other.lead)
  }
}
function tools(c,a,s,g) {
  const f=c.f,soil=soils[s.soil],two=g.step===1
  const choices=two?finish:techniques
  const best=two?second[s.t][0]:soil[2]
  const quick=c.trait('dig')>0||rank(c,'craft')>=3||kept(c,'hsTrowel')
  const stage=two?'Record the context':'Stabilise'
  for(const [id,[label,hint]] of Object.entries(choices)){
    a(id,label,hint,()=>{
      if(id===best)c.log(two?second[s.t][2]:soil[5])
      else if(rank(c,'craft')>=5||c.trait('focus')>=4)c.log('You recognise the mistake by touch before any damage is done. You reach for a different tool and carry on.')
      else{
        c.log('Too late to change your mind. The deposit breaks up in your hands. The House can still use the finds, but you will need to restore their context.')
        g.hurt++
      }
      if(++g.step===2)uncover(c,s,g)
    },quick?1:2,stage)
  }
  if(!two) {
    const material=c.tagged(soil[3]).find(k=>!finds[k]&&!wearing(c,k)&&!c.item(k).slot&&c.item(k).value<=4)
    const support=material||soil[4]
    a('block','Lift the deposit in one block','Keep the full record using '+c.item(support).name.toLowerCase()+'.',()=>{
      c.log('Tan’s method. A tight jacket round the edges, a line underneath the base. When it comes up the whole field is suddenly small enough to fit on your lap.')
      g.step=2;uncover(c,s,g)
    },1,'Shortcuts','',{[support]:1})
    a('rush','Break through the cover','Fast. Sacrifice the record until you can piece it together.',()=>{
      g.step=2;g.hurt=2
      c.log('A crack across the top. The order of deposition is lost.');uncover(c,s,g)
    },1,'Shortcuts')
  }
}
export function resolve(c,s,g) {
  g.read=true
  c.log('You put the '+c.item(s.ids[s.answer]).name.toLowerCase()+' beside the official record. '+finds[s.ids[s.answer]].detail)
  if(!g.wrong.length)c.xp('lore',2)
  else c.xp('lore')
  if(progress(c.f,s.t)===8) {
    c.mark('file'+s.t,'Reconstructed '+stories[s.t].name)
    c.log('Eight correct attributions. Call a hearing in the case room at Cloth Market.')
  }
  if(countRead(c.f)===64)c.mark('all','Read the evidence from all sixty-four caches')
}
function examine(c,a,s,g) {
  const f=c.f,owner=stories[s.t].claim
  for(let i=0;i<4;i++) {
    const id=s.ids[i]
    if(!g.read&&!g.wrong.includes(i))a('cite'+letters[i],'Cite '+c.item(id).name,finds[id].detail,()=>{
      if(i===s.answer)resolve(c,s,g)
      else {
        g.wrong.push(i)
        c.log('This piece is real, but it can’t answer the question. '+s.question+(g.wrong.length>=2?' Look for evidence connected with '+finds[s.ids[s.answer]].theme+'.':''))
      }
    },0,'Evidence')
    a('object'+letters[i],c.item(id).name+' · '+stateOf(c,id),reason(c,id),()=>{
      f.inspect=id;c.log(reason(c,id))
    },0,'Objects')
  }
  if(!g.read&&rank(c,'heart')+Math.min(2,c.trait('speech'))>=4)a('hear','Hear a family witness','An oral record answers the question directly. '+owner+' remember.',()=>{
    c.log('“We’ve been trying to tell people that for years. Put the thing down for a moment. Look at me when I tell you.”')
    resolve(c,s,g)
  },1,'Evidence')
  if(g.hurt)a('mend','Reconstruct the record','Recover full value and permission to make museum facsimiles.',()=>{
    g.hurt=0
    c.xp('craft');c.log('You match broken surfaces until the whole deposit fits into one drawing again.')
  },c.rank('lore')>=4?1:2*g.hurt,'Conservation','',c.rank('craft')>=3||attuned(c,'work')?{}:{ink:1})
  if(g.read&&!g.rights) {
    const rep=offended(f,s.t)
    const trusted=rank(c,'heart')>=3||attuned(c,'kin')||c.done('history:report')||c.done('kin:accord')
    const denied=g.debt.length?'Settle removals first':rep.length?'Outstanding claims on this trail':''
    const agree=()=>{
      g.rights=true
      c.xp('heart')
      c.log(owner+' appoint you a keeper. You may take the whole lot, use it, exhibit it or keep it safe at home. Any object you choose to give back will be kept here permanently.')
    }
    a('agree',trusted?'Make a keeper’s agreement':'Help the families copy their records','Permission to take any of the four objects. Heart 3, family gear or a history of service shortens the job.',agree,trusted?1:5,'Custody',denied)
    if(!trusted)a('bind','Pay the copyist','Secure a keeper’s agreement without the wait.',agree,0,'Custody',denied,{coin:4})
  }
  if(g.debt.length) {
    const fee=g.debt.reduce((p,id)=>p+compensation(c,id),0)
    const settle=()=>{
      g.debt=[]
      c.log(owner+' enter your compensation in the record. You may negotiate an ordinary agreement again.')
    }
    a('pay','Compensate the owners','Clears every claim at this site, including lost and sold objects.',settle,0,'Custody','',{coin:fee})
    a('serve','Work off the claim','Keep any objects you still have. Clears this site.',settle,(rank(c,'heart')>=4?4:8)*g.debt.length,'Custody')
  }
  if(!g.hurt&&g.read&&!g.copies)a('castAll','Make four museum facsimiles','Works even for lost finds. They cannot be sold, equipped or consumed.',()=>{
    g.copies=true
    c.log('A row of pale twins, each with a line through the maker’s mark so nobody can ever pass it off as the real thing.')
  },rank(c,'craft')>=3?1:3,'Conservation')
  if(g.rights&&textCount(c,s)>1)a('pack','Pack all remaining originals','Take all the objects still available at this site.',()=>{
    const ids=s.ids.filter(id=>stateOf(c,id)==='on site')
    for(const id of ids){g.taken.push(id);c.give(id)}
    c.log('You write out a receipt for '+ids.map(id=>c.item(id).name).join(', ')+'.')
  },1,'Custody')
}
function inspect(c,a,s,g) {
  const f=c.f,id=f.inspect,state=stateOf(c,id),v=c.item(id)
  a('objects','Back to the deposit','Compare the four objects.',()=>{
    f.inspect='';c.log(s.question)
  })
  if(state==='on site') {
    a('take',g.rights?'Take with permission':'Remove without permission',g.rights?'Becomes usable in your pack.':'Disputed. The families block agreements and hearings across the trail. Return or compensate here.',()=>{
      c.give(id);g.taken.push(id)
      if(!g.rights) {
        g.debt.push(id)
        c.log('A cold place in the ground in the exact shape of the '+v.name.toLowerCase()+'. '+stories[s.t].claim+' file a claim against you.')
      }else c.log('You sign the receipt and put the '+v.name.toLowerCase()+' in your pack.')
      f.inspect=''
    },1,'Keep')
  }
  if(c.has(id)){
    const disputed=stolen(f,id)
    a('restore',disputed?'Replace the missing object':'Return for good',disputed?'Removes the claim. The object can be recovered later with permission.':'Permanent gift. Keep your records and any facsimiles.',()=>{
      c.take(id);g.taken=g.taken.filter(k=>k!==id)
      if(disputed) {
        g.debt=g.debt.filter(k=>k!==id)
        c.log('It fits. The people who came to watch leave without saying a word.')
      }else{
        g.returned.push(id);c.xp('heart',2)
        c.log('You put the object into the keeping of '+stories[s.t].claim.toLowerCase()+'. They give you a rubbing of the receipt.')
        if(!f.firstGift){c.mark('gift','Gave an original back to its keepers');f.firstGift=id}
      }
      f.inspect=''
    },1,'Keep')
  }
}

export function fieldActions(c,add){
  if(!c.f.joined||!local[c.at])return
  const f=c.f,a=ui(add,'Field book'),s=resolver(c)
  if(!active(c)) {
    const done=local[c.at].filter(k=>discovered(f,k.id)).length
    const named=local[c.at].find(k=>known(f,k.id)&&!discovered(f,k.id))
    a('look','Check for old caches · '+done+'/2',named?named.lead:'Check local leads, claims and past digs.',()=>{
      f.on=c.at;f.site='';f.inspect=''
      c.log('You turn to the pages for '+c.place(c.at).name+'.')
    })
    return
  }
  a('close','Close the field book','Keep all current work.',()=>{
    f.on='';f.site='';f.inspect='';c.log('You tuck the pencil back into its loop.')
  })
  if(!s) {
    if(c.has('trHouseKey')&&local[c.at].some(p=>discovered(f,p.id)))a('key','Unlock the back door','Return to the House of Small Things through an opened cache.',()=>{
      c.move('trHouse');c.log('The keyhole was on the underside of the lid all along. At the back of the box an astonished mouse is hurrying out of the gallery.')
    },0,'Field book')
    for(const site of local[c.at])if(known(f,site.id))a('visit'+site.id,site.name,stories[site.t].name+' · '+site.lead,()=>{
      f.site=site.id
      f.files[site.id]??=blank()
      c.log(discovered(f,site.id)?site.story:site.lead)
    })
    if(local[c.at].some(p=>!known(f,p.id))) {
      const hear=rank(c,'heart')>=2||c.trait('speech')>=2
      const see=rank(c,'wild')>=3||c.trait('sight')>=2
      a('rumour',hear?'Ask the oldest neighbours':see?'Read the old tracks':'Walk the boundaries','Find local sites without earlier clues. Faster with heart, wild, speech or sight.',()=>{
        for(const p of local[c.at])if(!known(f,p.id))point(c,p.id)
      },hear||see?1:4)
    }
    return
  }
  const g=record(f)
  a('near','Other local sites','Leave this cache in place.',()=>{
    f.site='';f.inspect='';c.log('You close the cover over the site.')
  })
  if(f.inspect)inspect(c,a,s,g)
  else if(!g.open)tools(c,a,s,g)
  else examine(c,a,s,g)
}

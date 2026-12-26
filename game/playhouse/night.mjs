import {cast} from './blocking.mjs'
import {replies} from './prompt.mjs'
import {sites,needs,habits,start,pairNo,lanes,ways,foot,together,show,route} from './streets.mjs'
import {snaps,plates,notes} from './plates.mjs'
// photos and double use triangular pairNo bits in the order in plates.mjs.
// stage can cast any developed pair. One exposed street plate from the Ladder
// adds a step on every outing. See stage:lantern.
export const nightInit=()=>({night:false,walk:null,escort:-1,photos:0,double:0,album:false,backs:{}})
const count=m=>m.toString(2).split('1').length-1
const number=g=>pairNo(...g.ids)
const pair=g=>g.ids.map(i=>cast[i]).join(' & ')
const dual=(f,n)=>Boolean(f.double&(1<<n))
function read(f,n){
  const [at,title,text,extra]=plates[n]
  const back=f.backs?.[n]
  return title+'\n\n'+text+(dual(f,n)?'\n\n'+extra:'\n\nSecond exposure · finish at '+sites[at]+'.')+
    (back?'\n\nOn the back, in two hands\n'+back.map(([i,a])=>cast[i]+' · '+notes[i][a]).join('\n'):'')
}
export function nightScene(c){
  const f=c.f,g=f.walk
  if(!g)return (f.album?'Contact sheets · choose a sitter.':'The company are allowed out in pairs. Each has two wishes. Send each to both kinds of street alone, then bring them together anywhere for a photograph. You have eight steps between the two of them.'+(c.done('stage:lantern')?' A lantern from the Borrowed Ladder adds a ninth.':''))+
    ' '+count(f.photos)+'/15 photographs · '+count(f.double)+' double exposures.'+(f.escort<0?'':' With '+cast[f.escort]+'.')
  const n=number(g)
  const left=g.limit-g.history.length
  return [pair(g)+' · '+left+(left===1?' step':' steps')+' left. Finish together anywhere after both walks. For a double exposure meet at '+sites[plates[n][0]]+'.',
    show(g,0)+'\n'+show(g,1),
    'Only arriving alone counts. Both share the steps. '+(together(g)?'Ready for a photograph.':'The photographer can suggest a route.'),
    'Home · Back kitchen, Bunkhouse / Freedom · Kite rail, Empty plinth / Trouble · Guardroom, Newspaper / Strangers · Public bath, Wake'].join('\n\n')
}
function take(c,g){
  const f=c.f,n=number(g),bit=1<<n,at=plates[n][0]
  f.backs??={}
  f.backs[n]=g.ids.map(i=>[i,f.answers[i]])
  if(!(f.photos&bit)){
    f.photos|=bit
    c.give('coin',3)
    c.xp('heart')
    c.mark('photo'+n,'A night off for '+pair(g))
    c.log('An offer of three coin for a print. For the first time they both put their hands out for it. They give you their pay afterwards, laughing.')
    if(count(f.photos)===3){
      c.give('playhouseLens')
      c.log('You earn a lens for three sittings. The photographer shows you how to catch a little of someone else’s night in the edge of a picture.')
    }
    if(f.photos===32767){
      c.mark('album','Gave the whole company a night off together')
      c.give('playhouseAlbum')
      c.log('All fifteen pairs of hands are reaching out of their pictures to take hold of one another. It makes the book very difficult to close.')
    }
  }
  if(at===g.pos[0]&&!(f.double&bit)){
    f.double|=bit
    c.give('ink')
    if(f.double===32767){
      c.mark('dark','Found a second picture in every photograph')
      c.give('gem',3)
      c.log('You pour the silver back out of the tray in a single unbroken sheet. In it you see the six of them eating breakfast, getting ready for work, late as usual and shouting down the stairs for a comb. You get three clear stones for it at the silver desk.')
    }
  }
  c.log(read(f,n));f.walk=null
}
function walking(c,add,g){
  const f=c.f,n=number(g),dbl=g.pos[0]===plates[n][0]
  if(together(g))add('photo','Take the photograph'+(dbl?' twice':''),{hours:2,hint:plates[n][1]+'. First portrait pays 3 coin. First double exposure adds ink.'},()=>take(c,g))
  if(g.history.length<g.limit)for(let k=0;k<2;k++){
    const actor=cast[g.ids[k]]
    for(const t of ways(g,k)){
      const out=foot(g,k,t)
      const hidden=!lanes[g.pos[k]].includes(t)
      const hint=(hidden?'Private shortcut. ':'')+(t===g.pos[1-k]?'Meet up. No wish.':out.got[k]!==g.got[k]?'✓ '+needs[t]:needs[t]||'Stage door')+(together(out)?' · Ready for a picture.':'')
      add('walk'+k+t,actor+' → '+sites[t],{group:actor,hours:0,hint},()=>{
        out.history.push([k,g.pos[k],g.got[k]])
        f.walk=out
        c.log(snaps[t][t?g.ids[k]:0])
      })
    }
  }
  const button=(id,label,hint,fn)=>add(id,label,{group:'Photographer',hours:0,hint},fn)
  if(g.history.length)button('unwalk','Retrace one step','Restore the last position and wish.',()=>{
    const [k,x,got]=g.history.pop()
    g.pos[k]=x;g.got[k]=got
    c.log('Two quick backward steps and the glass is clean.')
  })
  button('map','Ask for directions','See a shortest way from here to both exposures, if possible.',()=>{
    const moves=route(g,plates[n][0])||route(g)
    c.log(!moves?'“That won’t leave enough light. You can retrace a step.”':!moves.length?'“Hold it there.”':moves.map(([k,t])=>cast[g.ids[k]]+' → '+sites[t]).join(' / '))
  })
  button('quitwalk','Call them home','Discard this walk.',()=>{f.walk=null;c.log('The photographer puts the cap back on. Two small sighs.')})
}
export function nightActions(c,add){
  const f=c.f
  if(f.walk)return walking(c,add,f.walk)
  const mood=replies(f)
  cast.forEach((name,i)=>{
    const j=f.escort
    if(i===j)return
    const ids=[i,j].sort((a,b)=>a-b),n=pairNo(...ids)
    if(f.album&&j>=0&&!(f.photos&(1<<n)))return
    add('guest'+i,(f.album?'See ':j<0?'Invite ':'With ')+name+(j>=0?(dual(f,n)?' ★':f.photos&(1<<n)?' ✓':''):''),{hours:0,
      hint:f.album?(j<0?'Find a photograph.':plates[n][1]):habits[i]+' and '+mood[i]+(j<0?'':'. Second exposure at '+sites[plates[n][0]]+'.')},()=>{
      if(j<0){
        f.escort=i
        c.log(f.album?'The photographer runs a finger down the index.':name+' comes out onto the step. “Who else is coming?”')
      }else if(f.album)c.log(read(f,n))
      else{
        f.walk=start(ids,mood,c.done('stage:lantern'));f.escort=-1
        c.log('It takes '+pair(f.walk)+' a little time to realise they can go in different directions.')
      }
    })
  })
  if(f.escort>=0)add('unpick','Choose another sitter',{hours:0},()=>{f.escort=-1;c.log('They shuffle round on the step.')})
  if(f.photos)add('album',f.album?'Plan another walk':'Look through the album',{hours:0},()=>{f.album=!f.album;f.escort=-1;c.log(f.album?'A book held together with string.':'The entire company is out on the step.')})
  add('in','Back to the playhouse',{hours:0},()=>{f.night=false;f.escort=-1;f.album=false;c.log('A door shuts on the city.')})
}
export function nightDoor(c,add){
  add('night','Give the company a night off',{hours:0,group:'After the applause',hint:'Explore Lorn in pairs. '+count(c.f.photos)+' portraits in the album.'},()=>{
    c.f.night=true
    c.log('One by one they step over the high sill into the public street. They all take the same high step again when they come to the place where the door would have been on the other side of the set. There’s a man with a camera on the corner. “You might get them for me,” he says. “When they’ve forgotten how to stand.”')
  })
}

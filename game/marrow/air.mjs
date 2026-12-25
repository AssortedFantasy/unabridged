import {stats,has,menu,shock,warm,station,phase} from './common.mjs'

// Courses are [wind, lift, gate]. Vertical position must remain 0..6.
// A missed gate costs a stay. The preview and landing share predict().
const courses=[
  ['The blue run',[[0,0,3],[1,1,4],[0,1,5],[-1,-1,4],[0,-1,3]],
    'Kite post to the Tall Nest. The old bird still takes the evening paper.'],
  ['The school train',[[1,0,4],[0,-2,3],[-1,1,3],[2,0,5],[0,-2,3],[0,-1,2]],
    'An old school hangs in the blue with a dozen pupils still inside. Fly the chalk hoop through the windows.'],
  ['Race the cough',[[1,-1,2],[1,1,4],[1,1,6],[0,-1,5],[-1,-1,3],[0,-2,1],[1,0,2]],
    'The cough comes once in a long age. Beat it to the top and carry a letter outside.']
]
const verbs=['Dive','Slip down','Glide','Bank up','Climb']
const direction=n=>n>0?'+'+n:String(n)
export const startAir=()=>({flying:null,pilot:false,reds:[],rescue:'',letter:'',wind:0,jet:false})
function predict(c,adjust) {
  const f=c.f,r=f.flying,s=stats(f)
  const [wind,lift,gate]=courses[r.course][1][r.step]
  const speed=Math.max(-2,Math.min(2,r.speed+wind+adjust))
  const altitude=r.altitude+speed+lift
  const near=Math.abs(altitude-gate)
  const miss=near>(s.sight>=4 || has(f,'rose') || c.trait('focus')>=4?1:0)
  return {speed,altitude,miss,near,price:Math.abs(adjust)===2 && s.spring<4 && c.trait('speed')<4?2:0}
}
export function airText(c) {
  const f=c.f,r=f.flying
  if(r && c.at==='mrKite') {
    const [title,route]=courses[r.course]
    return title+' · Height '+r.altitude+'/6 · Vertical speed '+direction(r.speed)+' · Stays '+r.stays+' · Lift '+r.air+' · Hoops '+r.hits+'/'+route.length+
      '\n\n'+route.slice(r.step,r.step+3).map(([w,l,g],j)=>(j?'Then':'Now')+' · Wind '+direction(w)+', thermal '+direction(l)+', target '+g).join('\n')+
      '\n\nWind and steering change your speed (±2 max). Move by speed plus thermal. Miss a hoop and spend a stay. Leave the 0–6 band and crash. Sight 4, focus 4 or a weather flower gives one height of leeway.'
  }
  if(c.at==='mrKite') return 'Rig a kite to reach the Tall Nest. The crew sell you nothing you don’t need. They expect the air to pay you back.'
  if(c.at==='mrNest'&&f.letter==='together')return 'Two people hang a swing from an oar. The old bird holds the rope in her beak while the woman ties a knot with both hands.'
  if(c.at==='mrNest') return f.rescue?'The new arrivals have chalked a hopscotch court on a sleeping wing.':'The old bird, Ida, knows the names of every schoolchild who ever looked up and saw her coming.'
  if(c.at==='mrMeadow' && f.rescue) return 'A little flock of newly hatched kites follows the farmers down the hill. Each has a small child looking after it.'
}
function finish(c) {
  const f=c.f,r=f.flying,i=r.course
  if(!f.pilot) {
    f.pilot=true
    c.mark('pilot','Flew the South Lung')
    c.log('The first time you land at the nest Ida taps you on the breast with her great beak. A hollow place opens in your chest. Body capacity +1.')
  }
  if(!f.reds.includes(i)) {
    f.reds.push(i)
    if(i===1) {
      f.rescue='class'
      c.log('The children come through the school windows in a line holding on to one another’s sashes. Last of all a large, very old schoolmistress drags herself up and asks to be excused from games.')
      c.mark('school','Brought the school train down in one piece')
    }
    if(i===2) {
      f.letter='sealed'
      c.log('Ida tucks a square letter under your tongue. “For the woman who keeps the chapel in the ear. Don’t trouble to read it. I was in a terrible state.”')
      c.mark('cough','Flew ahead of the great cough')
    }
  }
  if(r.hits===courses[i][1].length) {
    c.mark('ace','Flew a perfect line through the lung')
    c.give('gem')
    c.log('Every hoop. The prize is a stone that fell from the old bird’s crop the year the sky was built.')
  }
  c.give('coin',r.hits)
  c.xp('wild',3)
  c.log('The post pays '+r.hits+' coin.')
  f.flying=null
  c.move('mrNest')
}
function pilot(c,add) {
  const f=c.f,r=f.flying
  const fly=menu(c,add,'At the tiller')
  for(let j=-2;j<=2;j++) {
    const {speed,altitude,miss,price,near}=predict(c,j)
    const harm=altitude<0 || altitude>6
    fly('fly'+(j+2),verbs[j+2]+' · '+altitude+' high',[
      'New speed '+direction(speed),harm?'Crash':miss?'Lose one stay':near?'Inside tolerance':'Perfect',price?'Spend two lift':''
    ].filter(Boolean).join('. '),()=>{
      r.air-=price
      r.speed=speed
      r.altitude=altitude
      if(miss) r.stays--
      else r.hits++
      if(harm || r.stays<0) {
        f.flying=null
        c.log('A tangle of ropes and a brief hot wind. You come round at the market with the kite folded up in your lap.')
        shock(c,5)
        warm(c)
        return
      }
      c.log(miss?'A stay snaps. The postman on the next platform covers his eyes.':'The hoops here are made of mist. You can feel one cooling the back of your neck.')
      r.step++
      if(r.step===courses[r.course][1].length) finish(c)
    },{disabled:r.air<price?'Out of lift':''})
  }
  if(r.speed && r.air) fly('brake','Brake to a standstill','One lift. Hold position. Same hoop.',()=>{
    r.air--; r.speed=0
    c.log('You turn edge on to the wind. The blue goes still.')
  })
  fly('land','Let out the chute','Land safely at the market.',()=>{
    f.flying=null
    c.log('You put down in a basket of white onions.')
  })
}
export function air(c,add) {
  const f=c.f,s=stats(f)
  if(f.flying && c.at==='mrKite') return pilot(c,add)
  if(c.at==='mrKite') {
    const choose=menu(c,add,'Kite post')
    for(const [i,[name,,line]] of courses.entries()) if(i===0 || f.reds.includes(i-1)) {
      const stays=1+Number(f.pet===1)+Number(s.armor>=3)+Number(c.wears('mrCeil') || c.rank('craft')>=5)
      const lift=4+Number(f.pet===3)+Number(has(f,'bladder'))+Math.min(3,Math.floor(c.trait('sail')/2))
      choose('post'+i,name,line+' '+stays+' spare stays, '+lift+' lift. Crash costs up to 5 health.',()=>{
        f.flying={course:i,stays,air:lift,step:0,altitude:3,speed:0,hits:0}
        c.log('A man trades places with you on a sloping plank. He steps back. You step forward.')
      })
    }
    if(f.pilot) station(c,add,'tow','mrNest','Take the regular post.')
  }
  if(c.at==='mrNest') {
    station(c,add,'glide','mrKite','Sail off the edge.')
    station(c,add,'blow','mrEar','Follow a shout. Brass bill or Strike.',has(f,'beak') || phase(c)===2)
  }
  if(c.at==='mrEar' && f.letter==='sealed') {
    const send=menu(c,add,'The square letter')
    send('postbox','Give the letter to the verger','Keep Ida’s confidence.',()=>{
      f.letter='delivered'
      c.log('The thin woman opens the letter out until it covers the chapel floor. On it, in Ida’s uncertain hand, a garden with a little house in the middle and a swing under a pear tree. “Oh,” she says. “She remembers too.”')
      c.give('mrSilk',4)
      c.xp('heart',2)
    })
    send('peep','Hold the letter to the light','Break Ida’s confidence. You can still confess to the verger or take it back unread by her.',()=>{
      f.letter='read'
      c.log('There is a picture on one side of the paper. The other is covered in a child’s attempts at the alphabet. At the bottom someone has written in an adult hand, Please will you let me try again at being your mother.')
      c.xp('guile',2)
    })
  }
  // Reading the letter does not deliver it. A confessed breach can still
  // bring Ida and the verger together on a two-way flight through the chimney.
  if(c.at==='mrEar'&&f.letter==='read')add('confess','Admit you read the letter',{group:'The square letter',hint:'Give her the open letter. Offer a flight from Blue Chimney with four wings and two lung fleece.'},()=>{
    f.letter='invited'
    c.log('“I’d have held it up too.” The verger touches her own small handwriting, the loops still going round the wrong way. “I can’t get up to the nest. I tried twice. Would you show me how you do it?” She will meet you at Blue Chimney.')
  })
  if(c.at==='mrChimney'&&f.letter==='invited')add('tandem','Carry the verger to Ida',{group:'The square letter',cost:{mrWool:2},disabled:has(f,'wings')?'':'Study a falling leaf and grow four wings.',
    hint:'Make a sling with two lung fleece. Open permanent passage between Blue Chimney and the Tall Nest.'},()=>{
    f.letter='together';c.move('mrNest');c.mark('ida','Brought the verger back to Ida');c.xp('heart',3)
    c.log('At first she grips your neck so hard you see spots. Then a hand lifts away. She is waving.\n\n“Do you want to start over?” Ida asks. “From when I was little?” The verger shakes the hair out of her eyes. “I have to open the chapel in the morning. Can we start from now?”')
  })
  if(f.letter==='together'){
    if(c.at==='mrChimney')station(c,add,'sling','mrNest','Take the verger’s sling up to the nest.')
    if(c.at==='mrNest')station(c,add,'sling','mrChimney','Take the verger’s sling down to Blue Chimney.')
  }
  if(c.at==='mrNest' && ['delivered','read'].includes(f.letter)) add('news',f.letter==='read'?'Return the letter undelivered':'Bring word to Ida',{group:'The old bird',hint:f.letter==='read'?'Stay with Ida and keep her message from the verger permanently.':'Tell her what the verger said.'},()=>{
    c.log(f.letter==='read'?'Ida watches you carefully. “You knew,” she says, “and still you thought I might be lonely enough to come back and sit with me.”':'“She remembers too,” you say. Ida goes to the edge of the nest. A minute later the ledge in the chapel is bending under her weight.')
    f.letter=f.letter==='read'?'stay':'visit'
    c.mark('ida','Learned what the old bird missed')
    c.give('mrSap',3)
  })
}

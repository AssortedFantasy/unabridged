// Touring pieces judge the shape of a performance rather than total marks.
// A booking opts in to one public stop. All strokes stay on the private stage.
export const shows={
  porters:{
    key:'sedge',at:'high',where:'Windward Steps',name:'Up with the piano',length:9,line:'434422112',
    rule:'Lift a load, then throw it clear before the next lift. Deliver two loads this way and finish together. Lifting twice in a row still holds only one load.',
    intro:'For her first appearance as a flyer Sedge has engaged the entire porters’ union. There is a tin piano, a big one and a little boy who turns the pages. “Please,” his mother says, “don’t throw him.”',
    end:'The little piano lands on the lid of the big one. There is a tangling roar of strings. Sedge walks across the keys on her hands. For twenty years she has been carrying this thing round by its legs and at last she has got it to carry her.'
  },
  lanterns:{
    key:'jory',at:'red',where:'Kettle Country',name:'The four exposures',length:9,line:'675434565',
    rule:'Light all four lamps. Mirror across 4 at distances 1, 2 and 3. Catch exactly at 4 to light the middle. A pass blows out the outermost lit lamp.',
    intro:'Jory’s mother is on the stool beside the camera. The first picture ever taken here without a flame. She has promised not to include the people on the dark side of the sheet.',
    end:'It is an ordinary family photograph. You can pick out a stain on a little girl’s pinafore and the corner of a table the photographer has left in by mistake. The dark side of the sheet is quite empty. From behind it a hand comes out and takes a copy.'
  },
  duel:{
    key:'tal',at:'frost',where:'Pale Reach',name:'The silver scissors',length:9,line:'432465323',
    rule:'Cross both ways by passing. No contact before the last beat. Meet at the end. A catch or lift early spoils the bout.',
    intro:'The old championship as the mothers remember it. You take the part of the sawyer. Midge draws a line across the rink with the heel of her boot. “First time you meet, that’s the bell.”',
    end:'Tal stops so close to you that your eyelashes touch. There is a sharp crack. For a long time everybody keeps very still. Then Midge opens her fingers to show the halves of a walnut.'
  },
  sisters:{
    key:'jory',at:'listsSlip',where:'backwater boathouse',name:'A girl in each boat',length:10,line:'5434443566',
    rule:'Begin with a mirror. Use at least three distinct figures in the first four. Repeat figures 4, 3, 2, 1 on beats 7, 8, 9, 10. No glides anywhere.',
    intro:'On one side of the frozen channel the audience has arrived by road. On the other they have walked all the way up the bed of the river. May puts her face to the ice between the two halves of the house. “You will have to do this both ways.”',
    end:'When they take their bow the two sisters have changed banks. Anybody in the house could tell you which is which. The trick is what they do with their hands when they think nobody is looking.'
  }
}
export function setup(r){
  r.art={loads:0,held:false,lamps:[],sides:[],early:false}
}
export function effect(r,z){
  const move=z.fig,x=z.next.x,y=z.next.y,a=r.art
  if(r.kind==='porters'){
    if(move==='lift')return {...a,held:true}
    if(move==='throw'&&a.held)return {...a,held:false,loads:a.loads+1}
  }
  if(r.kind==='lanterns'){
    const lamps=[...a.lamps]
    if(move==='pass')lamps.pop()
    if(move==='mirror'||move==='catch'&&x===4){
      const d=Math.abs(x-4)
      if(!lamps.includes(d))lamps.push(d)
    }
    return {...a,lamps:lamps.sort((u,v)=>u-v)}
  }
  if(r.kind==='duel'){
    const side=x<y?'left':'right'
    if(x===y&&r.i+1<r.line.length)return {...a,early:true}
    if(move==='pass'&&!a.sides.includes(side))return {...a,sides:[...a.sides,side]}
  }
  return a
}
export function state(r,a=r.art){
  if(r.kind==='porters')return a.loads+'/2 delivered · '+(a.held?'carrying':'empty')
  if(r.kind==='lanterns')return 'Lit at distance '+(a.lamps.join(', ')||'none')+' · Need 0, 1, 2, 3'
  if(r.kind==='duel')return (a.early?'Early contact · restart. ':'')+'Passes to '+(a.sides.join(' and ')||'neither side')
  const seq=r.beats
  return 'Figures · '+(seq.join(', ')||'none')+'. '+(seq.includes('glide')||seq.some((m,j)=>j>=6&&m!==seq[9-j])||seq.length&&seq[0]!=='mirror'||seq.length>=4&&new Set(seq.slice(0,4)).size<3?'Pattern broken. Restart.':r.i===10?'Complete.':r.i>=6?'Next · '+seq[9-r.i]:'Start with a mirror.')
}
export function passed(r){
  const a=r.art,together=r.us.x===r.us.y
  if(r.kind==='porters')return a.loads>=2&&together
  if(r.kind==='lanterns')return a.lamps.length===4
  if(r.kind==='duel')return !a.early&&a.sides.length===2&&together
  return r.beats[0]==='mirror'&&new Set(r.beats.slice(0,4)).size>=3&&!r.beats.includes('glide')&&r.beats.slice(6).every((m,j)=>m===r.beats[3-j])
}
export function booked(c){
  const f=c.f
  return f.gig&&shows[f.gig].at===c.at&&!f.run
}
export function ready(c,id){
  return id==='sisters'?c.done('lists:sisters')&&!!c.items.listsFoil:c.f.path[shows[id].key]
}
export function booking(c,add){
  const f=c.f
  if(!f.won.school)return
  if(f.gig){
    add('cancelGig','Cancel '+shows[f.gig].name,{group:'Tour',hours:0,hint:'Release your booking. You can book again.'},()=>{f.gig='';c.log('The impresario scratches the name out in pencil.')})
    return
  }
  for(const [id,m] of Object.entries(shows)){
    if(!ready(c,id)||f.shows[id])continue
    add('book'+id,'Book '+m.name,{group:'Tour',hours:0,hint:'Meet at the '+m.where+'. '+m.rule},()=>{
      f.gig=id;c.log('The first ticket goes to the lady on the boot bin. Report to the '+m.where+'. The stage crew will wait for you.')
    })
  }
}
export function audition(c,add,begin){
  const f=c.f,id=f.gig,m=shows[id]
  add('stage','Skate '+m.name,{group:'Cutwater on tour',hint:m.rule},()=>{
    begin(id,m);c.move('doublesStage');c.log(m.intro)
  })
  add('drop','Release the stage',{group:'Cutwater on tour',hours:0,hint:'Cancel this booking. You may book again at the club.'},()=>{
    f.gig='';c.log('The local club puts a pot of mulled wine on the stove and gets down to ordinary skating.')
  })
}
export function curtain(c,r){
  const f=c.f,m=shows[r.kind],ok=passed(r)
  c.move(m.at);f.run=null
  if(!ok){c.log('The rehearsal stops. '+state(r)+'. You can take it from the top here.');return}
  f.shows[r.kind]=true;f.gig=''
  c.mark(r.kind,'Staged '+m.name);c.give('coin',8);c.xp('heart',2)
  c.log(m.end+' Eight coin from the house.')
  if(r.kind==='sisters'){
    c.give('doublesTicket')
    c.log('A ticket for the next show. You can see a little piece of the old river through the punched hole.')
  }else if(['duel','lanterns','porters'].every(id=>f.shows[id])){
    c.mark('tour','Played three houses with the Cutwater company')
    c.give('doublesBell');c.log('At the end of the tour they take a silver bell off the lady’s trousers for you. A great many seasons on the ice and the note is still clear. You can now ride with the company between its three houses and the club.')
  }
}
export function tourCars(c,add){
  const stops={doublesClub:'Cutwater',high:'Windward Steps',red:'Kettle Country',frost:'Pale Reach'}
  if(!stops[c.at]||!c.f.coach&&c.at!=='doublesClub')return
  if(c.at==='doublesClub')add('coach',c.f.coach?'Give up the tour seat':'Ride with the company',{group:'Tour',hours:0,hint:'Show or hide routes between tour stops.'},()=>{
    c.f.coach=!c.f.coach;c.log(c.f.coach?'The boy makes room for you on the box.':'You give the seat back to the drum.')
  })
  if(c.f.coach)for(const [at,name] of Object.entries(stops))if(at!==c.at&&!c.place(c.at).links.includes(at))add('car'+at,'Company sleigh to '+name,{group:'Tour'},()=>{
    c.move(at);c.log('Somewhere behind the scenery the little piano plays a chord on every corner.')
  })
}

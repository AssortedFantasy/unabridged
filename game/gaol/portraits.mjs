import {give,friend} from './rules.mjs'
// One missing hour from each life. A defence put on the public record can
// carry the hour home. A secret or a reunion makes a second identity easier.
export const portraits={
  dog:{
    old:'M',name:'Crumb',town:'free',place:'Free City of Lorn',trade:'solicitor',
    text:'A boy in a violet suit sits brushing dog hair off his knees. “I am the hour Mab spent outside the house while her six brothers changed the locks. They kept telling her the dog was asleep. He wasn’t.”',
    encounter:'At a house on the seventh stair all six brothers come to the door. A man in a powdered wig tells them they have been seen in the company of a small boy and the boy has brought a dog.',
    restore:'Mab remembers the words painted on the underside of the old knocker. One of them is the password to the counting room. She sends you a bundle of negotiable paper, chewed round the edges.',
    gift:'Three passes and a finding.',apply(c){give(c.f,'pass',3)},
    adopt:'Crumb signs three leases with three different names to see which one looks best on a door. He settles on Crumb. The dog becomes his second witness.',
    helps:'Rewrite the picture of a grille. Either end can lead through it.'
  },
  rope:{
    old:'T',name:'Ships',town:'quay',place:'Orr Ferry',trade:'pilot',
    text:'A very old man with one small bare foot and one large bare foot. “I am the hour Tern spent waiting for the mast boys to come back. She had a lot of time to put into me.” He floats his shoes in the tea.',
    encounter:'On the landing you find a cleat with a length of cord wound round it. At the end of each turn the boys have made a secret knot. Ships can read them all, even the ones in languages that no longer exist.',
    restore:'At the turn of the tide Tern finds she remembers twenty addresses. A boat slips up to the water gate and twenty parcels of dry socks come over the wall.',
    gift:'Four lines, two bladders and a finding.',apply(c){give(c.f,'line',4);give(c.f,'float',2)},
    adopt:'Ships takes a chamber pot out on the tide with a parcel of soap for ballast. By morning he has made a paying proposition of his first command.',
    helps:'Set a little boat afloat in the tea. Either end can lead through water.'
  },
  wheel:{
    old:'S',name:'Mint',town:'still',place:'Stillwater',trade:'midwife',
    text:'The tiny woman in the striped smock has a rush of black hair up to her eyebrows. “I’m the hour Sister Dorn kept a baby in her sleeve until his mother’s hearing was over. I know seventy-six songs to keep a person from crying.”',
    encounter:'A woman in green asks you to carry a pear to the other bank. The dead have heard of a child missing from the rolls. They have been checking their own lists for years.',
    restore:'The sleeve comes down. There is a small pink hand at the end of it, and in Dorn’s head at last the little boy’s name.',
    gift:'Two sleep oils, two winding sheets and a finding.',apply(c){give(c.f,'drug',2);give(c.f,'shroud',2)},
    adopt:'Mint puts up a screen in a dessert bowl. In the quiet before sunrise she delivers a perfectly formed little boy, twice her size. The seventy-seventh song is for his mother.',
    helps:'Sing down the dog. You can bear one more bark.'
  },
  sky:{
    old:'B',name:'Stroke',town:'mine',place:'Copper Delve',trade:'engineer',
    text:'A thin man with callused hands is counting his teeth with a sliver of copper wire. “Bennet paid for every hour the wheel stood still. I’m the first one. The boy kept his arm. I saw him lift it.”',
    encounter:'At the head of the lift the boy, now a middle-aged man, demonstrates the original speed of the wheel. He has lost a finger turning his wedding ring on a short bit of string.',
    restore:'The wheel stops. Bennet hears what he could not hear then for the hammering of his heart. His own son, on the far side, cheering.',
    gift:'A wire saw, two grapples and a finding.',apply(c){give(c.f,'saw');give(c.f,'hook',2)},
    adopt:'Stroke builds a tiny wheel that does nothing but turn another wheel in the opposite direction. Once an hour two hands come out and shake.',
    helps:'Regulate the tea. Gain four extra moves on every picture.'
  }
}
export const keys=Object.keys(portraits)
export const worker=(u,k)=>['both','stay'].includes(u.decisions[k])
export const closed=u=>keys.filter(k=>u.decisions[k]).length
export const live=u=>keys.filter(k=>worker(u,k))
export const lead=u=>keys.filter(k=>u.cleared[k]&&!u.decisions[k]).map(k=>portraits[k].name+' · '+(u.seen[k]?'Broken Cups':portraits[k].place)).join(' / ')
export function outsidePortrait(c,add){
  const u=c.f.cups
  if(!u)return
  for(const k of keys){
    const p=portraits[k]
    if(c.at!==p.town||!u.cleared[k]||u.seen[k]||u.decisions[k])continue
    add('find'+k,'Carry '+p.name+' to the old address',{group:'The little hours',hours:friend(c.f,p.old)?1:3,hint:'Bring this hour back to Broken Cups for judgement.'},()=>{
      u.seen[k]=true;c.xp('heart',1);c.log(p.encounter+'\n\n'+(c.f.after[p.old]==='finished'?'An old friend is there to introduce you. You can give the hour both futures.':'In the pocket of your coat '+p.name+' makes a little space, just big enough for a home.'))
    })
  }
}
export function decide(c,add,k){
  const f=c.f,u=f.cups,p=portraits[k]
  const group=p.name+' · '+p.trade
  const both=f.after[p.old]==='finished'||!!f.pledge[p.old]||c.done('hostages:school')
  function write(which){
    u.decisions[k]=which
    if(which!=='stay'){
      p.apply(c)
      if(!f.proofs.includes('the missing hour of '+p.name))f.proofs.push('the missing hour of '+p.name)
      c.log(p.restore)
    }
    if(which!=='return')c.log(p.adopt)
    c.xp('heart',2)
    u.portrait=''
  }
  if(u.seen[k])add('backHour','Return '+p.name+' to the life',{group,hint:p.gift+' Lose the separate person.'},()=>write('return'))
  add('keepHour','Give '+p.name+' a lease on the table',{group,hint:p.helps+' The old memory remains missing.'},()=>write('stay'))
  if(u.seen[k])add('bothHour','Make a cast of the hour',{group,hint:'Keep the tenant and return the memory. '+(both?'A witness makes the cast free.':'Spend two stolen hours.'),disabled:!both&&u.time<2?'Need two stolen hours, their friend’s inside project or reunion, or the school at the Two Pins.':''},()=>{
    if(!both)u.time-=2
    write('both')
  })
  add('laterHour','Leave the decision for later',{hours:0,group},()=>{u.portrait='';c.log('The lamps in the tea leaves burn all night.')})
}


import {clubs,styles,full,athletes,clubRoster} from './people.mjs'
import {stars} from './field.mjs'
import {link,back,page,pages} from './club.mjs'
import {startGame} from './league.mjs'
import {looseWhistle,clinic,shadow,gamble} from './pit.mjs'
const teams=Object.keys(clubs)
const score=r=>r.w+' won, '+r.d+' drawn, '+r.l+' lost · '+r.for+'–'+r.against
export function fans(c,add){
  const f=c.f
  for(const [k,r] of Object.entries(f.rivals)){
    const club=clubs[k]
    if(c.at!==club.at||r.bond)continue
    add('fans'+k,club.ritual.slice(0,-1),{group:'Chimneyball',hint:club.name+'. Befriend the home stand to cancel ordinary away pressure.'},()=>{
      r.bond=true;c.xp('heart');f.marks++
      c.log(club.ground+' '+club.song+' The next season ticket has your name pencilled across the bottom. They’ll make room wherever you turn up.')
      if(Object.values(f.rivals).filter(x=>x.bond).length===5)c.mark('terrace','A seat in five rival grounds')
    })
  }
  if(looseWhistle(f)&&!f.verdict){
    if(c.at==='brass'&&!f.mould)add('mould','Inspect the wrong whistle mould',{group:'Chimneyball'},()=>{
      f.mould=true;c.log('The foundry whistle has a second mouth. Blow gently and it ends a possession. Blow hard and it erases the sound of the first whistle. The maker stamps the mould with a small crooked W.')
    })
    if(c.at==='court'&&!f.stamp)add('seal','Read the officials’ payroll',{group:'Chimneyball'},()=>{
      f.stamp=true;c.log('Each referee is paid twice. A blue line between the columns gives the initials of the person who bought the extra breath. W. Potts. Maud’s father.')
    })
  }
  if(shadow(f)&&!f.mirror&&!f.released&&c.at==='glass'&&!f.glass)add('glass','Interview the second player',{group:'Chimneyball'},()=>{
    f.glass=true
    c.log('The girl in the pitch is wearing your opponent’s colours. She puts a hand to her face. So do all four runners. “I’ve spent my career doing as I’m told,” she says, “and the only name on my letters is To Whom It May Concern. Tell them I want my own dressing hook.”')
  })
}
export function terraceScene(c){
  const f=c.f,k=f.rival,club=clubs[k],r=f.rivals[k]
  switch(f.screen){
    case 'crowds':return 'The scarf shelf · '+f.scarves+'/11. After each meeting the rivalry grows by one, plus one for a close game and one if you foul. At 3, challenge for the scarf. Visit rival grounds to meet the supporters.'
    case 'fan':return club.name+' · '+c.place(club.at).name+'\n'+club.ground+'\n\n'+styles[club.style]+' '+(r?score(r)+' · rivalry '+r.feud+'/9\n'+(r.bond?'You have a standing invite.':club.ritual)+' '+(r.crown?'Scarf won.':'')+(Math.abs(r.run)>1?' '+Math.abs(r.run)+' straight '+(r.run>0?'wins.':'losses.'):''):'First meeting ahead.')+'\n\n'+clubRoster(f,k).map(id=>full(id)+' '+athletes[id].base.join('/')).join(' · ')
    case 'committee':return (f.verdict==='rig'?'Maud still makes you knock. She has moved her father’s photograph to face the wall.':f.verdict==='alarm'?'An empty wooden hook for every official who left town after the match. Maud saved the one at the end for her father.':'The room behind the showers smells of tobacco and wet boots. Maud stands on the drain to stop anyone listening through it.')+
      (!f.games?' “Get a game under you. Then we’ll talk.”':'')+(f.pledge==='both'?' A framed ticket from Kit’s benefit hangs by the door.':'')
    case 'case':return 'The double whistle\n\nThe club laundress stamps on the spare whistle. Two different notes, both loud enough to stop play. Every Friday a man from the foundry collects the ones that no longer work. Maud used to tell him which players had good lungs. This time she followed him.\n\n'+
      (f.mould?'The foundry makes whistles that cancel the first call.':'Look at the mould in the Ninth Borough, or send for a casting.')+' '+(f.stamp?'Two columns of payments. Both signed W. Potts.':'Find the officials’ payroll in the Last Court, or order a copy.')+
      (f.stamp&&f.mould?'\n\nMaud takes out a third, little whistle. “My father forgot he had a daughter. I was an apprentice when he placed the first order. Go on. Ask him who he did it for.”':'')
    case 'carefund':return 'Kit’s knee went out on the stairs. You can hear the joint slip every time she stands. The band pawned the brass to pay for a surgeon to come out from the city. He wants the bandstand for a clinic. The drummer wants to know who’s buying his instruments back.'+
      (c.job==='hand'?' You take Kit’s weight. The surgeon sees the way you brace the knee. He offers his old ground for a benefit, free of charge.':c.past==='court'?' The drummer knows you from the wedding circuit. He’ll cover the pitch hire.':'')
    case 'mirror':return 'A reflection has left the Glass Does and filed for wages. The league says a reflection belongs to whoever is nearest the glass. You have an offer for the registration. The other side has a petition, signed by children who have been training after dark to keep their shadows out of the wrong hands.\n\n'+
      (f.glass?'She wants a hook with a name on it. Maud has written ECHO on the rail. A note follows from the players’ union. They could use a roving witness.':'Find the second player in the Glass Marches.')
  }
}
export function terraceActions(c,add){
  const f=c.f
  const open=(...xs)=>link(c,add,...xs)
  const k=f.rival,r=f.rivals[k]
  gamble(c,add,startGame)
  switch(f.screen){
    case 'crowds':
      for(const id of pages(teams,f)){
        const x=f.rivals[id]
        open('fans'+id,clubs[id].name,'fan',x?score(x)+' · rivalry '+x.feud+(x.crown?' · scarf won':''):'Meet them in a friendly.','Rival clubs',()=>{f.rival=id})
      }
      page(add,c,teams)
      break
    case 'fan':
      add('friendly','Arrange a friendly',{hours:2,hint:'At the Wheel in fair weather. Earn marks and drills.'},()=>startGame(c,{id:k,type:'friendly',sky:'clear',law:'plain'}))
      add('derby','Challenge for the scarf',{hours:2,hint:'Away knockout. Extra chant for you, extra 5% pressure for them. One scarf per rival.',disabled:r?.feud>=3||f.revenge===k?'':'Need rivalry 3 or a league return invitation.'},()=>startGame(c,{id:k,type:'duel',sky:'dust',law:'plain',away:true,playoff:true}))
      open('crowds','Other stands')
      break
    case 'committee':
      if(!f.verdict&&looseWhistle(f))open('case','Split the whistle','case','Who pays for a second call? Opens the Foundry Shield.','Back room')
      if(!f.pledge&&clinic(f))open('carefund','Visit Kit in the sick bay','carefund','Pay for the clinic, the band or a benefit match.','Back room')
      if(!f.mirror&&!f.released&&shadow(f))open('mirror','Look behind the glass','mirror','A second player wants the shirt on her back.','Back room')
      break
    case 'case':{
      if(!f.mould)add('cast','Send for a casting',{cost:{ore:1},hint:'Alternatively visit the Ninth Borough.'},()=>{f.mould=true;c.log('One blow stops the match. The next takes the first blow out of the air. A crooked W is stamped into the handle.')})
      if(!f.stamp)add('copy','Order a payroll copy',{cost:{ink:1},hint:'Alternatively visit the Last Court.'},()=>{f.stamp=true;c.log('W. Potts has paid each official twice. Maud says her father was never generous without a reason.')})
      if(f.stamp&&f.mould){
        add('alarm','Blow it from the centre spot',{hint:'Permanent · one extra read per league match.'},()=>{
          f.verdict='alarm';c.mark('witness','Made the double whistle public');c.xp('heart',3)
          c.log('You blow once and Old Potts tears out of the box. You blow twice and the sound dies in every throat. The officials run. “For you,” he shouts, throwing the book at Maud. She passes out the pages. By nightfall every captain in the league has the right to see the officials’ notes.')
          f.screen='committee'
        })
        add('rig','Take the hush payment',{hint:'Permanent · 15 coin and stronger defence for three full fixtures. Two league points deducted this season or next.'},()=>{
          f.verdict='rig';f.rig=3;c.give('coin',15);c.mark('bought','Took money from the whistle maker')
          if(f.season&&!f.season.place)f.season.clubs.us.penalty+=2
          else f.dock=2
          c.log('A velvet purse arrives. The message inside is addressed to Maud. She lets you keep the money and posts the note to the league. “I’m as much his daughter as I was before you took it.”')
          f.screen='committee'
        })
      }
      break
    }
    case 'carefund':
      add('ward','Give the bandstand to the surgeon',{hint:'Permanent · clear soreness and prevent it in future games.'},()=>{
        f.pledge='clinic';f.sore={};f.screen='committee';c.log('The band leave the old conductor’s stand behind. It makes an admirable lectern for explaining how knees work. At the next game the players put the beat out through their heels.')
      })
      add('concert','Redeem the instruments',{hint:'Permanent · one more chant per game.'},()=>{
        f.pledge='band';f.screen='committee';c.log('They play all the way back from the pawnshop. When the new trombone kicks in, every sore knee in the home end briefly clicks into line.')
      })
      break
    case 'mirror':
      if(f.glass){
        const best=stars(f.last.teams[1])[0]
        add('echo','Give Echo a squad number',{hint:'Permanent · recruit a reserve with the grades and trait of '+full(best.id)+', the latest visiting star.'},()=>{
          f.mirror={stats:best.stats.slice(),trait:best.trait};f.roster.push('echo');c.mark('echo','Registered the reflection as a free player')
          c.log('When the girl comes to hang her coat on the hook, she finds she can still see through it. She hangs up the second one too. “There. That’s much better.”')
          f.screen='committee'
        })
        add('union','Back the union petition',{hint:'Permanent · free Echo to travel. All current league rivals become friends of your club. Receive 6 drills.'},()=>{
          f.released=true;f.drills+=6;c.mark('recognition','Won the right to a separate shadow')
          for(const x of Object.values(f.rivals))x.bond=true
          c.log('The girl names herself Echo and goes to work. In every stand you’ve faced, delegates speak up for the rights of the visiting side. So do their own reflections, after a polite interval.')
          f.screen='committee'
        })
      }
      break
    default:return false
  }
  back(c,add)
  return true
}

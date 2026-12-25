// core:kit and core:lio are exclusive. A folded move travels on the next
// ordinary collection. A bag already in transit must be delivered first.
const news=[
  '“We found the river. It’s very little here. I can span it with a hand.”',
  '“Ask the red-haired woman at the mill if her name is still Agnes. If so, her uncle’s well and expects to be married.”',
  '“We passed your house. No door yet. Beck, there’s a place for a window over the sink if you’re still of a mind to put one in.”',
  '“Our ferry took seventeen people today. The woman who built it says she’ll have room for the rest once the river grows up.”',
  '“Found three dogs with no owners. All called Soldier. Did we ever get ours back?”',
]
const rules='Cross out one, two or three shields. Whoever crosses out the last must surrender the well.'

export function postScene(c){
  const p=c.f.letters
  if(!p)return 'Every child on the green has a letter from the past tucked into a stocking. Beck has three.'
  if(p.winner==='kit')return 'Kit stands guard over the well in both woods. From the back of her helmet hangs a little paper flag with two names on it.'
  if(p.winner==='lio')return 'The well is under new management. Kit reads the orders of an absent knight, then sets out a low bucket for the dogs.'
  if(p.sent)return 'Kit’s move is sealed. '+(c.f.mail?'Deliver Lio’s answer to Beck.':'Take it to Hartwood on your next collection.')
  if(c.f.mail)return 'Kit’s game can wait until you’ve handed the letters to Beck.'
  return (p.left===1?'One shield left on the bread wrapper.':'There are '+p.left+' shields on the bread wrapper.')+' '+rules
}
export function postNote(c){
  const p=c.f.letters
  if(p&&!p.winner&&!p.sent)return 'Help Kit play for the well on Brackenford Green. '+p.left+' shield'+(p.left===1?'':'s')+' left.'
  return (p?.sent?'Carry Kit’s move to Hartwood. ':'')+'Collect letters in Hartwood for 1 ink '+(c.f.last===c.day?'tomorrow.':'today.')
}
export function moves(c,add){
  const p=c.f.letters
  if(!p||p.winner||p.sent||c.f.mail)return
  for(let n=1;n<=Math.min(p.left,3);n++)add('shield:'+n,'Cross out '+n+' shield'+(n===1?'':'s'),{
    group:'Knights by post', hours:0, hint:(p.left===n?'Kit concedes.':(p.left-n)+' left for Lio.')+' Seal this move for the next mail run.',
  },()=>{
    p.sent=n
    c.log(p.left===7?'Kit draws the strokes in charcoal, folds the paper small and puts it in your pocket. “He’ll know it’s from me. My mam does crosses the other way.”':
      p.left===n?'She signs the surrender with a careful K. “He’ll still write, won’t he?”':
      'This time she tucks in a drawing of the well. She’s given it a moat.')
  })
}
export function collect(c){
  const p=c.f.letters
  if(!p)return c.log('“The lad with the broken leg can walk again. Says he’ll fight Kit for the well.” A sheet of paper follows, thick with drawings of shields.')
  if(p.sent){
    c.log(p.left===7?'Rue takes the folded paper. A boy asks her to turn round while he writes. His reply comes back tied with a hair from a horse’s tail.':
      'Rue is out on the ferry. A small ink-stained hand comes through the slit, waiting for the letter. You turn your back until the answer is ready.')
    return
  }
  c.log(news[p.news])
  p.news=(p.news+1)%news.length
}
export function openLetter(c){
  const p=c.f.letters
  if(!p){
    c.f.letters={left:7,sent:0,winner:'',news:0}
    return c.log('The boy’s name is Lio. He challenges Kit to a siege by post. Seven shields between them. '+rules+'\n\n“He thinks I can’t write.” Kit borrows a burnt stick from the bakehouse. “What shall we send him?”')
  }
  if(!p.sent)return
  p.left-=p.sent
  p.sent=0
  // Lio aims to leave one shield modulo four. On a losing turn he
  // crosses out the two biggest ones, or the last one if forced.
  const reply=p.left===0?0:p.left===1?1:(p.left-1)%4||2
  p.left-=reply
  if(p.left>0)return c.log('Lio has crossed out '+reply+' more. '+p.left+' left. '+(p.left===1?'Kit counts them again. Then once more with her eyes shut.':'“He’s trying to leave me just one,” Kit says. “Or five. Look what happens if it’s five.”'))
  p.winner=reply?'kit':'lio'
  if(reply){
    c.mark('kit','Kept the well for Kit')
    c.log('Lio has crossed out the last shield. Under it, in a careful hand, he offers his sword. Kit makes him deputy and sends him the first half of her flag. He sends her a plan for a bridge.\n\nKit’s crew now splices an extra rope whenever you cut young bark in Hartwood.')
  }else{
    c.mark('lio','Made Lio knight of the well')
    c.log('“Fair,” says Kit, who has no intention of crying in front of a postman. The first order of the new knight is to make a step so the smallest children can reach the handle. His second is to put her in charge of the money.\n\nLio sends plans for a better gall press. Each ink harvest in Hartwood now yields one extra.')
  }
}

import {signed} from './rig.mjs'
export function mott(c,add){
  if(c.past!=='mill'||c.at!=='inn')return
  const f=c.f,group='Mott'
  if(!f.met){
    add('mott','Recognise your old vice',{group,hours:0,hint:'Settle the wage you refused. Work with your master again.'},()=>{
      f.met=true
      c.log('It’s screwed to the end of the long table. Same two bolts. One of them twisted off just above the nut. You put your hand under the wood and run a finger along the break.\n\n“Still scares me, that bit,” says a man at the other end. “Get your finger out of there.”\n\nMott used to be the biggest person you knew. He has lost weight. His left hand lies flat and narrow beside his cup. He reaches over with his right and lays it in his lap.')
    })
    return
  }
  if(!f.terms){
    add('piece','Take the back pay',{group,hint:'Six coin now. Eight per proof for Mott.'},()=>{
      f.terms='piece';c.give('coin',6)
      c.log('You count the coins on the table. “Short by two.” He puts them down. You give him two back for the room where you slept. Neither of you smiles. You were both there the evening you would sooner have starved.\n\n“You kept coming into the shop,” Mott says. “You thought if you took my wages that made you my hands for hire. And you wanted to be my hands for love.” He takes a roll of tools out of his bag. “I needed somebody who’d tell me if a thing was wrong.”')
    })
    add('tools','Ask for a share of the tools',{group,hint:'Two of every small part now. Three coin per proof for Mott.'},()=>{
      f.terms='tools'
      for(const k of ['pin','wire','pane','cord'])c.give('miller'+k,2)
      c.log('“You owe me an edge on every tool I sharpened for you,” you say. He looks at the bundle on the table and unrolls it. A few things have been replaced. There’s a new mark on the best pair of pliers. Yours.\n\n“Glad you’ve thought of a price,” he says. “You were going to work for me for nothing for the rest of your life. I was afraid one day I’d let you.”')
    })
    return
  }
  if(signed(f,'load')&&!f.returned){
    add('own','Tell him what you did on the ferry',{group,hours:2,hint:'Repeat the blind test on yourself.'},()=>{
      f.returned='own';c.xp('heart',2)
      c.log('You tell him you lied about the rope. He sits through your apology eating a piece of bread, right to the hard bit at the end. “You did what a proper workman would do,” he says at last. “What I can’t get past is the pleasure it gave you.”\n\nHe ties the cloth round your eyes. You miss the first pull, and the second. On the third you come to know the exact inch of your shoulder where a rope can be made to feel like a finger.\n\nWhen you take the cloth off it is quite dark in the room. He’s left you his next pattern.')
    })
    add('double','Show him the frame on your own body',{group,hours:2,disabled:!c.wears('millerFrame')||!f.live?'Wear the working frame with an effect engaged':'',hint:'Let Mott set the terms of the next trial.'},()=>{
      f.returned='double';c.xp('craft',2)
      c.log('“Look what you’ve done,” says Mott. He circles you once, very slowly. “All these parts. And you think I want the same ones as you.”\n\nHe puts his hand in yours and takes hold of a control with the other one. This time it’s you who has to report what you feel. “You can stop whenever you say,” he says. He repeats this at the beginning of every trial, until you find out how hard it is to say stop to somebody who is counting on you.\n\n“Now make the last piece. I’ll tell you when I’ve had enough.”')
    })
    return
  }
  if(signed(f,'answer')&&!f.end){
    add('shop','Share the bench again',{group,hours:3,hint:'Open a private practice here. Earn from perfect traces.'},()=>{
      f.end='shop';c.mark('partners','Set a price on a pair of hands')
      c.log('It costs more than you remember to run a workshop. He shows you the column headed losses and points out the first week you were there and the week you left. They’re the two highest figures on the page.\n\nYou cut matching notches in a pair of leather aprons. The left hooks of yours go on the right of his. When the next customer comes through the door he sees two old men’s habits of work in two very different bodies.')
    })
    add('apart','Take your calipers and go',{group,hours:2,hint:'Set up alone. Receive a travelling drum for your frame.'},()=>{
      f.end='road';c.mark('apart','Left the second vice behind')
      if(!c.has('millerProof'))c.give('millerProof')
      c.log('“That bit of screw under the bench,” you say. “You going to file it off?” He says no.\n\nOn the road you find he’s put a little drum in with your tools, a fine piece of work. One row of holes is his grip closing on a pin. Another row is the action of a hand slipping a present into the pack of a person who has made it very difficult to give him anything.')
    })
    return
  }
  if(f.end==='shop'&&f.exact>f.collected)add('account','Collect for your exact traces',{group,hint:'Five coin per proof finished with no help and no spare movements.'},()=>{
    const n=5*(f.exact-f.collected)
    f.collected=f.exact;c.give('coin',n)
    c.log('He has written the sums out in your old school hand, to annoy you. The arithmetic is correct. '+n+' coin.')
  })
}

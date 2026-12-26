import {storm,kilns} from './bias.mjs'
import {chapter,friend,owned} from './company.mjs'

const leads=[
 'Listen to Hester on the road.',
 'Take the pot to the Cloth Market in Brackenford.',
 'Meet Cely in the Ninth Borough, beyond the Twelve Towers of Lorn.',
 'Decide how to introduce Hester at the foundry.',
 'At the foundry, let Cely show you her work.',
 null,null, // The evidence stages depend on which proofs you brought.
 'Hear Cely out privately in the upper town of Twelve Towers.',
 'Rejoin Hester in the Ninth Borough and choose who controls the kilns.',
 'Find a place to set the first window. Try the green, the Ninth Borough or the Glass Marches.',
 'A daughter’s house is open in the Ninth Borough.'
]
const evidence=p=>[p.rate,p.mould,p.mail].filter(Boolean).length
export function leadHester(p){
  if(p.story!==5&&p.story!==6)return leads[p.story]
  const missing=[!p.rate&&'the price in Lorn',!p.mould&&'the mould at Copper Delve',!p.mail&&'the letters at Orr Ferry'].filter(Boolean)
  return evidence(p)>=2?'Take Hester to the owner in the Ninth Borough. '+(missing.length?'For a stronger case, get '+missing[0]+'.':'You have all three proofs.'):
    (evidence(p)?'Cely needs one more piece of evidence.':'Cely needs two pieces of evidence.')+' Look for '+missing.join(' or ')+'.'
}
export function hester(c,add){
  const f=c.f,p=friend(f),here=c.at,act=chapter(c,add,'A window on the stairs')
  const has=k=>c.done(k),all=!!p.rate&&!!p.mould&&!!p.mail
  const prove=()=>{if(evidence(p)>=2)p.story=6}
  if(!p.story){
    act('bowl','Admire the blue bowl in Hester’s bundle','The inside goes down through blue to a little brown ring of bare earth at the bottom. “Thumb,” she says. “You see? She used to hold the pot like that to dip it, the soft part just over the lip. I can tell you what age she was from the size of the mark.”\n\nThree months ago this bowl came home to Hester with a little paper inside. Seven crowns for the personal effects of Cely Treen, killed in the course of her employment. Since then her mother’s bought two dozen like it.\n\n“They keep getting bigger,” she says. “I can hardly get my own hand round the last one. Let’s ask in the market.”',1)
  }else if(p.story===1&&here==='market'){
    act('haggle','Trace the bowls back to the carrier','You catch the little cart at the very end of its round. Hester has to climb on the seat beside the driver and put a big arm round him to get his attention. By way of answer he strikes a match and holds it inside the bowl. The light comes straight through the bottom. “Glass. You want the white works. Up in the Ninth Borough.”',2)
    act('trade','Find the maker’s air bubble','“See how it runs right round before it gets to the rim?” You show Hester where Cely lifted her thumb to let the trapped air out. Farther up the same track a thin streak of black, the grit from the Ninth Borough.\n\nHester sits down on the edge of a stack of horse blankets. “She’s gone and bettered me.”',2,{stat:'craft',n:2,give:{coin:3},hint:'Sell the sample for 3 coin and learn to recognise Cely’s mould at Copper Delve.'})
    if(has('silk:union')||has('silk:board'))act('mill','Ask a mill delegate for the rate','Your old allies point to an entry in the common book. It lists hearth glass and vessels for sale as stoneware. Beside each the price charged in the lower town and the fraction paid up the hill for its making. The bearer of both signatures is a very tall clerk they know as Cely Treen.',2,{hint:'Get the price here, without visiting Lorn.',run:()=>p.rate=1})
  }else if(p.story===2&&here==='brass'){
    act('door','Knock at the door marked Death Benefits','“Cash or paper?” asks a woman through the hatch. It takes her mother a long time to get the next word out.\n\n“Cely.”\n\n“Cash only since the third.” A stack of money comes through to you on a little scoop. The woman bends to see who isn’t taking it. She’s the image of Hester, but taller by a head and with the businesslike air of someone who shaves her chin in a hurry each morning.\n\n“Oh,” she says. “You weren’t to come till the autumn.”',3)
  }else if(p.story===3&&here==='brass'){
    act('shout','Help Hester make a scene','“One mother,” Hester tells the gathering crowd. “One daughter. Two shillings to the man who can explain how she comes to be dead and sitting in there in quite a good dress.”\n\nA few unkind suggestions. The man who gets the two shillings is the foreman. “If we don’t put down one a month the benefit expires. You want to see what the rest get when the roof comes down?”\n\nCely lets the blind down between them. She’s biting the side of her thumb.',4,{cost:{coin:2},hint:'Win the foreman’s testimony. Cely will want an apology.'})
    act('visitor','Ask for a room with a door on it','A storeroom, brooms on nails, a pile of empty sacks. Hester gets the coat off her daughter, puts it back on her and asks what she had for breakfast. They quarrel for a little while about what time of day it is before the ice breaks and the two of them sit down hard on the sacks.\n\n“We claim a death each month,” says Cely. “If we don’t, the fund goes back to the proprietor. This is the first year we’ve had to make them up.”',4,{hours:2,hint:'Cely will take you into her confidence.'})
    if(c.done('mirror:union')||c.done('bar:admitted'))act('audit','Introduce an auditor from the court','In the presence of an officer of the court the papers become surprisingly easy to find. One death a month to keep the fund from reverting to the owner. An invention for every month this year except the first. Cely struggles to her feet when she sees the name on the first receipt. “You might at least have let me tell my mother myself.”',4,{hint:'Skip the collection at Orr Ferry. Make Cely wary.',run:()=>p.mail=1})
  }else if(p.story===4&&here==='brass'){
    act('kiln','See the kiln Cely runs after hours','To make a window for a stairwell you count the landings. Into the top pane you put so much of the grit from the ground that a direct beam of the sun will get through to the bottom step without dazzling anyone near the top. The lower ones you make progressively clearer.\n\n“I worked it out the winter the tallow went up,” says Cely. “We lost a good man on those stairs.”\n\nThe proprietor has put his name to the process and is collecting five years’ wages for the use of the machine. “If I can get my hands on the rate, my old mould or a few of those letters,” she says, “he might have the face to try and talk his way out of one. I give him about as much chance of talking his way out of two as that poor bastard on the stairs.”',5,{xp:'craft',run:prove})
  }else if(p.story===5||p.story===6){
    if(here==='free'&&!p.rate){
      act('price','Order a hundred windows on credit','You ask consequential questions about air and thickness until they sit up and start charging you the wholesale rate. At the bottom of the page the clerk writes the landed cost of the lot. It comes to less than the rental on Cely’s machine for a month.',null,{stat:'guile',n:3,run:()=>{p.rate=1;prove()}})
      act('retail','Buy a cracked pane with its invoice','Hester gets it cheap on account of a flaw that runs between the two layers and makes it look as if whatever’s on the other side has just had a very bright idea. “It’s good enough for the people we’re going to see.”',null,{cost:{coin:3},run:()=>{p.rate=1;prove()}})
    }
    if(here==='mine'&&!p.mould){
      if(p.trade)act('thumb','Find the air channel by touch','Eyes shut, you run your thumb round the inside of the mould. Right at the lip a little cut lets the air out. You recognise the turn of Cely’s thumb. “She did that with the point of my scissors,” says the lamp maker. “Here, you can have the bill for getting them sharpened.” Hester checks the date twice.',null,{hint:'The flaw in the bowl identifies the mould. Keep your cloth and metal.',run:()=>{p.mould=1;prove()}})
      const iron=owned(c,'metal','iron')
      act('cast','Take a rubbing of the discarded mould','Once Cely had the shape right she sold the second-best mould to the lamp maker at the adit. There’s a date on it, two years before the proprietor’s application. The rubbing takes a whole roll. You have to keep moving it from one shoulder to the other to get it out.',null,{cost:{cloth:1},run:()=>{p.mould=1;prove()}})
      act('scrap','Trade scrap for the old mould','Hester knows what to offer the lamp maker. He makes a note of what he gave you. There’s a woman’s name inside the other woman’s name, so small you have to turn it in the light to read it. Hester ran out of words on the day she taught her girl how to sign a piece and just used her own.',null,{cost:{[iron]:1},hint:'Hand over '+c.item(iron).name+'.',run:()=>{p.mould=1;prove()}})
      if(c.rank('lore')>=3||c.done('deep:atlas'))act('dates','Read the lamp makers’ register','The same pattern turns up over and over on the flooded line. The earliest is credited to a Miss Treen and appears to have been paid for in teaching. “I’d like to see that,” says Hester. “I used to set her sums to do on the bottom of the pots.”',null,{run:()=>{p.mould=1;prove()}})
    }
    if(here==='quay'&&!p.mail){
      act('bundle','Wait for the Sunday bag','It comes off a boat in the early morning. Nine letters addressed in Cely’s hand, each containing an apology and an assurance that the sender is still alive. Of these only seven will turn out to be true. A further sheet lists the rents of those who paid to use the machine.',null,{hours:c.done('core:post')?1:5,run:()=>{p.mail=1;prove()}})
      act('widow','Ask a bereaved mother for her letter','The woman at the back of the house has folded and refolded the paper so often that it falls apart in Hester’s hands. She sits between you on the sunny step and dictates the whole thing from memory. Her son was the man who fell on the stairs.',null,{stat:'heart',n:3,run:()=>{p.mail=1;prove()}})
    }
    if(here==='brass'&&evidence(p)>=2){
      act('divide','Take Hester round to the owner',()=>storm(c,p),7,{hint:all?'You have all three.':'Go in with what you’ve got or look for the last piece first.'})
    }
  }else if(p.story===7&&here==='spire'){
    act('apology','Meet Cely on the stair at the top','Two milk bottles and the ends of a loaf. You sit down and get on with it. '+(p.visitor?'“She let me explain. I thought I’d spend the rest of my life trying to get her to listen.”':'You begin with an apology for the scene downstairs. She butters both ends of the same piece and hands it to you. “I daresay I should have done the same.”')+'\n\n“I want my mother in the business,” she says. “She thinks I don’t. The thing is I want to be able to go to work without anybody being in danger of losing a daughter. I want to own the nights. If I own the nights I can turn that bloody furnace off.”',8,{trust:2})
    act('bring','Tell Hester and bring her along','“I did ask you one small thing.” Cely moves her feet off the top step so her mother can sit down. The milk is divided three ways. “All right then. I want to stop the night shift. I’d hoped to find a way you could be part of that. I see I’ve got to give you an answer now.”\n\nHester gets up. “We’ll call it a fair exchange. You don’t shut me out and I don’t ask to be let in.”',8,{hint:'Hester declines the job.'})
  }else if(p.story===8&&here==='brass'){
    act('dividend','Take the money and shut for winter',()=>kilns(c,p,'dividend'),9,{mark:'Won the night shift a winter off',give:{coin:12},hint:'12 coin. The owner keeps the machine.'})
    act('lease','Leave the kiln to the night crew',()=>kilns(c,p,'lease'),9,{mark:'Gave the workers their own kiln',hint:'Keep control of the furnace. Costs more without the last piece.',cost:all?{}:{coin:6}})
    if(p.apology)act('mother','Make the women partners',()=>kilns(c,p,'mother'),9,{mark:'Opened Treen & Mother',hint:'Family management. Earn a share whenever you visit.',test:all||p.shout||c.rank('heart')>=5,require:'Bring three exhibits, get the foreman’s testimony or reach Heart 5.'})
  }else if(p.story===9&&['green','brass','glass'].includes(here)){
    act('pane','Put in Cely’s first window',({green:'On the first floor over the bakery. Beck comes out into the stairwell to read a note his daughter’s left him. Then he walks to the top without once reaching for the rail.',brass:'Right over the landing at the head of the works. Cely takes a very long piece of chalk and writes the name of the man who fell on every step from there to the yard.',glass:'In a house where the windows have always looked inwards. The woman who lives there spends her first afternoon outside, cleaning the side she’d never seen.'})[here]+'\n\nHester tries on the new potter’s apron they’ve sent her. There’s a large pocket in the bib. Inside, thumb to thumb with her own, her daughter’s mark.',10,{give:{boApron:1},xp:'craft',hint:'A new potter’s apron for the road.'})
  }else if(p.story===10&&here==='brass'&&p.visit!==c.day){
    act('visitCely','Spend a morning with Cely',p.mother?'Cely has taken to wearing a long black coat, very severe, with two rows of brass buttons. She counts out your share as if this were the first time she’d ever met you. Halfway through she winks.':'They have a bath in the kitchen now. You are made to try it. Cely boils kettle after kettle on the hob to keep it topped up and Hester tries to tell you something through the keyhole.',null,{hours:3,give:p.mother?{coin:6}:{},trust:0,run:()=>{p.visit=c.day;c.heal(8)}})
  }
}

import {clubs} from './people.mjs'
import {skies} from './field.mjs'

const gap=h=>Math.abs(h.g.score[0]-h.g.score[1])
const both=h=>Math.min(...h.g.score)>0
const points=h=>h.g.score[0]+h.g.score[1]
const voice=h=>h.salutes[0]+h.salutes[1]
const swept=h=>h.deliveries.length
const order=h=>'Signals '+h.lights+'/'+h.order.length+' · '+(h.order.slice(h.lights).join(' → ')||'all lit')+'.'
export const contracts=[
  {
    name:'Round the houses',teams:['tea','salt'],beats:8,
    goal:'Land on six different posts. The starting post doesn’t count until you return.',
    tally:h=>'Visited '+h.visited.length+'/6 · '+(h.visited.join(', ')||'none')+'.',
    done:h=>h.visited.length>=6,star:h=>h.visited.length===8,
    extra:'Visit all eight.',
    opening:'Dolly takes your place at the brake for a moment to show you. “Hear it? That’s the two teams getting their orders. Now we’ve got a breath to pull. You could turn a match on a pull like this.”',
    closing:'They pay you through a slot in the floor. Afterwards Dolly shows you the match programme. Thirty-six names including the maker of the pies. Nobody from down here. “Four on a side,” she says. “And a fifth side they don’t count.”'
  },
  {
    name:'Hot pies, cold hands',teams:['ice','crown'],beats:12,sky:'sun',
    goal:'Pies · 2 to 7, 4 to 1, 6 to 3. Land at speed one or stop to collect or serve. The cart holds two.',
    tally:h=>'Cart '+h.load+'/2. Pickups left · '+([2,4,6].filter(x=>!h.taken.includes(x)).join(', ')||'none')+'. Carrying for · '+(h.taken.map(x=>(x+4)%8+1).filter(x=>!h.deliveries.includes(x)).join(', ')||'nobody')+'. Served '+h.deliveries.length+'/3.',
    done:h=>h.deliveries.length===3,star:h=>h.deliveries.length===3&&h.taken[0]===6,
    extra:'Take the first pie at 6.',
    opening:'The lady who sells pies has a missing brother. She sends three pies down in boxes. In the bottom of each box is a letter. “Hand them out to the ones at the windows. Anyone asks, you never saw me.”',
    closing:'The last box comes back with the words THANK YOU ROSE written in grease on the lid. Something taps your knuckle. A hand. Where the greasy seam opens, daylight, upside down, and the pitch the size of a thumbprint.'
  },
  {
    name:'The signal class',teams:['post','bones'],beats:12,sky:'rain',
    goal:'Touch five posts in the order Vern calls. Stops between them are fine.',
    order:[3,7,5,1,4],tally:order,done:h=>h.lights===5,star:h=>h.brakes===0,
    extra:'No stops, even automatic ones.',
    opening:'Dolly’s grandson Vern has a fine pair of red gloves. He can see the ball through the slots in the roof. His sister on the terrace can see the little flags you hoist at each post. She’ll tell him the score afterwards, in their private language.',
    closing:'Vern signals once more, unasked. The women on the terrace signal back, then half the away end. He stands there with his red hands high above his head for a very long time.'
  },
  {
    name:'A commentary for two',teams:['eels','post'],beats:16,law:'sparks',
    goal:'Alternate four voices. A completed pass or goal counts if the other club had the last voice. Either may open. A miss or run does nothing.',
    tally:h=>'Voices '+voice(h)+'/4 · next '+(h.last==null?'either':clubs[h.g.ids[1-h.last]].name)+'.',
    done:h=>voice(h)>=4,star:h=>voice(h)>=6,
    extra:'Hear six voices.',
    opening:'The blind stand has been getting a different commentary from everyone else. For years they’ve been told the Eels were going to win the league. Vern runs two lengths of fishing line to the rail. Stretch one for a pass or a goal and you can hear the ball hit the hands.',
    closing:'After the match the Eels’ third runner comes down. “I’ve had an offer of marriage,” she says, blushing. “Says I have the boldest pass in the division.”'
  },
  {
    name:'A city below the boards',teams:['glass','law'],beats:12,sky:'high',
    goal:'Brake while at 2, 5 and 8 to open the doors. Never hit one faster than one. Give the tenants three successful plays in a row.',
    tally:h=>'Open '+swept(h)+'/3 · '+(h.deliveries.join(', ')||'none')+'. Breaks '+h.broken+'. Best run '+h.best+'/3. A foul breaks the run.',
    doors:[2,5,8],done:h=>!h.broken&&swept(h)===3&&h.best>=3,star:h=>h.best>=5,
    extra:'A run of five.',
    opening:'Hundreds of little faces look out through the letter slots. They are the size of apple seeds. Their copy of the match takes place on the underside of the turf. Every jolt makes their houses dance.',
    closing:'On the last pull everyone runs into the street. The oldest tenant comes out last, leaning on two pins. “I cut that rail myself,” he says. “Used to be a big fellow like you, before the roof came down.”'
  },
  {
    name:'The equal gate',teams:['night','brass'],beats:16,law:'long',
    goal:'Get both clubs on the board and keep the margin at three or less. At least six points between them. Use the rim to steer the score.',
    tally:h=>(both(h)?'Both scored.':'Need both clubs to score.')+' Total '+points(h)+'/6. Margin '+gap(h)+'.',
    done:h=>both(h)&&points(h)>=6&&gap(h)<=3,star:h=>gap(h)===0,
    extra:'End level.',
    opening:'A promoter with a blue handkerchief wants an even match. Dolly won’t have it. “Never put a thumb on the scale without telling the ones on the other end.” You get all eight players to come downstairs and ask them. The Stars want it in writing.',
    closing:'The crowd roars when the little lever goes over for the last time. It takes you a while to understand why. Up on the big board, directly below the score, someone’s painted your names.'
  },
  {
    name:'The fifth side',teams:['bones','crown'],beats:16,law:'sparks',order:[8,2,7,4,1,5],
    goal:'Signal through all six posts in order. Hear at least three alternating voices and finish with two steam for the lift.',
    tally:h=>order(h)+' Voices '+voice(h)+'/3. Steam '+h.steam+'/2. A successful pass or goal gives a voice. Alternate teams.',
    done:h=>h.lights===6&&voice(h)>=3&&h.steam>=2,star:h=>h.boosts===0,
    extra:'Leave the rim level throughout.',
    opening:'They’ve nailed a clause to the rail. If you can send the whole match to the blind stand, pick up the little team at the stops and bring them up into the sun, they’ll give the fifth side a share of the gate in perpetuity. Dolly writes her name with her left hand. Her right stays on the brake.',
    closing:'Vern’s gloves go up. A small brass lift rises through the turf with a hundred and twelve people inside, squinting. The first one over the rim grows an inch at each breath. By the time he reaches the pie stand his sister can put both arms around him.\n\nThe players stay small. They’ve seen the pitch. None of them wants to run that far.'
  }
]
export const card=job=>job.teams.map(k=>clubs[k].name).join(' v ')+' · '+job.beats+' plays · '+skies[job.sky||'clear'][0]+'. '+job.goal
export const access=(l,i)=>i===0?'':!l.cleared.includes(0)?'Work Round the houses first.':
  i===6&&(!l.cleared.includes(1)||!l.cleared.includes(2)||l.cleared.length<4)?'Finish the pies, the signals and one other night after your first shift.':''

export const crews=[
  ['dolly','Dolly Rusk','Rim changes shift attack odds by 27 points instead of 18.'],
  ['bell','Long Bell','Two notches of free acceleration instead of one.'],
  ['tin','Vern','One extra roll on the whistle. Replace a play’s two referee calls once per shift.'],
  ['pin','The Pinheads','A second pair of hands. Follow the Lorn rail and take one free rim adjustment each play.']
]
export const how=[
  'You move the chimney under two full teams. They commit to their plays before your pull. The five forecasts show what will actually happen at each speed. The percentage is the chance before the referee made the call. A wrap can foul first.',
  'Each order gives your new velocity. From 8 go up to 1. Brake to stay put. A crossing moves you to its other end on landing. A brake post sets your next speed to zero. Only the final post counts for work.',
  'Change one notch for free. Each further notch costs one steam immediately. Braking is always free and gains two. Holding a nonzero speed, landing on a steam post or catching a goal each restores one. Capacity six.',
  'Trim the rim before the pull to change the current attack odds by 18 points either way, including passes and runs. Costs one steam on release. The lever returns to level after each play.',
  'Finish the night to record a drum, even on a failed contract. Use it to put your own team through the same movements. The stretch between two posts becomes the next step on the drum, including any crossing.'
].join('\n\n')

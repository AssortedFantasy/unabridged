import {keys,names,title,top,spell,laws,broken,figure,once,prompt,count,object} from './thread.mjs'

export const intro='The fifth bed in Chance House. Four round hollows in the earth for the feet. From the capitals of its four wooden posts roads lead off into four different countries, each with a sun the colour of a gooseberry.'
const hints={
  R:'Lin’s whale. Examine the nail and eat it with the law of the tooth.',
  G:'Sash’s kite. Reach the blue lantern, then break the gull law or call up a door.',
  T:'Bram’s grandmother. Examine the teeth and break the tooth law.',
  D:'Noon’s yard. After opening the coal hole, keep a door and a broken door in separate layers there.'
}
const relics={
  R:['A buttercup','“They wanted me to have something of my own. As soon as I knew about the flower I knew about the whole field. I would get up in the middle of the night in my bare feet and walk across that field. It took as long as you would expect it to take.”'],
  G:['A letter on blue linen','“Nobody taught me how to write. They knew a letter was a thing you sat down and cried over for a while and then it was done. So I sat down and cried and there it was. I don’t think this one ever got where it was going.”'],
  T:['Grandmother’s name','“Tamsin Pepper,” she says. She tries it in the various positions and periods of a whole life. “Dr Pepper. Tam at the baths. Old Pepper who lives under the willows where the road goes up the hill. That last one, I think. I should like to have a place that could be found by a description of the country round it.”'],
  D:['The room under the flags','“I learnt to make a window go in any direction. I remember the feet. One day I turned the window over and there were stars. When I went up to see for myself there was only weather so I think I was the first to find out we had stars under there too.”']
}
const arrivals={
  R:'You’re nearly away when the postwoman looks back. They stand on the jetty for a long time with their coats touching. Lin breaks off the tip of a stamp and sticks it onto Tam’s wrist. It’s good for as far as she wants to go.',
  G:'The kite comes sailing up out of the gulf. All the lift is in the little hairs of your forearms and the weight of two people is nearly too much for them. At the top Sash takes her end of the line between her teeth and pulls.',
  T:'Bram holds the dog by the collar while the two of you go by. The dog springs up to lap Tam’s face in an ecstasy of recognition. She gives him a crust of bread that for some reason she has been carrying since she was small.',
  D:'Noon splits the door. One half goes under your feet and the other under hers. This is how it is possible to walk on the air. From higher up you see him putting the two halves back together with the little bit of string he keeps for emergencies.'
}
const daytime={
  R:'Lin slips out to buy a birthday card. A long time later she is still looking in the window, trying to decide how old her sister ought to be.',
  G:'Sash is the first up. She pins the curtain shut to give the newcomer a little time to dress.',
  T:'Bram finds all five of you a toothbrush each. He is rattling in the drawer looking for something to give you for the shaking when he starts shaking himself.',
  D:'Noon slips back downstairs, obtains a new key from the keeper and goes round to the front of the house to see what it looks like with five people living in it.'
}
const complete=f=>keys.every(k=>f.shared[k])
const prepared=f=>complete(f)&&count(f)===4
const ready=f=>top(f).law===top(f).id.toLowerCase()
const soFar=f=>keys.map(k=>f.shared[k]?'✓ '+relics[k][0]:f.gifts[k]?'Show '+relics[k][0].toLowerCase():hints[k]).join('\n')
export function scene(c){
  const f=c.f
  if(f.town)return 'The bed is made up as tightly as a drum. There is a note on the pillow. “Back as soon as I go to sleep. Put the kettle on. T.”'
  if(f.owner)return 'A freshly painted sign by the side of the bed says PEPPER’S. Above it the four roads are crowded with big wagons bringing tenants to the opening of a new town.'
  if(!f.invite)return 'Tam sits up and puts her book away. Her boots are patched at the toes and there are buttercups stuck in the clear oil on her hair.'
  return soFar(f)+'\n'+(prepared(f)?'All four have woken to different lives. You can help Tam live one of her own.':'Each piece of childhood and all four waking outcomes are needed. So far '+count(f)+'/4 awake.')
}

export function actions(c,add) {
  const f=c.f
  const ask=once(c,add,'Tam Pepper'),choose=prompt(add,'Tam Pepper')
  if(f.owner||f.town){
    ask('tea','Make tea in the little kettle','There is a seventh speaking voice in the conversation before you notice anything unusual. It is the bed asking for the sugar to be taken out. You have almost got used to the idea of furniture joining in when an eighth voice objects. The sugar is saying it would rather stay, if that’s all the same to you.')
    ask('vacant','Tip the bed on its side','A little white figure is making its way over the far side of the slope. Out for a walk, you take it, on the underside of the field. The figure waves to you. You wave back before you can be quite sure which one of you started it.')
    return
  }
  ask('invite','Sit on the end of the bed','“You’ve met the others. Pleased to meet you. I’m the one they made.” Her hand has a hard place just where it would be if she held a pen all day. “It was a game in the old house. They had exactly four beds and there was room for one more. Every night they’d each say something about the person who slept in it. They kept it up for years. Then the roads came back and I actually got here.”\n\nShe rubs at the callus with her thumb. “I don’t remember being small. If you ever do see any of it, will you come and tell me?”')
  if(!f.invite)return
  ask('hard','Ask to see what she’s been writing','A prospectus for a life. An entry for each day of a year with careful estimates for laundry and the giving of presents. She’s down to the last page and there’s something large left out. “A good many clocks and no hours in them,” she says. “I only get a little while each night when they’re all asleep. The rest is like being a rumour going round a village.”')
  ask('footprint','Go to look at the tracks through the field','There are great long strips of flowers flattened to the ground, as if someone had dragged a house on its back. The tracks go on past the point where the field has been painted out. Tam has been trying to get away. She looks up when you come back and slips the book under her thigh.')
  for(const k of keys)if(f.gifts[k]&&!f.shared[k])choose('give'+k,relics[k][0],'Share this part of her childhood.',()=>{
    f.shared[k]=true
    c.log(relics[k][1])
    if(complete(f)){
      c.mark('child','A childhood for Tam Pepper')
      c.log('She turns to the blank pages at the front and begins to write in the direction of the spine. “There. I go all the way back now.”')
    }
  })
  if(!prepared(f))return
  ask('propose','Ask where she’d like to live','“I want enough time to have things to be getting on with in the morning. There are two ways of doing that. Make this bed real on the far side of the Border, or make the field so well I can live in it right through the daylight hours. I should be glad of either. What were you thinking you might be able to manage?”')
  if(!f.propose)return
  ask('explain','Learn the way out together','You need all four sleepers layered above this bed, in any order. Start with one, take a law with you if useful, sandwich the next one’s image between any matching pair, and so on. In the fourth night play four different beats to find Tam. At the bed take her hand. On each level above, break the law that belongs to its sleeper and take another step.\n\nYou can always wake normally to put her safely back in the bed and try again.')
  ask('explain2','Learn to found a town','Bring the four missing things home, one per waking. Three different beats give the thing you left out, if you choose to keep it. When you have one of each, return to the bed. “We’ll use them for boundaries. I can’t make a country if I don’t know where to stop.”')
  add('hand','Lead her up the stairs',{group:'Tam Pepper',hours:0,disabled:f.nights.length<5?'Dream through all four sleepers before reaching the bed.':'',hint:'Attempt to bring Tam into the waking world. The last step makes it permanent.'},()=>{
    f.nights.pop()
    f.hand=true
    c.log('You take her hand. The flowers go out. In the dark you hear a careful rustle of pages as she finds her place in the year.')
  })
  add('found','Set the limits of the field',{group:'Tam Pepper',hours:0,cost:{dmDrop:1,dmWing:1,dmHinge:1,dmIvory:1},hint:'Permanently settle Tam on this side of sleep. Open a town built from dreams.'},()=>{
    f.owner=true;c.mark('owner','Keeper of Pepper’s Field');c.give('dmBook')
    c.log('At the first corner a spring. At the second, a very tall tree with great pale birds watching you. At the third you put the tooth and a line of low hills rises up in the enamel. The last is a little gate into the field. You knock, and wait, and have the extraordinary pleasure of being let in.\n\nShe has started on a row of small, pleasant houses where the land falls away to the river. She gives you a book in which to put down the names of people who might like to live here. Take it to the exchange.')
  })
}

export function stairText(f){
  const k=top(f).id
  return 'You’re bringing Tam up. '+f.nights.length+' step'+(f.nights.length===1?'':'s')+' to go. '+(ready(f)?'The step is safe.':('Break '+names[k]+'’s law here. Make three beats of '+figure[k]+', then break the pattern for “'+broken[k]+'”.'))+' Waking normally will put her back in bed.'
}
export function stairs(c,add,wake) {
  const f=c.f,n=top(f),last=f.nights.length===1
  const step=add('step',last?'Step into daylight with Tam':'Take Tam up to '+names[f.nights.at(-2).id],{group:'Up the stairs',hours:last?7:0,disabled:ready(f)?'':'You need “'+broken[n.id]+'” here.',hint:last?'Bring her into waking life permanently.':'Keep climbing.'},()=>{
    if(!last){
      c.log(arrivals[n.id]);f.nights.pop()
    } else {
      f.town=true;delete f.hand
      wake(c,step.hours);c.mark('town','An extra person at breakfast');c.give('dmBook')
      c.log('A sound out of a dozen years of mornings, a spoon struck twice on a cup. There is a new place laid at table with a red cloth tucked in the handle. '+daytime[n.id]+'\n\nTam sleeps on until the sun is quite high. Nobody has the heart to wake her. You find she has left her book of possible lives for you to use at the exchange.')
    }
  })
}

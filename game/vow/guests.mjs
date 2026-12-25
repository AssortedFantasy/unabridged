// These people have independent lives. A remembered encounter is the
// introduction. We never require a specific calling to finish a promise
// begun in another one. All events are in the player's own record.
const round='Other hearts'
const news='Somebody I knew'
const after='Afterwards'
export const returns={
  green:['woods','Daffodil has gone dry'],
  market:['ruin','The smaller widow'],
  quay:['coast','The woman who paid for the boat'],
  woods:['green','The man with bark on his mouth'],
  inn:['market','The woman in the boots'],
  coast:['quay','A stone to weight a dress'],
  mine:['pass','Two rings for one woman'],
  free:['vine','A bunch of flowers too large to hide'],
  still:['court','A china bowl with the handle off'],
  vine:['free','My answer in another language']
}
export const calls=(c)=>Object.entries(returns).filter(([k,[at]])=>c.at===at&&c.f.kept[k]?.length&&!c.f.others[k])
export function callers(c){
  const f=c.f
  const due=Object.entries(returns).filter(([k])=>f.kept[k]?.length&&!f.others[k])
  if(!due.length)return ''
  return due.map(([,[at,title]])=>title+' · '+c.place(at).name).join('\n')
}
function passage(c){
  const f=c.f
  if(f.boat)return
  f.boat=true
  if(f.chapter==='watch'){
    f.until+=6
    c.log('They would hold the boat for us. Six hours I had not dared to count on, and no fare to find.')
  }
}
function events(c,add,id){
  const f=c.f,hand=c.job==='hand',host=c.job==='house',witness=c.job==='oath'
  const fare=!f.boat&&!f.saved&&!f.dead?' Free passage and six extra hours for Luc’s fever watch.':''
  const meet=(title,story,choices)=>{
    if(f.caller!==id){
      add('other'+id,title,{group:news,hours:0,hint:'Someone from '+c.place(id).name+'. Hear them out before deciding.'},()=>{
        f.caller=id
        c.log(story)
      })
      return
    }
    choices.forEach(([label,hint,fn,opts],i)=>add('reply'+id+i,label,{group:round,hint,...opts},()=>{
      f.caller=''
      f.others[id]=i+1
      c.mark('road'+id,title)
      fn()
    }))
  }
  if(id==='green')meet(returns[id][1],
    'I met the woman from the well going through Hartwood in the company of what remained of her dowry. Poor yellow Daffodil walked with an empty udder and a bow at the root of the tail. “He can do very well without the milk. I thought I might go and stay with my sister. Her man is in a place he’ll have to stay a good many years.”\n\nA room for two down the yard. A loose board under the sill for hiding money. She would like to have the use of it. She would also like to know, if I happened to have an opinion, whether he was likely to miss her.',
    [
      ['Walk her to her sister’s','A safe address for women who want out of a marriage. Sabine can use it too.',()=>{
        f.sanctuary=true
        c.log('He followed on foot all the way to the second stile. “That much,” I told her when we reached the house, “you can count upon. He’s willing to walk that far for you.” She made a little movement of the lips as if learning a passage by heart. I was given the address to carry to other women.')
      },{hours:host?1:4}],
      ['Ask her to take a note home','She can set terms by letter. You’ll hear the answer next time you bake.',()=>{
        c.log('She wrote on a folded leaf. “You will have to tell me when you’re coming into the room. I can’t have you walking up behind me with your boots in your hand.” She had to sit down after that. I saw her put her two hands about an ear of the cow and begin to cry.')
      }]
    ])
  if(id==='market')meet(returns[id][1],
    'Out by the keep the woman in the short crape veil came straight up to me. Dead in the market, alive here with her hair pinned up. “He wanted the black for another occasion,” she said, when she’d heard me out. “It was very awkward for him, our getting well. He fancied himself at the head of a little procession. And the women in that shop gave him credit.”\n\nShe had the needlework of two wives in a bag. Often in a single room, under the same lamp, they had worked on either side of him. She would like to find out which had been the legal one.',
    [
      ['Read her the page at the keep','Find two names, and the address of Luc’s first wife.',()=>{
        f.banns=true
        c.log('She found both names in the first column. One had been written over the other with a different sort of ink. And under that, on the next page, the marriage of Luc to Evelin of the instrument maker’s rooms in Lorn. “There’s a lot of it about,” she said. I had not believed it possible to feel so much better at the sound of a commonplace.')
      },{hours:witness?1:3}],
      ['Take in work for both','Let them set up in trade without his money. Receive ink and fine lace.',()=>{
        c.give('vowLace')
        c.give('ink')
        c.log('The notice went up in the little shop that morning. “Widow and Widow. Black work in every degree. Perfect discretion.” I took the bag home. Inside a pretty length of the finest lace with a black spot on it at exactly the place behind the ear that every woman knows.')
      },{cost:{coin:3}}]
    ])
  if(id==='quay')meet(returns[id][1],
    'The woman from the ferry had come down to the sea to engage a boat. She had a little brown strip of wood in her hand. My name clean through it in half a dozen places. “I’ve given them the money to take one person out round the point. I am going to die on the way and I need somebody to put me in.”\n\nOn the beach there were children racing the last of the foam. I could have done with less of their voices.',
    [
      ['Sit with her on the sand','Let the tide turn before she makes up her mind.'+fare,()=>{
        c.log('She spoke for a long while of a canary purchased for a boy who had pined away and died before it could be delivered. Then of a pewter jug. Then of the way the lower lip drops at death. The tide turned under us. Suddenly she got up and began to knock the sand off the backs of her legs. “I’ll go home,” she said. “Take somebody who wants to live.”')
        passage(c)
      },{hours:hand?1:3}],
      ['Go round the point with her','She gets her voyage. Receive her own ring.',()=>{
        c.give('vowBird')
        c.log('Nobody had spread out the white cloth I had seen in my head the whole way down. There was just a little piece of greasy sacking on a board. We sat together. She had the goodness to live through the night. At the parting, without a word, she rolled a ring off her wet finger on to mine.')
      },{hours:6}]
    ])
  if(id==='woods')meet(returns[id][1],
    'The man stood on the green with his boy. The boy had been asking why the letters on the tree were higher up each year. In a little while, he said, she would be quite out of reach. His father wanted me to play a part in a deception which he admitted he would have found cruel in another man.',
    [
      ['Call from the other side of the hedge','Keep up the pretence. Learn a route to a meeting without being seen.',()=>{
        f.hide=true
        c.log('We crawled along the roots to a place where a person could walk upright through the length of the village and never once come under an eye. I called the pet name of the boy from behind a leafy screen. I was halfway home before I had to go down on my face on the ground at the memory of the name he had called back.')
      }],
      ['Tell the boy how grief climbs','Bring them together at the tree. They’ll help intercede after a betrayal.',()=>{
        f.interceded=true
        c.log('“The wood puts on a new coat every year,” I said. “Once a year is as often as a tree can get through the business of changing its clothes.” My friend made a noise of relief in his throat. We went down and cut a mark for the boy at the height of his own young shoulder.')
      }]
    ])
  if(id==='inn')meet(returns[id][1],
    'The woman who had gone down the stair in a man’s boots was trying on a pair of good heavy shoes in the market. The cobbler asked how far she proposed to walk. She laughed. “I propose to run.” I went over to see if she needed anybody to stand in front of her.',
    [
      ['Keep her company for the first mile','An address where someone will take in a runaway.',()=>{
        f.sanctuary=true
        c.log('She had a very plain, sensible destination and quite enough money to get there. It was the first part of the journey she had never got through by herself. At the turn in the road she gave me a little card with a sketch of a house, for the next woman who tried it.')
      },{hours:2}],
      ['Buy the boots she left behind','Walk in them. On the high road remember the distance she came.',()=>{
        c.give('vowBoots')
        c.log('I took them home to my room and put them on and did up all the laces. My feet made an extraordinary noise upon the boards. I understood quite suddenly the pattern of her movements on that stair.')
      },{cost:{coin:3}}]
    ])
  if(id==='coast')meet(returns[id][1],
    'The lady from the shore was putting a stone larger than my two fists into the pocket of a dress. This time the dress was on a chair in the ferry yard. A young man stood beside it with his cap hanging by the button from his finger.\n\n“He can’t believe it,” she said. “I want to show him how little it would take.”',
    [
      ['Put it in my own pocket','Take the weight off her. Lose 3 health. Meet her again at Shingle Bay.'+fare,()=>{
        c.hurt(3)
        passage(c)
        c.log('The thing pulled the seam of my coat quite straight. I walked with it as far as the step where the bank goes down sharply and back again. The young man had had enough at the first turning. He stepped in front of me and held out both hands. He would row me anywhere if I would let it go.')
      },{disabled:c.hp<=3?'I must be stronger.':''}],
      ['Ask him to carry it home','The two of them will remember your part in the quarrel. Gain a seal.',()=>{
        c.give('vowSeal')
        c.log('The young man gave the stone a single little toss to get the weight of it, then put it under his arm. He went all the way home without putting it down. He still said he would never have known, but he said it a great deal more quietly.')
      }]
    ])
  if(id==='mine')meet(returns[id][1],
    'The girl who keeps the enamel box told me she had a little difficulty in the matter of two identical rings. A husband and a lover, both working on the same seam. One of them had gone up the drove road that morning before she could tell him a thing of some consequence to his marriage.',
    [
      ['Let her tell me what it is','An older affair may help you face your own.',()=>{
        f.interceded=true
        c.log('“They were both mine,” she said. “The year the mine fell in the first time I gave up trying to tell which one I was praying for.” It was a great relief to hear her say it. She sat a while with her hand on my knee. “You can tell somebody a thing like that. You don’t have to go on imagining the look.”')
      }],
      ['Stand at the turn and hail the man','Get an answer. Receive two strips of lint.',()=>{
        c.give('vowLint',2)
        c.log('He came round the turn with the little enamel box held up to his ear. He had found the ring. The other one he had had cut in two and pressed into the shape of the little man’s ear, to keep the dust out, he said. They went home together down the hill.')
      }]
    ])
  if(id==='free')meet(returns[id][1],
    'I met the woman out of the arcade in the vines. This time there was a man coming down the path with her, but it was the husband. Her face had that brilliant look a person gets in the act of carrying a lie a long way uphill.',
    [
      ['Give her a place out of sight','An old acquaintance screens your meetings too, while your fame is small.',()=>{
        f.hide=true
        c.log('In the drying house, between the mats of grapes, she showed me how to get in and out of Lorn by the little street under the bank. I went the whole way myself that night, out of a curiosity which will be very readily understood.')
      }],
      ['Stay for the husband’s account','He has advice for the jealous. A short wait for peace at the well.',()=>{
        f.interceded=true
        c.log('“The first walk in public is the worst,” he said. “I try to get it over with immediately provided I can get her to come out in a decent dress.” He told me he had bought the great bunch of flowers himself.')
      }]
    ])
  if(id==='still')meet(returns[id][1],
    'One of the women who had been dead together by the water was standing by a column, half in the sunlight. She was trying to tip a little dark water from a china basin into the mouth of a man with his eyes closed. It ran down his front and off the ends of his boots.',
    [
      ['Speak the man’s name','She gives you the right of a second visit to the dead.',()=>{
        f.ferry=true
        c.log('“A person attending to a word,” she told me, “can’t give herself at the same instant to the difficult work of leaving this world.” She put the broken handle in my hand. “Bring this back to me if ever you need another hour.”')
      }],
      ['Turn the basin over','Give up any prospect of another hour. The woman will offer a pearl.',()=>{
        c.give('vowBird')
        c.log('There was a great sigh of disappointment from the man. Then the disappointed mouth relaxed and there came about it the first indication of a smile. She let all the remaining water go. At the bottom the pearl set in a little silver band.')
      }]
    ])
  if(id==='vine')meet(returns[id][1],
    'In a shop in Lorn I heard the precise words I had given the woman at the wine press. At first I was afraid I had put something quite other into her mouth. She came out when she heard me stop. She had found herself a man in this town too.',
    [
      ['Give her the use of my name','Keep the other man out of it. Learn of the maker’s address.',()=>{
        f.banns=true
        c.log('I gave her leave to say I had been the person she went to meet in the other country. She gave me in return the address in the arcades of a woman who had been married once to a man called Luc and might know something of my affairs.')
      }],
      ['Ask for the rest of the question','She gives it to you with the last of the fruit.',()=>{
        c.give('vowLace',2)
        c.log('“Would you still take me, if I knew that you knew?” I had her repeat the thing until it grew as familiar as my own first prayer. She put a handful of grapes tied up in lace into the pocket of my coat.')
      }]
    ])
}
export function others(c,add){
  for(const [k] of calls(c))events(c,add,k)
  const f=c.f
  if(f.others.coast===1&&!f.foam&&c.at==='coast'){
    add('foam','Let the woman take the oars',{group:after,hours:1,hint:'Carry a living passenger out, on your own time.'},()=>{
      f.foam=true
      c.log('She took them in her strong hands as soon as we were out of the shelter of the wall. “As a matter of fact,” she said after a dozen strokes, “I have an excellent life.” Oh my darling. I could have gone on hearing those ordinary words the whole day long.')
      c.heal(10)
    })
  }
  if(f.ferry&&f.dead&&f.over&&!f.lastWord&&c.at==='still')add('hour','Show them the handle of the bowl',{group:after,hours:1,
    hint:'Spend an extra hour with Luc. Give him a message he’ll return to you in sleep.',
    input:{label:'What should he remember?',initial:'The black post of the bed and the morning we spent there.',limit:120}},answer=>{
      f.lastWord=answer||'My face in the little glass.'
      c.log('He had got almost out of sight. To see him turn, to see the young spring come back into that face! I could have done it all for the first moment. The rest of the hour we spent making things out of the mud, a man, a woman, a little dog.\n\n“'+f.lastWord+'”')
    })
}
export function visits(c,a){
  const f=c.f
  if(a.id==='bake'&&f.others.green===2&&!f.leaf){
    f.leaf=true
    c.give('vowLatch')
    c.log('A leaf wrapped round my piece of bread. Two hands. “I’ll wear my boots into bed if that’s what you’re asking.” And below it, in her upright hand, “That is the long and the short of it.” A key as well, with a little of the dough still soft in the teeth.')
  }
  if(f.lastWord&&!f.dreamt&&a.id==='rest'){
    f.dreamt=true
    c.give('vowSeal')
    c.log('Luc came across the empty fields to lie down beside me in the night. “'+f.lastWord+'” As he spoke the words came out on the sheet in dark blue letters. Even the warmth of him remained for an hour on my side of the bed.')
  }
  if(!f.wore&&a.id==='go:pass'&&c.wears('vowBoots')){
    f.wore=true
    c.give('vowLatch')
    c.log('All along the ridge I heard the sound of my own heavy boots returning from the face of a rock. A woman running might think herself pursued for miles. I found a little key in the left one when I sat down at last to take them off.')
  }
}

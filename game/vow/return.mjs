// The paper addressed to the family. Keep the older account and all of its choices intact.
const papers={
 alone:['My name alone. I confess to a considerable pleasure in seeing how well it filled the space. Inside, a list of the things they believed were mine. The one that attracted my attention was “A small brass key with no known door.”','Ask for the key back','Admit I stole it in the first place','I have never used the little key. I sleep better for knowing it is there.','A turn of the paper. A request in the same hand to keep it in any event.'],
 together:['A bill for two years’ dues to the married persons’ fund. One subscriber had been crossed out and another added so many times that I could put my finger through the place where the name should have been.','Write all three names again','Ask what a single membership costs','The benevolent persons in charge invited us to come down in a body. We had our photograph taken.','It came to exactly a third. I was ill for a whole day at the simplicity of it.'],
 household:['The maker of the little chair was a very old man now and confined to the house. Would I bring it back to him, that he might get the measurements of it? The order was for a house in the islands.','Take it to him myself','Ask the other two to take it','He had forgotten, he told me, the shape of a person at their ease. I sat for him for a long time.','They went off carrying it between them. Once round the corner I could hear them beginning to quarrel about me.'],
 widow:['To the occupant of the lesser bed. The woman who sold it to us had found the money in the lining of the mattress after all. Did we wish to claim the little roll of notes addressed to Luc?','Ask for his money','Ask to see the hand on the paper','It paid for a very pleasant journey in bad weather. Sabine bought me a coat with some of it.','His own hand. At the bottom, quite unmistakable, “For the use of the women in the house.”'],
 go:['A woman at one of our old lodgings had found a black thread caught in a curtain. It moved continually in its little glass case. Should she have it destroyed?','Pay her to keep it alive','Ask her to let it out','She wrote at the new year that the thing had made a little web inside the case. For the first time I felt very much ashamed of having kept it.','At the end of the street the air was full of all the things that had at one time been attached to other people. I saw mine go.'],
 faithful:['The keeper of the landing had had a request for two boats to be tied up in the place where I stepped down. It would be convenient if I could state how long I meant to go on with it.','For as long as he comes to meet me','Give a day of the week to the new arrivals','A permanent mark in blue paint has appeared on the stone. I put my foot on it in the dark.','The very first time I came on the wrong night I found him playing cards with the boatmen. He was glad to see me and vexed at the interruption.'],
 secret:['A receipt for a room I had paid for many years ago. Somebody had taken the trouble to embroider two small letters with yellow silk through the paper. One was my own.','Take the receipt home','Unpick the initials','The paper has lain in the drawer with our clean sheets ever since. You would be surprised how often I make up the bed myself.','I have the little knot of yellow silk. I have had people offer to take it off the front of my coat.'],
 left:['To be called for by the second person to leave the boat. Inside, a list of prices for the passage home. The list had a large and increasing number of crossings ruled out.','Reserve a place for Sabine','Buy two open tickets','She laughed when she saw the thing. She had a ticket for me.','It appeared on examining the small print that neither of us need travel in the company of the other.'],
 open:['A beautifully written request for an introduction. A certain person, seeing there had been so little ill will about the matter, was anxious to know how much one had to pay for an amicable dissolution.','Tell her what it really cost','Send a copy of the last line','She replied that it was a good deal dearer than she had supposed but that she meant to have one.','She wrote the words back to me, in a large clear hand, with a request that I check the spelling of desire.']
}
const remedies=['pain','welcome','remembrance']
const effects=['Restore full health and get rosemary lint.','Receive a spare latch key and two loaves.','Receive a thumb seal and ink.']
export function familyScene(c,r){
 if(!r.part)return papers[c.f.outcome][0]
 return 'The answer I sent · “'+r.reply+'”\n\nThe people I met on the road have found their way into my account. Which part of it may they use? At any place where I have completed a memory I can pass on a vow every other day.'
}
export function familyActions(c,r,add,finish){
 const f=c.f,group='The letter'
 if(!r.part){
   const p=papers[f.outcome]
   for(const i of [0,1])add('letterEnd'+i,p[1+i],{group,input:{label:'My answer',initial:p[1+i],limit:90},hint:'The choice stays on the last page.'},answer=>{
     r.reply=answer||p[i+1];r.part=1;r.way=i
     c.log(p[3+i]+'\n\n'+(f.note?'I turned to the words I had written that summer. “'+f.note+'” I could hardly have done better at this distance.':'There was a wind off the water that turned over the pages until I put my hand on them.'))
   })
   return
 }
 for(let i=0;i<3;i++)add('carry'+i,'Pass on the vow of '+remedies[i],{group,hint:effects[i]+' This leaves your wedding ring’s effect alone.'},()=>{
   r.kind=i
   c.mark('inherit','Passed on the vow of '+remedies[i])
   c.give('vowLetters')
   finish('A second hand in my private book',[
     'For a long time I had the notion that if I put down what hurt me in the right order the thing would hurt me less. It is something to have the work put to a purpose at last.',
     'An open door on the flyleaf and underneath it my name and the address of a house anybody might safely come to in the dark. I am occasionally at home.',
     'I left a little space for my successors. A month later the thing came back with the margins full to bursting. I had no idea how many different hands I should recognise.'
   ][i])
 })
}
export function inheritance(c,add){
 const f=c.f,r=f.clinic?.cases.home
 if(!r?.out||!f.kept[c.at]?.length)return
 const wide=r.tie||c.wears('vowLetters')
 if((r.next||0)>c.hour)return
 const acts=wide?[0,1,2]:[r.kind]
 for(const i of acts)add('legacy'+i,'Pass on '+remedies[i],{group:'Other hands',hint:effects[i]+' Once every two days across all old acquaintances.'},()=>{
   r.next=c.hour+48
   c.give(['vowLint','vowLatch','vowSeal'][i])
   if(i===0)c.heal(c.maxHp)
   if(i===1)c.give('bread',2)
   if(i===2)c.give('ink')
   c.log('There was somebody at the appointed place who had been waiting to tell me what they made of the letter. “'+r.reply+'” I remember putting that down. The voice, of course, was quite different.')
 })
}

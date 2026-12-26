export const houses=['Abbey','Fort','Crown','Mews','Ovens']
export const names=['Sev','Dara','Rin','Edra','Malk']
export const titles=['Prior Sev','Marshal Dara','Princess Rin','Goosegirl Edra','Alderman Malk','the Loose Council']
export const powers=['Each bird can pass a thorn unharmed once.','Break one whole bank of thorns.','Crown starts free. Two extra whistles.','A single song frees two neighbours as well.','Two extra loaves. Loaves mend every bird.','Two extra whistles and one extra letter.']
export const meetings={
 '01':['The church militant','Dara has sewn the names of her deserting officers into the hem of Sev’s white habit. He catches her biting the thread. “What are you about, woman?” “Getting them over the border.”','Plate Fort and Abbey','shield',0,1],
 '02':['An unquiet baptism','Rin hands over a little watercolour of a green pool. “Is this where I was born?” Sev looks at it for a long time. “That is a footprint. We were on the ground for all of three minutes.”','Cut Crown free','free',2],
 '03':['The birds at prayer','“Do they believe in anything?” asks Sev. Edra bends the old man over the rail. Five pairs of enormous black feet paddle in the empty air. “They believe there’s a lake.”','Cut Abbey free','free',0],
 '04':['Leaven','Two hundred widows have smuggled their gold out of the Abbey in doorstop loaves. Malk offers the prior a slice. “Is there a bishopric going, by any chance?”','Stock two loaves','bread'],
 '12':['The runaways','“The night we ran away,” says Rin, “I sat up in my wedding clothes until the sun came up.” Dara undoes her sword belt and turns it over. Four lines of white stitching across a break in the leather. “Your mother caught me first.”','Gain three whistles','song'],
 '13':['The patient','A handful of broken arrows passes between them. “See the hole in the shaft? There was a glass tube in every one.” Edra unscrews the head. A violet drop trembles on the point. “We were aiming for the bird, I swear it.”','Cut Fort free','free',1],
 '14':['Bread riot','Dara offers the bakers a way into the armoury. Malk offers her fifty stout women in flour masks. By the time they pass one another both have agreed to lie to the princess about how the riot started.','Plate Ovens and Fort','shield',4,1],
 '23':['The oldest law','Rin brings a scrap of embroidered linen. Edra reads the knots with her tongue. “The last queen to land had no sons. The flock took her daughters instead.” Rin tries to laugh. “There’s only me this time.”','Plate Crown and Mews','shield',2,3],
 '24':['The flour bride','Malk fits a white sugar crown over the princess’s curls. A piece breaks off. “Eat it quick,” he whispers. Under the gold leaf is a list of every child smuggled aboard since the plague.','Cut Ovens free','free',4],
 '34':['Gander fat','A sack of feathers for the royal kitchens. Malk dips a hand in. A sharp bill bites through his glove. Edra begs him to make up a recipe for something else.','Cut Mews free','free',3]
}
const five=[0,1,2,3,4]
export function tally(plan){
 const post=five.slice(),vote=five.map(()=>-1),count={}
 let cross=[]
 for(let n of plan){
   const i=Number(n)
   vote[i]=post[i]
   cross=[]
   for(let j of [1,3]){
     const a=(i+j)%5,b=(a+1)%5,k=[post[a],post[b]].sort().join('')
     cross.push(k);count[k]=(count[k]||0)+1
     ;[post[a],post[b]]=[post[b],post[a]]
   }
 }
 const ruler=five.find(i=>vote.filter(x=>x===i).length>=3)??5
 return {post,vote,count,cross,ruler,letters:Object.keys(count).filter(k=>count[k]>=2)}
}
const paths=new Map()
function can(plan,target){
 if(plan.length===7)return tally(plan).ruler===target
 const k=plan+'-'+target
 if(!paths.has(k))paths.set(k,five.some(i=>String(i)!==plan.at(-1)&&can(plan+i,target)))
 return paths.get(k)
}
const people=k=>names[k[0]]+' & '+names[k[1]]
export function roll(f){
 const t=tally(f.plan)
 return 'Bell '+f.plan.length+'/7 · '+(f.plan.split('').map(i=>houses[i]).join(' → ')||'empty slate')+'\n\nPalace · guest / vote\n'+five.map(i=>houses[i]+' · '+names[t.post[i]]+' / '+(names[t.vote[i]]||'—')).join('\n')+'\n\n'+(f.plan.length<7?'If closed now, ':'')+titles[t.ruler]+' · '+powers[t.ruler]+'\nLetters · '+(t.letters.map(people).join(', ')||'none')+(f.aim>=0?'\nChalk marks for '+names[f.aim]+(can(f.plan,f.aim)?'.':' · undo to reopen this route.'):'')
}
const stories=[
 'The prior keeps his incense in a cavalry boot. “I took it off our first king when he came down in flames. I have seen the ground, Clerk. It suffers us for a while. It heals around us in the end.” He has brought a folded spade to his own funeral.',
 'Dara sits in a bath of vinegar, having the silver scales pried one by one from her back. The queen once made soldiers by dipping girls in a live armoury. “See this? You can’t drown in a lake if your skin’s made of these. You walk out on the other side.”',
 '“They laid her on a feather bed with a bell in each hand in case she should wake.” Rin holds out two tiny silver bells. “I found them in my shoes this morning. I do wish my mother would learn to write.”',
 'Edra slides her arm up to the elbow into a slit behind the eye of the swan. When she draws it out her wrist is swimming in stars. “All these places he’s been. I have been to exactly three rooms and a bit of roof.” She touches a wet star to your cheek.',
 '“A man fell out of my bakery once. It took so long that he finished his lunch.” Malk has the man’s letter of thanks framed above his pallet. It begins, Dear Dad. “So I did a count of the people willing to risk it on a big white bird.”'
]
const coronation=[
 'Sev stands perfectly still while the choir takes the pins out of his scalp. His old antlers come out in velvet. “For as long as it takes to put you down safely,” he says.',
 'No one knows how to make a soldier queen. They run the crown up the flagpole. Dara salutes it. The low thunder you hear is the buckling of ten thousand belts.',
 '“The queen is dead,” says Rin. Someone begins the reply. She raises a hand. “I had hoped we might leave a little time between the two.”',
 'They drag her out from under the henhouse in her clogs. She has the presence of mind to name all five swans princes of the blood before the palace lawyers can get to her.',
 'From each balcony a white shower of flour. It settles on Malk as he grins and grins. At the end of the corridor a small boy with his very face is already trying to sell tickets.',
 'They go round once more with the pillow. Nobody will take the crown. The five stewards cut it into strips with the sugar shears. It’s the first time anyone has seen a king made by weight.'
]
export function election(c,add){
 const f=c.f,t=tally(f.plan)
 if(f.chooser){
   five.forEach(i=>add('aim'+i,'Trace a win for '+names[i],{group:'Chalk marks',hours:0,hint:powers[i]},()=>{f.aim=i;f.chooser=false;c.log(stories[i])}))
   add('clear','Put the chalk away',{hours:0},()=>{f.aim=-1;f.chooser=false;c.log('The bridge plan stays as you left it.')})
   return
 }
 if(f.plan.length<7)for(let i of five){
   if(f.plan.at(-1)===String(i))continue
   const next=tally(f.plan+i)
   const ok=f.aim<0?'':can(f.plan+i,f.aim)?' · on course':' · rules out '+names[f.aim]
   add('bell'+i,houses[i]+' votes for '+names[t.post[i]]+ok,{hours:0,group:'Plot the next bell',hint:next.cross.map(k=>people(k)+(t.count[k]===1?' write':t.count[k]?' meet again':' meet')).join('. ')+'.'},()=>{f.plan+=i;c.log(houses[i]+' votes. '+next.cross.map(k=>people(k)+(t.count[k]===1?' slip letters under the rail.':' change places.')).join(' '))})
 }
 const group='Bridge clerk'
 add('chalk','Ask about a claimant',{group,hours:0,hint:'See their gift and mark every bell that keeps their election possible.'},()=>{f.chooser=true;c.log('The counting boys have a piece of green chalk between them. “Who do you fancy?”')})
 if(f.plan.length)add('back','Rub out one bell',{group,hours:0},()=>{f.plan=f.plan.slice(0,-1);c.log('Chalk dust blows off the board.')})
 if(f.plan.length===7)add('ring','Ring the seven bells for real',{group,hours:3,hint:'Final. Elect '+titles[t.ruler]+'. Guests will command their last palace on the dive.'},()=>{
   f.stage=2;f.ruler=t.ruler;c.xp('guile',3);c.give('coin',7);c.mark('elected'+t.ruler,'Entrusted Vair to '+titles[t.ruler]);c.log(coronation[t.ruler]+'\n\nA church bell falls past you, trailing a long tail of coloured glass. The birds have folded their wings. Edra pulls you into the signal cage. “We need whistles. What did you find in the rails?”')
 })
}

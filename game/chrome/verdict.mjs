// Actors sit in two rows. The exposure changes polarity at every cut.
// A film partitions the six actors into disjoint, even, directed cycles.
// f.gifts[recipient] = donor. f.loops stores the full public prints.
export const cast=[
 {name:'Sid',role:'props',gift:'make anything a prop',trait:'guile',line:'“My son thinks I don’t like him. He’s six. He’s too young to know what a contract is.” Sid is wearing a cardboard wedding ring in place of the real thing. His wife made it from the programme of their first date.',
   wants:{
    1:['A safe pair of arms','His son jumps. Sid catches him. “Again.” The tip of one small shoe scuffs the bottom of the projection screen. Again. Again. The reel runs to the end and they are still at it.'],
    3:['A ticket for two','Sid books the night bus. You see them in the rear window as they pull away, two faces on the same level because the child is kneeling on the seat. Downstairs somewhere, beyond the law, they can hold hands.'],
    5:['A city on its knees','Sid bends the Knee until the schoolyard touches the roof of his theatre. For their first afternoon together they fly a kite. Sid is over forty. It is the first time he has ever done it.'],
   }},
 {name:'Ramona',role:'catch',gift:'catch any falling thing',trait:'speed',line:'“I jumped once from a helicopter with the camera turned off. Just to see if I’d still live.” There’s no flesh between her hips and feet now. The magnets keep picking up small change.',
   wants:{
    0:['The last stunt picture','She registers the whole street as a prop. You get to watch Ramona break the nose of a building with one punch. Every stunt worker in the audience stands up. A small sad shower of coins follows her down.'],
    2:['The many Ramonas','Six women leap out of one helicopter. As they come down they change their minds, six different ways. One comes over to the booth to sit on your knee and tell you how it could have been better.'],
    4:['Breakfast on the wire','Ramona takes a bowl of red soup out onto a wire over the freight line. Steam trails away behind her. She comes back an hour later. Nothing has spilled. The studio has to hire a hundred extras to do the same.'],
   }},
 {name:'Ten',role:'copies',gift:'copy a motion forever',trait:'craft',line:'“I did very well out of those jars. I promoted people. I put a deposit on a flat.” Ten takes the black paint off one fingernail with another. “I want a job you can see the end of.”',
   wants:{
    1:['Nets under the lifts','Every morning Ten clips her harness to the line that runs between the lift towers. Every evening she writes a large zero on the office wall under DEATHS. It gets bigger as the month goes on.'],
    3:['A destination of her own','Ten punches out a ticket and folds it into a boat. For a month it sails down the black river under the Knee. At the delta a woman collecting mussels finds a girl asleep inside it.'],
    5:['Public maintenance','The Knee can bend to order now. Ten sets a brass pedal at every road crossing. Old people who have forgotten how to climb steps come up to see the view.'],
   }},
 {name:'Lettice',role:'tickets',gift:'set the destination of a journey',trait:'speech',line:'Mayor Lettice bought office by the minute. At the moment she owes her bank three years. “If I resign now, they’ll divide it up between my constituents.” She shows you an envelope addressed to a newborn boy.',
   wants:{
    0:['A paper treasury','They repay the debt with a sack of stage money and declare the office of Mayor a part for a light comedian. Lettice is funny for the first six nights. Then the bank steps in, to tremendous applause.'],
    2:['An assembly of one','Every seat in the house fills with Lettice. The vote to cancel the debt carries with a majority of one. The newspapers pay well for the confessions of the dissenters.'],
    4:['Lunch money','Lettice stirs her stockpot. Out comes a meal so good a banker puts a handkerchief over his eyes. The outstanding debt is commuted to six hundred luncheons. You’re invited to the first.'],
   }},
 {name:'Papa Or',role:'soup',gift:'feed a crowd with one spoon',trait:'heart',line:'Once his daughter was ten he started counting backwards on her birthdays, so as to know how many years he had left to be her father. Now he has missed every one. “What do you get for a girl who’s minus twenty?”',
   wants:{
    1:['An endless ladle','He catches everything the city drops. In a week he has a business below the rail bridge selling hats, pairs of spectacles, one shoe from every pair and live pigeons to children. Ten gets first pick.'],
    3:['Home delivery','Papa Or sets a destination for each drop of broth. On cold nights a long line of saucepans waits under the eaves of the tenement across the road. One drop will always find Ten.'],
    5:['A rocking chair','At night Papa Or rocks the whole city to sleep on its one good leg. When the lights are mostly out, he stays up to talk to his daughter. He doesn’t ask about the lost years.'],
   }},
 {name:'The Knee',role:'bend',gift:'bend the Municipal Knee',trait:'might',line:'It takes twelve hours to expose a portrait of the Knee. At the end of the sitting you realise it has been pointing at the same patch of skin all day. Somebody has written PLEASE there in black crayon.',
   wants:{
    0:['The second leg','A wooden leg from a war picture grows to twenty miles in length. The Knee puts its weight on it. The foundation starts to give. For the first time in a century the city steps into the next valley.'],
    2:['The long migration','Wherever the city puts down a foot, a smaller city springs up in its print. From a distance the line of lights resembles a zip fastener half undone. Somewhere, says Ten, there must be a matching row.'],
    4:['A growing child','The Knee has been hungry since the steelworks closed. Now the foundries pour their pig iron directly into a broad metal spoon. There’s a bang in the clouds and the city goes up a shoe size.'],
   }}
]

const path=a=>a.map(i=>cast[i].name).join(' → ')
const describe=(from,to)=>cast[from].name+' gives '+cast[to].name+' the right to '+cast[from].gift+' · '+cast[to].wants[from][0]
function cells(order){
  return order.map((to,i)=>[order[(i+order.length-1)%order.length],to])
}
export function verdictScene(c){
 const {loops,strip,gifts}=c.f, printed=loops.map(a=>path([...a,a[0]])).join(' / ')
 if(gifts.every(x=>x!==null))return 'By order of the Municipal Film Court, every movement outside these six belongs to the body that makes it. The projectionist swaps the carbon rods with his bare fingers just because he can.\n\n'+printed+'\n\nBorrow a double exposure. The last gift and the new one in a portrait each lend you +1 while that portrait is on loan.'
 const available=cast.flatMap((a,i)=>gifts[i]===null&&!strip.includes(i)?[a.name+' ('+a.role+')']:[]).join(', ')
 return 'On bankruptcy, six licensed gestures can be saved. Everything else goes free. Each face gives its old right to the next face in the film. The last gives to the first. Show one long loop or several short ones. A screening binds everyone in it.\n\n'+(printed?'Law — '+printed+'\n\n':'')+'Uncut — '+available+'\n\n'+(strip.length?path(strip)+(strip.length%2?' · splice one more face to close.':'\n'+cells(strip).map(([a,b])=>describe(a,b)).join('\n')):'Choose any portrait. Then choose among the faces on the opposite side of the film.')
}
export function court(c,add){
 const f=c.f,{loops,strip,gifts}=f
 if(gifts.every(x=>x!==null)){
   cast.forEach((a,i)=>{
     const prior=gifts[i]
     add('wear'+i,(f.loan===i?'Return ':'Borrow ')+a.name+'’s portrait',{hours:0,group:'Double exposures',hint:'Replaces the current loan. +1 '+a.trait+' and +1 '+cast[prior].trait+'. '+a.wants[prior][0]+'.'},()=>{
       const off=f.loan===i
       f.loan=off?null:i
       c.log(off?'The projector winds down.':a.wants[prior][1]+'\n\nYou step into the beam. For a few seconds you can see the outline of your own skeleton on the sheet.')
     })
   })
 }else{
   const tail=strip.at(-1)
   cast.forEach((a,i)=>{
     if(gifts[i]!==null||strip.includes(i)||tail!==undefined&&i%2===tail%2)return
     add('face'+i,'Splice '+a.name+' · '+a.role,{hours:0,group:'Cutting table',hint:tail===undefined?'Holds the right to '+a.gift+'.':describe(tail,i)},()=>{
       strip.push(i);c.log(a.line+'\n\n'+a.name+' can '+a.gift+'.')
     })
   })
   if(strip.length&&! (strip.length%2))add('screen','Screen this loop for good',{hours:2,hint:'Permanent. Bind these '+strip.length+' portraits, freeing the rest for other loops.'},()=>{
     loops.push(strip.slice())
     for(const [from,to] of cells(strip)){
       gifts[to]=from
       const [title,text]=cast[to].wants[from]
       c.log(title+'\n'+text)
     }
     strip.length=0
     if(gifts.every(x=>x!==null)){
       c.xp('heart',3);c.mark('free','Ended compulsory movement at the Municipal Knee')
       c.log('The celluloid snaps. For half a minute there is no movement in the whole house. Then an usherette, earning eightpence an hour plus tips, stretches out a foot and scratches the back of her left leg. Her stocking tears.\n\nThe machine fails to charge her. The whole room rises.')
     }
   })
   if(strip.length)add('unsplice','Remove last portrait',{hours:0},()=>{
     c.log('You hang '+cast[strip.pop()].name+' back on the line.')
   })
 }
 add('foyer','Return to the station',{hours:0,group:'Travel'},()=>{c.move('chromeKnee');c.log('Outside the cinema the ushers are sitting on a row of upturned buckets eating peas.')})
}
export function bonuses(c){
 const i=c.f.loan
 if(i!=null)return {[cast[i].trait]:1,[cast[c.f.gifts[i]].trait]:1}
}

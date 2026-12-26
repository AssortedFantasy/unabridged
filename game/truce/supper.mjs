// The six neighbours are a mechanical part of the treaty. Ministers sharing
// a dish open supply bases. Two mothers can witness one another's charters.
// A foreign mother's vote follows the terms of the live draft.
export const supper=()=>({chairs:[0,1,2,3,4,5],dined:false,toast:-1,stories:[]})
const people=['Siv','Petrel','Dal','Noy','Pella','Gant']
const names=['Bit','Comb','Shoe']
const homes=[0,1,4]
const goal=['Bit free, or Bow at Bit without Well passage','Comb free, or Kite at Comb without the marshal’s staff','Shoe free, or Well at Shoe with Kite passage']
const links=f=>f.chairs.map((a,i)=>[a,f.chairs[(i+1)%6]].sort((x,y)=>x-y))
const promised=(d,k)=>d.map[homes[k]]===3||
  d.map[homes[k]]===k&&[!d.pass[2],d.marshal!==1,d.pass[1]][k]
export function invited(f,k,d){
  if(!f.dined)return 0
  return links(f).filter(([a,b])=>a===k&&b>=3&&b-3!==k&&promised(d,b-3)).length
}
export const neighbour=(f,a,b)=>f.dined&&links(f).some(pair=>pair.includes(a)&&pair.includes(b))
function effect(f,a,b){
  if(b<3)return 'Share campaign supply bases.'
  if(a>=3)return 'Obtain charters at '+names[a-3]+' and '+names[b-3]+'.'
  if(b-3===a)return 'Home table. No foreign witness.'
  return people[a]+' +1 if '+goal[b-3]+'. '+(promised(f.d,b-3)?'Met.':'Unmet.')
}
// Each pair tells a different part of the night the mare first stirred.
const memories={
  '01':'Siv seizes Petrel’s wrist. A little brown mark on the inside. “So you did catch him.” Her son jumped from the flying ship a mile above Bell. The admiral carries the imprint of his heel.',
  '02':'Siv and Dal eat the soup from opposite ends of the same loaf. The last time the mare moved they sat just so on the curb, the young prince laid between them until his mother could remember how to breathe.',
  '03':'“Have you talked to him?” Noy asks the queen. “Have you asked him why he jumped?”\n\n“I know why,” says Siv. “I sent him up there to do it.”',
  '04':'Pella threads a hair through the little hole in Siv’s ear. Seven hundred years ago, when the mare came down to earth, that was how the cavalry gave back the horses they had requisitioned. The queen is very still.',
  '05':'Gant takes the queen’s hand to the inside of her own wrist. “Take my pulse. Now the table’s.” The two women hold the silence until the third beat comes, quick and small and far away.',
  '12':'Petrel takes a dried eel from his sleeve and pushes it through a finger ring without touching the sides. A good imitation of Dal diving through the broken ice after the boy. Dal laughs so hard he has to go outside.',
  '13':'Noy remembers the date of the accident by a farrier’s bill. Sixteen broken shoes, all left forefeet, on the same day. Petrel begs her to keep the bill. It might get him back his command.',
  '14':'Pella and Petrel spread out the torn sleeve of a child’s uniform. No hole for a thumb. “It was made to fit over something,” she says. “And what do soldiers wear on their hands?”',
  '15':'Gant makes the admiral describe the clouds he saw from above. She draws a pair of long ears on his napkin and a blunt white nose, as though she can see with the tip of her knife.',
  '23':'Dal picks a sharp white grain from the salt and shows it to Noy. “From under your horses’ feet. The lake rose that far.” Noy knows exactly how many steps that would be.',
  '24':'Pella asks if it hurt, cutting the boy free of his lines. Dal shows her the palms of his hands. Her knots are there in reverse, even the little one she ties for luck.',
  '25':'Gant and Dal remember a fourth shape under the ice beside the three sisters. A little girl, walking upside down on the underside of the world. Making a sound like someone trying to whistle.',
  '34':'Noy admits she taught the boy to jump from a moving horse. Pella taught him how to fold a sail. “We thought he would want to see the ground,” Pella says. “We didn’t know the ground would come up to meet him.”',
  '35':'Gant and Noy count out two sets of teeth with the cherry stones. The little teeth have a pale groove you can feel under your thumb. Milk teeth. From a horse that has never yet eaten.',
  '45':'Gant puts a finger through a hole in Pella’s sleeve. “Just here. You had hold of me just here, pulling me out of the lake. I never knew your name. I have been looking for you at every funeral.”'
}
const pair=([a,b])=>people[a]+' and '+people[b]
export function tableText(f){
  const chairs=f.chairs.map(i=>people[i]).join(' → ')+' → Siv'
  return [
    chairs,
    f.dined?'The places are fixed. Hear what happened on the night the mare first stirred.':'Serve once. Adjacent ministers share supply bases. Two adjacent mothers secure both town charters. Beside a foreign minister a mother may add one vote point.',
    links(f).map(([a,b])=>pair([a,b])+' · '+effect(f,a,b)).join('\n'),
    f.toast<0?'':memories[links(f)[f.toast].join('')]
  ].filter(Boolean).join('\n\n')
}
export function supperActions(c,add,scores){
  const f=c.f
  const a=(id,label,hint,fn,hours=0)=>add(id,label,{hours,hint,group:'The printer’s supper'},fn)
  if(!f.dined){
    for(let j=1;j<5;j++){
      const chairs=f.chairs.slice()
      ;[chairs[j],chairs[j+1]]=[chairs[j+1],chairs[j]]
      a('swap'+j,'Swap '+pair([chairs[j],chairs[j+1]]),scores({...f,chairs,dined:true}),()=>{
        f.chairs=chairs;c.log('You turn over two name cards. '+scores({...f,dined:true}))
      })
    }
    a('serve','Serve the six dishes','Permanent seating. Current draft · '+scores({...f,dined:true}),()=>{
      f.dined=true
      for(const [x,y] of links(f))if(x>=3){f.charter[homes[x-3]]=true;f.charter[homes[y-3]]=true}
      c.log('The printer wheels in six cauldrons on a low iron frame. Each dish has exactly two spoons. “Politics,” he says, “is the art of not letting the person on the other end go hungry.”\n\n'+scores(f))
    },2)
    return
  }
  for(const [i,xy] of links(f).entries())a('dish'+i,'Hear '+pair(xy)+(f.stories.includes(i)?' · heard':''),effect(f,...xy),()=>{
    f.toast=i;c.log(memories[xy.join('')])
    if(!f.stories.includes(i)){
      f.stories.push(i)
      if(f.stories.length===6){
        c.mark('supper','Heard six accounts of the night the mare stirred')
        c.log('A boy in a soldier’s coat climbed as high as the kites could carry him and jumped. The mare lifted herself to catch him. You draw the path of his fall on the table and, just beside it, a way up. You may send two forced marches on one beat.')
      }
    }
  })
}

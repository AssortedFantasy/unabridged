import {home,cloth} from './common.mjs'
import {menu,back} from './growing.mjs'
// The tablecloth is the nine-square quilt. Keep only a walk and a best
// attendance. Reconstructing the party from the walk makes undo lossless.
// Short route even without a promise or a colour match: 147458963258741.
const folk=[
 ['Queen',5,'a letter officially inviting her','The bottle is so much bigger than you remember it. You can see a tiny shoal of black fish swimming about in the syrup.','She puts her yellow crown at a slight angle. “I should be delighted.”'],
 ['Wolf',6,'a bone from the wedding feast','It is asleep with its paws stretched out from the cuff of a sock. It smells unmistakably of your feet.','It sits up and shakes hands very smartly.'],
 ['Ambassador',0,'credentials from the Crown','He snaps his two wooden legs together and squints into the distance. You can see the line of starch on his collar.','He springs on to the hem of your coat.'],
 ['Ghost',2,'a passport good on both sides','The little square of white linen keeps twitching. The dead are having a game of hide and seek.','With a tiny “boo” it materialises in your pocket.'],
 ['Judge',1,'somebody to guard the court','A snail comes down the wall in a large woolly wig. “Is the case of the missing parent still before the court?”','She adjourns the matter for a hundred years or until next Sunday, whichever is sooner.'],
 ['Postman',7,'a ride over the mountains','The postman has tied an old piece of knotted string round his middle in case the letter box takes him too.','He packs you three envelopes to eat on the way.'],
 ['Brides',8,'a witness who can sign her name','The two ladies live in a matchbox side by side with their elbows in each other’s ribs. One is fast asleep. The other is reading aloud.','They put the book away with a stray hair to mark their place.'],
 ['Dragon',3,'somebody who can get inside the tail','The ancient dragon lives in a wilderness of crumbs. A little voice deep down inside it asks if anyone would mind passing in a cup of tea.','The tail gives one tentative wag and knocks over a monumental pepper mill.'],
 ['Teacher',4,'permission to let the pupils go early','The chalk moves on the board by itself. You know the answer. You’ve known it since before the little country was founded.','The whole school is dismissed with a very small scraping of chairs.']
]
const brief='You’ve come home to find the quilt spread over the kitchen table. You lift a corner and fall a very long way. Someone has set out nine places for supper. “Please fetch the guests,” says a tiny voice that might once have been yours.'
const known=(f,i)=>f.words[i]===2||f.quilt[i].h===f.quilt[folk[i][1]].h
function joined(f,path){
  const list=[]
  for(const [j,i] of path.entries())if(!list.includes(i)&&(known(f,i)||path.slice(0,j).includes(folk[i][1])))list.push(i)
  return list
}
export function countryScene(c){
  const f=c.f,p=f.road,i=p.at(-1),m=f.quilt[i],who=joined(f,p)
  if(f.plan)return folk.map(([n,t,a],j)=>(j+1)+' · '+n+' · '+(who.includes(j)?'coming':known(f,j)?'ready now':'visit '+(t+1)+' first for '+a)).join('\n')+
    '\n\nA guest comes when you step on their square after visiting the listed number. They’ll come at once if their colours match or you kept their childhood promise. Return to square 1 with at least six guests in 14 steps. Rehearse freely.'
  const map=[0,3,6].map(k=>[k,k+1,k+2].map(j=>(i===j?'→':'')+(j+1)+' '+folk[j][0]+(who.includes(j)?' ✓':'')).join(' · ')).join('\n')
  return (p.length===1?brief+'\n\n':'')+'Under the table · '+(15-p.length)+' steps left · '+who.length+'/9 guests\n'+map+'\n\n'+(i+1)+' · '+cloth[m.h]+' · '+m.t+(m.m?' · “'+m.m+'”':'')+
    '\n'+folk[i][3]+'\n'+(who.includes(i)?folk[i][4]:'Needs '+folk[i][2]+'. Go to '+(folk[i][1]+1)+' and come back.')+
    '\n\nBring six or more guests back to 1. Read the guest list to plan the walk.'
}
export function countryActions(c,add){
  const f=c.f
  if(c.at!==home)return
  if(!f.page)menu(c,add,'country','Look under the kitchen table','Visit the country built during the Long Sundays. Best supper · '+f.best+'/9.')
  if(f.page!=='country')return
  if(f.plan)return add('roll','Put away the guest list',{hours:0},()=>{f.plan=false;c.log('You slip the roll into your pocket.')})
  back(c,add)
  const p=f.road,i=p.at(-1),t=joined(f,p)
  if(i===0&&t.length>=6)add('banquet','Sit down with '+t.length+' guests',{hint:'Keep your highest attendance. First supper earns the children’s crown. Try again for all nine.'},()=>{
    if(!f.best){c.give('cradleCrown');c.mark('guests','A sovereign under the table')}
    if(t.length===9&&f.best<9){
      c.give('cradleSpoon');c.mark('nation','All the citizens of a little country')
    }
    f.best=Math.max(f.best,t.length)
    f.page='';f.road=[0]
    c.log('They let you preside. '+(t.length===9?'There are two of you left standing when the last seat is taken. You sit on the floor together, the person who raised those children and the person who wondered if you could.':'Someone asks you to tell them about the big country. You tell them it was just like this one, only the people were so very tall.')+'\n\nWhen you wake up you have a yellow curl of peel in your hand.')
  })
  if(p.length<15)for(const j of [i-3,i-1,i+1,i+3]){
    if(j<0||j>8||Math.abs(i%3-j%3)>1)continue
    const g=joined(f,[...p,j])
    add('visit'+(j+1),'Walk to '+(j+1)+' · '+folk[j][0],{group:'Tablecloth',hours:0,hint:t.includes(j)?'Already coming.':g.includes(j)?'Will join you.':'Visit '+(folk[j][1]+1)+' first.'},()=>{
      p.push(j);c.log(g.length>t.length?folk[j][4]:'You cross a seam in the quilt.')
    })
  }
  add('roll','Read the guest list',{hours:0,hint:'Check all nine requirements.'},()=>{f.plan=true;c.log('The letters are so small you have to close one eye.')})
  if(p.length>1){
    add('reverse','Undo one step',{hours:0},()=>{p.pop();c.log('You cross back over the seam.')})
    add('begin','Restart the walk',{hours:0},()=>{f.road=[0];c.log('The tablecloth billows up under your feet.')})
  }
}

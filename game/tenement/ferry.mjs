// Read-only public bridge. Each call completed here adds a passenger service
// back at port. Only the numbered run book is needed, no dependency on port.
import {name,ids,choose,back,shape,addTin} from './house.mjs'
const calls=[
 ['Olan and Arra','lift','company','The old man is practising how to be a grandfather. Arra is practising how to get a grandfather to put his hand in his pocket.',
   'She has a field glass for him. Everywhere he looks it brings his granddaughter back to exactly the distance he is comfortable with.',
   'An apology is long overdue for the lost day on the berths. Arra would like somebody else to hear it in case he gets lost again on the way home.',
   'Olan shows Arra the old way of lifting a person in a basket. You have to trust each other enough to keep still.','A free sidecar on the night ferry.'],
 ['The rope makers','quiet','sun','Six men who are used to walking backwards have come up the stairs that way.',
   'They have brought a cut length of the old rope that broke under the sparrow. Each wants to take home one strand.',
   'The workmen want to know who put the men on the hoist without explaining the danger. They have a long meeting ahead.',
   'Tess hangs the last lengths over the rail to dry. You can see where the twist has been drawn thin. A child goes running next door for a length of good new line.','Free passage between Far Berths and Song House on the night ferry.'],
 ['Mery','trade','water','Mery’s coat smells of the sea. She has a pocketful of little notes, all beginning “I should like the council to know”.',
   'The first thing an elected representative has to learn is where to buy some good strong ink.',
   'She was promised a hearing after a year as the town’s guest. She’ll spend that year making herself known.',
   'Mery makes a list of all the places where a door opens onto water. The boy who turns the well handle for his mother is the first to find himself on the new plan.','Free passage between the Eight Doors and Four Benches.'],
 ['The mother of the girl','meals','quiet','A little girl with a mop of dry copper hair, half asleep on her mother’s knee. Her mother might be asleep herself but for the rolling of her eyes.',
   'The inside room has worked so well the girl sleeps every afternoon. Her mother would like some of that peace for herself.',
   'At the Eight Doors the cloth across the cupboard kept out the light but let in all the noise.',
   'Somebody brings up a box of old wool for stuffing. An hour later the mother is sound asleep. Her daughter goes up and down collecting the cast-off buttons in a tin.','Free passage between Rope Kitchen and Saint Even’s.']
]
export const ferryInit=()=>({caller:-1,dinner:-1,hosted:[]})
const book=c=>c.state.flags.port?.runBook||[]
export const dinnerNeed=(f,i)=>f.caller>=0&&f.dinner===i?calls[f.caller].slice(1,3):[]
export function ferryMenu(c,add){
  if(c.done('port:skyway'))add('well','Ride to the Eight Doors',{hint:'One hour to Weighwater.'},()=>{
    c.move('portHouse');c.log('A cold little rain begins as you pass the lip of the well. A woman is there with a basket of towels.')
  })
  if(book(c).length>c.f.hosted.length)choose(c,add,'party','Visitors from the night ferry','party','Host people from Weighwater to open up their route.')
}
export function partyView(c){
  const f=c.f
  if(f.caller<0)return 'The passengers from the wells of Weighwater have asked to come to supper. Take one group at a time. Give a family everything they need, including the visitors’ requests, to change the route back in the city.'
  const [n,k,g,start,yes,no,,benefit]=calls[f.caller]
  return n+' · '+start+' '+(book(c)[f.caller]?.ok?yes:no)+'\n\nNeeds '+k+' and '+g+'. '+benefit+(f.dinner>=0?' At supper with '+name(f.dinner)+'.':'')
}
export function party(c,add){
  const f=c.f
  if(f.caller<0){
    for(let i=0;i<book(c).length;i++){
      if(f.hosted.includes(i))continue
      choose(c,add,'caller'+i,calls[i][0],'party',calls[i][7],()=>{f.caller=i})
    }
  }else{
    for(const i of ids){
      if(f.dinner===i)continue
      const missing=shape(Object.create(c,{f:{value:{...f,dinner:i}}}),i).miss
      choose(c,add,'host'+i,'Set places with '+name(i),'table',missing.length?'Need '+missing.join(', ')+'.':'Ready.',()=>{f.dinner=i},'Supper hosts')
    }
    choose(c,add,'cancelcaller','Change visitors','party','Clear the invitation.',()=>{f.caller=-1;f.dinner=-1})
  }
  back(c,add)
}
export function partyEnd(c,r){
  const f=c.f
  if(f.dinner<0||r[f.dinner].miss.length)return
  const i=f.caller
  f.hosted.push(i);addTin(f,4)
  c.log(calls[i][6]+' The visitors leave 4 tin. '+calls[i][7])
  f.caller=-1;f.dinner=-1
  if(f.hosted.length===4){c.mark('host','Gave a place to every night ferry party');f.commons.push('company')}
}

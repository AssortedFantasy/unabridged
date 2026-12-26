// A duet at the Fox and Firkin. Each order is heard by the green rank a
// beat late, or two beats late on a distant field. A rim shot moves Reed
// alone. If a boot comes down on a mine the little army starts over.
const fields=[
 ['The foot of the bed',4,3,[],[],1,4,'Two tin cups. Reed marches on one side of the counter and Wren, listening for the echo, on the other. “A pace apart at the end, if you please.”'],
 ['The gaps in the grain',6,5,[1,4],[1,4],1,5,'They empty a sack of barley down the middle of the table. “Skip the shells. Both of us.”'],
 ['The split file',7,5,[2,6],[2,6],1,6,'The men on the green side are carrying their wounded. The rim of the drum makes a sound too high for them to hear. Reed can go on alone.'],
 ['The shelf above the hearth',8,6,[1,5,7],[1,5],2,8,'You put Wren on the shelf, high above the bar. A signal takes two beats to reach the shelf. The serving girl puts a hand under the last man in case he falls.'],
 ['Seven years in a room',10,8,[2,5,8],[1,4,7],2,9,'The two armies are down to one file each. Reed tells you that where the footprints meet you will see the shape of the man in whom they lived.']
]
const cmds={pace:[1,1,'One pace'],stride:[2,2,'Leap two'],rim:[1,0,'Tap the rim · Reed alone'],silence:[0,0,'Hold the beat'],turn:[-1,-1,'Step back']}
function trial(n){
 const [,, ,,,delay]=fields[n]
 return {n,r:0,g:0,q:Array(delay).fill(0),t:0}
}
export function predict(d,key){
 const [,R,G,badR,badG,,limit]=fields[d.n], [move,echo]=cmds[key]
 const r=d.r+move,g=d.g+d.q[0]
 const win=r===R&&g===G
 const loss=r<0||r>R||g<0||g>G?'Off the end':badR.includes(r)?'Reed hits a shell':badG.includes(g)?'Wren hits a shell':!win&&d.t+1>=limit?'Out of beats':''
 return {win,loss,next:{n:d.n,r,g,q:[...d.q.slice(1),echo],t:d.t+1}}
}
const echoName=k=>({0:'hold',1:'pace',2:'leap','-1':'back'})[k]
export function drillScene(c){
 const d=c.f.drums
 if(!d||c.at!=='inn'||c.f.door!=='inn')return
 const [title,R,G,badR,badG,,limit]=fields[d.n]
 const lane=(title,y,goal,bad)=>title+' '+y+' → '+goal+(bad.length?' · shells at '+bad.join(', '):'')
 return title+' · '+(limit-d.t)+' beats left.\n'+lane('Reed',d.r,R,badR)+'\n'+lane('Wren',d.g,G,badG)+'\nWren hears '+d.q.map(echoName).join(' then ')+'. Reach both numbers on the same beat.'
}
function more(c){
 if(c.done('key:ride'))return 'Inside your chest the musicians join in. The first notes are horribly loud and then, as you get used to them, as quiet as thought.'
 if(c.done('key:house'))return 'A mouse at the window stands on its hind legs. On its back sits a very small officer, powdered in stone dust, with an invitation from the village.'
 if(c.done('key:wake'))return 'The men from the kitchen come up with their aprons still on. The cook recognises a particular set of the shoulders and the whole room stands up.'
 if(c.state.bag.knSteel)return 'Long Petal slides a little way out of its scabbard. In the blade you can see a room under the eaves. Someone is lifting a floorboard.'
 return 'Upstairs a blade taps out the same measure against a door.'
}
export function rehearsal(c,add){
 const f=c.f,group='The two drums',d=f.drums
 if(f.concert){
   if(!f.signature)add('signpim','Read the name on the drumhead',{group,hours:0},()=>{
     f.signature=true;c.log('The signature has been made with a thousand separate pinpricks. Each man must have known where he stood to the nearest hair.\n\n'+(c.done('key:homeward')?'A bee is darning a tear in the skin. You recognise the little stitch that closed the wound. She has left just enough room for one more name.':'Wren wets her finger and holds it behind the skin. By the light of the fire the name comes out in little stars on her hand. Pim.'))
   })
   if(!f.kept){
     add('redcoat','Leave Pim’s name to the captains',{group,hours:1,hint:'Reed lends his campaign drum. Guide the walking inn with an extra meal.'},()=>{
       f.kept='them';c.give('lastMarch');c.log('The name is a small thing to give them. It takes the rest of the evening to get it downstairs.')
     })
     add('yellowcoat','Ask them to play you out as Sir Pim',{group,hours:1,hint:'The rhythm goes into your hands. Begin every crossing with another ink.'},()=>{
       f.kept='you';c.log('Every door on the green opens. The people see you go by, both hands swinging, and for a second recognise a man they could have sworn was dead.')
     })
   }
   return
 }
 if(!d){
   add('drums','Practise the last march',{group,hours:0,hint:'Lead both captains in the same beat. A little puzzle in five movements.'},()=>{
     f.drums=trial(f.nextDrum||0)
     c.log(fields[f.drums.n][7]+'\n\nReed hears the order at once. Wren hears it later. The rim sounds like silence to Wren. Leap over shells. You can always start a movement again.')
   })
   return
 }
 for(const [k,[,,label]] of Object.entries(cmds)){
   const {win,loss,next}=predict(d,k)
   add('beat'+k,label,{group,hours:0,hint:'Reed → '+next.r+', Wren → '+next.g+' · sends '+echoName(next.q.at(-1))+(loss?' · '+loss:'')},()=>{
     if(loss){c.log(loss+'. Two fists go down on the skins. Start the movement again.');f.drums=trial(d.n)}
     else if(!win)f.drums=next
     else if(d.n+1<fields.length){
       f.nextDrum=d.n+1;f.drums=trial(f.nextDrum);c.log('Two heels come down together.\n\n'+fields[f.nextDrum][7])
     }else{
       f.drums=null;f.concert=true;c.mark('drums','A man made of footsteps')
       c.log('The last echo dies away. There on the counter in the spilled flour is the impression of a man lying on his side, knees up, with one hand under his cheek.\n\n'+more(c))
     }
   })
 }
 add('rewind','Start this movement again',{group,hours:0},()=>{f.drums=trial(d.n)})
 add('down','Lay down the sticks',{group,hours:0},()=>{f.drums=null})
}
export {trial}

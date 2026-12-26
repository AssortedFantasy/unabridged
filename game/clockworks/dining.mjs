// Six observations from a single evening, then counterfactual seatings.
// The facing tests are independent of seating goals. Every pair has a voice.
import {guests as people,lessonView,teachHand} from './guest.mjs'
const notes=[
  'Joiner. Mina’s father. He is holding one arm so perfectly still that a fly has settled on his thumb.',
  'Apprentice. Looks about ten years old. Works an invisible lever under the table every time anyone speaks.',
  'Down from the city to buy furniture. Has brought money in a stocking with a rather good blue toe.',
  'The singer in the next room. Has come to collect the wages of the other musicians. The money is ten weeks late.',
  'Cook. Hid a little warm egg in the spoon drawer before anybody came in.',
  'Brought the furniture up the hill. At his feet a great black box with a crank on the side.'
]
const accounts={
  '01':'Clee: “You sit here, lad. If he puts his stocking down again, kick me.” Nim turns his empty hands over. He’s sitting on his feet to keep them warm.',
  '02':'Bas tries to put his stocking in the joiner’s good hand. Clee says there are only five chairs left for sale. The sixth is for a girl around the corner who needs somewhere to sit to put her boots on.',
  '03':'Viola begins a tune by tapping the rim of her plate with a spoon. Clee answers her with the hard end of his wrist. For a moment they are both about twelve.',
  '04':'“Who bought it?” the cook asks him. “Someone from the pit. Used to be on the morning shift. Said he’d taken a fancy to making chairs.” She takes the cork out of the vinegar with her teeth.',
  '05':'“I owe you a great deal,” says the man who built the chairs. “Yes,” says the man who carried them. “Sixpence a stair.” Neither can stop laughing.',
  '12':'Bas reaches over and straightens Nim’s collar. The child goes so still that for a moment you can see right through him to the back of the chair.',
  '13':'“D’you play for funerals?” asks Nim. “Weddings. Baptisms. The military.” “Do you know that bit just before they put the lid down?” Viola says she does. He hums softly into her ear to make sure.',
  '14':'The cook mends a tear in the apprentice’s sleeve without looking once at the cloth. A needle hangs from the thread. He holds his arm out for a long time after she finishes.',
  '15':'The boy puts his hand in the porter’s. They bend their thumbs in exactly the same way. “You see?” says the boy. “It’s happening to me already.”',
  '23':'The furniture dealer gives the singer a sum on the back of a menu. She takes her wages away from the gross and then does the whole calculation again. “Six chairs for that? Do they play the fiddle?”',
  '24':'“That’s a forest egg,” says Bas. “Worth its weight in gold.” Martha gives him another one to weigh. While he is occupied she takes two ginger biscuits out of his coat.',
  '25':'“A fine strong lad like you,” says Bas, “could come by a pension just by turning that handle.” The porter puts his hat over the crank.',
  '34':'Martha knows the second verse, the one about the river. The two women sing it in different keys, softly enough that no one need mind.',
  '35':'“Try a scale for me?” The porter walks two fingers up a little flight of steps on the cloth. The singer puts her ear right down to hear.',
  '45':'“Your little girl left her scarf.” Martha winds a long strip of blue wool round the porter’s neck. A few strands catch in the polished teeth of the box.'
}
export const chapters=[
  {name:'The bill of sale',clue:'Reconstruct the dinner as it was. The place cards have been torn up. Listen across the table for their positions.',
    test:a=>a==='012345',
    result:'The guests begin to eat. Clee can’t lift his left hand. On the stroke of nine it opens the little black box at the porter’s feet. The arm on the crank inside is a perfect copy of his. Every one of the six chairs tucks itself a little closer to the table.'},
  {name:'Pass the egg',clue:'In this version let the cook get the egg out through the window. Martha needs seat 1, with Nim immediately after her and the porter after him. Bas must be opposite Nim. Sit Clee immediately before Bas to block his view.',
    test:a=>a.startsWith('415')&&a[4]==='2'&&a[3]==='0',
    result:'Nim cups the warm egg in his hands. The porter cups Nim’s. Between them they push it through the open window to a little girl standing on a chair outside. For the first time you see the size of the bird under the house when she was new.'},
  {name:'Hear the crank',clue:'Put Viola in the quiet seat at 4. The porter must be beside her and across from Clee. Put the boy by the porter, the cook by the singer, and Bas in sight of the singer across the table.',
    test:a=>a[3]==='3'&&a[0]==='2'&&next(a,3,5)&&faces(a,5,0)&&next(a,5,1)&&next(a,4,3),
    result:'Viola raises a hand. The musicians in the next room stop. Underneath the voices you can hear the sound of someone turning pages. It is the copy in the box. It is trying to read the contract.'},
  {name:'The walkout',clue:'Let all three workers on the east side leave at once. Put Nim, Viola and Clee in seats 1–3, in any order. The porter needs the door at 6. Bas must face Clee. Martha must sit next to Bas and across from Viola. The boy needs a hand on the buyer’s sleeve.',
    test:a=>[...'013'].every(v=>a.indexOf(v)<3)&&a[5]==='5'&&faces(a,0,2)&&next(a,4,2)&&faces(a,4,3)&&next(a,1,2),
    result:'One after another they get up. The chairs come with them. In every seat a copy of Clee is gripping the upholstery pins as hard as it can. “For heaven’s sake,” says the cook. “If six of you want dinner, say so.”'}
]
const fragments=[
  'The joiner gets the good light at the window. Seat 1.',
  'The apprentice sits immediately after the joiner in counting order.',
  'The buyer sits two numbers after the joiner. Count on from 6 to 1.',
  'The singer can see the joiner’s face directly across the table.',
  'The cook sits between the singer and the porter.',
  'The porter needs the door at 6 to rest his bad leg outside.'
]
function next(a,i,j){return [1,5].includes(Math.abs(a.indexOf(i)-a.indexOf(j)))}
function faces(a,i,j){return Math.abs(a.indexOf(i)-a.indexOf(j))===3}
const order=h=>[...h.chairs].map((v,i)=>(i+1)+' '+people[v]).join(' · ')
const facing=(a,i)=>[a[i],a[i+3]].sort().join('')
export function diningView(c){
  const h=c.f.hen,t=chapters[h.table||0]
  if(!h.chairs)return 'In the great eye of the bird six guests sit silently at a round table. Their chairs have long pins for legs. Three times a minute they all try to stand up.'
  if(h.page==='teaching')return lessonView(h)
  if(h.page==='faces')return people.map((v,i)=>v+' · '+notes[i]).join('\n\n')
  if(h.page==='slips')return 'From the place cards\n\n'+fragments.filter((x,i)=>h.found.includes(i)).join('\n')+'\n\n'+h.heard.length+' of fifteen conversations overheard.'
  if(h.page==='memory')return accounts[h.pair]+'\n\n'+[...h.pair].map(v=>fragments[v]).join('\n')
  return [(t?t.name:'Dinner is served')+' · '+order(h),
    'Next to 6 is 1. Seats 1–3 face 4–6 in order.',
    t?.clue||'A seventh chair has pulled itself up to the table. The creature in it has two thumbs and half a finger. It would like a place of its own.',
    h.first>=0?'Swap '+people[h.chairs[h.first]]+' with whom?':'Choose two guests to exchange their seats.',
    t?.test(h.chairs)?'A chair scrapes. Let the dinner play.':''
  ].join('\n')
}
export function dining(c,add){
  const h=c.f.hen
  const act=(id,label,fn,hint='',disabled='',hours=0,group='The table')=>add('dine'+id,label,{group,hours,hint,disabled},fn)
  if(!h.chairs){
    act('start','Step inside the reflection',()=>{
      Object.assign(h,{chairs:'251430',found:[],heard:[],table:0,first:-1,page:'table'})
      c.log('A chair turns to face you. You put your hand on it and it goes where you push. Suse gets behind the next one. “This is just before it happened.”')
    })
    return
  }
  if(h.page==='teaching')return teachHand(c,act,add)
  if(h.page!=='table'){
    act('back','Return to the guests',()=>{h.page='table';c.log('Six voices subside to a low murmur.')})
    return
  }
  const a=h.chairs,t=chapters[h.table]
  if(!t)teachHand(c,act,add)
  if(t)act('play','Let the dinner play',()=>{
    h.first=-1;h.table++;c.xp('heart',1);c.log(t.result)
    if(h.table===4){c.mark('supper','Made room for the seventh guest');c.give('clockworksSeat')}
  },t.clue,!t.test(a)?'Change the seating.':'',1)
  for(let i=0;i<6;i++)act('seat'+(i+1),(h.first===i?'Cancel · ':'')+(i+1)+' '+people[a[i]],()=>{
    if(h.first===-1){h.first=i;c.log('The chair wheels out a little way.')}
    else{
      const l=[...a]
      ;[l[i],l[h.first]]=[l[h.first],l[i]]
      h.chairs=l.join('');h.first=-1;c.log(order(h)+'.')
    }
  },notes[a[i]],'',0,'Seating')
  for(let i=0;i<3;i++){
    const pair=facing(a,i)
    act('hear'+(i+1),(h.heard.includes(pair)?'Again · ':'Listen · ')+people[a[i]]+' and '+people[a[i+3]],()=>{
      h.page='memory';h.pair=pair
      for(const k of pair)if(!h.found.includes(Number(k)))h.found.push(Number(k))
      if(!h.heard.includes(pair)){
        h.heard.push(pair)
        if(h.heard.length===15){c.mark('ear','Heard every pair at table');c.give('clockworksEar')}
      }
      c.log('You take two torn slips of paper out of the centrepiece.')
    },'Hear a conversation and read both place cards.','',0,'Voices')
  }
  act('faces','Look at the company',()=>{h.page='faces';c.log('A lamp rises over the cloth.')})
  if(h.found.length)act('slips','Compare the place cards · '+h.found.length+'/6',()=>{h.page='slips';c.log('A blue china vase keeps the papers from blowing away.')})
}

import {coords,directions,slide} from './folds.mjs'
// Six addresses printed on the City Boy’s sheet, each with three separate
// buildings. Entries in linen.town are either null or three signed drains.
// Rehousing changes procession links. Past walks remain part of the record.
export const wards=[
  {
    title:'Sardine Row',god:'night',people:['Fish School','Ice Room','Molly’s'],
    start:[7,23,21],bay:0,hill:12,wall:[11,18,9],limit:8,
    story:'At the door of a little blue school a man with a long stick is showing the children where to stand in the event of an earthquake. His stick goes straight through the ground. Underneath, you can just see your own hand.',
    kept:'The schoolmaster lets go the stick. “When you do the next one,” he shouts up, “we’d like some other children.” He holds out a handful of very small school caps.'
  },
  {
    title:'Avenue of Wings',god:'wing',people:['Goose Yard','Kite Loft','Bell Tent'],
    start:[10,18,1],bay:23,hill:21,wall:[3,24,8,6],heavy:0,limit:9,
    story:'Under the shadow of a wing somebody has laid out all the eggs in order of age. The whole street leans to one side. “Don’t make a sudden movement,” says Lem. “You’ll have a hundred geese imprinted on you.”',
    kept:'Three hundred feet touch ground without a single egg being lost. In the steam on the window of the loft a child has drawn a goose wearing a pair of trousers.'
  },
  {
    title:'The Red End',god:'coal',people:['Enamel Works','Hot Baths','Fire Station'],
    start:[2,1,7],bay:23,hill:4,wall:[24,11,3,12],glue:[9,13,19],limit:10,
    story:'The men on the baths committee have been heating one tub for the last forty years. To step into it you must first be elected to the committee, a process which takes rather longer.',
    kept:'The man in the water stands up. His broad white behind is, for a few moments, the loveliest thing in all creation. “Look at that,” says Lem. “A day off.”'
  },
  {
    title:'Neck of the Ox',god:'ox',people:['Stock Pen','Scale House','Stable'],
    start:[4,6,10],bay:7,hill:18,wall:[16,19,8],shut:[[5,11],[14,22]],limit:12,
    story:'Something large moves under the sheet. “Only his pulse,” Lem says. At each beat the white gates go up and the red gates come down. The cattle have learned to wait for the sound.',
    kept:'On the first night the stable is quiet. The oxen stand side by side looking into the dark where they expect to see great doors moving. Their jaws, after a while, take up the beat.'
  },
  {
    title:'Threadneedle',god:'ear',people:['Linseed Mill','Echo Court','Cot House'],
    start:[19,4,16],bay:15,hill:0,wall:[24,18,2,9,11],heavy:0,glue:[10,8],limit:13,
    story:'A sheet within the sheet. You lift the corner of a pillowcase. At the bottom of it a still smaller pair of people have lifted the corner of a pillowcase. “Don’t bother them,” says Lem. “They’ll be years at it.”',
    kept:'A whole generation of underlinen has come ashore with the mill. Lem hangs the smallest piece from one ear. You can see the tiny clip marks where they saved it from going over.'
  },
  {
    title:'The Married Quarter',god:'coin',people:['Lace Market','Pledge Bank','Bridal Chamber'],
    start:[2,20,0],bay:23,hill:11,wall:[24,18,21,10],heavy:0,glue:[5,3],shut:[[9,12],[15,22]],limit:14,
    story:'On a bed of enormous proportions two people have just been married. At the corners of the sheet sit four women in black with their shoes off, each holding one of the legs. It is going to take some doing to get the bed out.',
    kept:'A boy with a silver rattle comes running out of the chamber. On the handle somebody has made a notch for each day of the marriage. Somehow in the time it took you to do that, more than a year has gone by.'
  }
]
export const laundry={
  shLaundry:{name:'The Back Wash',links:['shFaces'],desc:'Six flats of damask run out over the yard. The clothes poles are as tall as houses. Under a tap stands a woman with her skirts tucked up, holding out her hand for the first drop of water.'},
  shLining:{name:'The Second City',links:[],desc:'Here the horizon follows the hem of a sheet, with the slopes of the Hill inland and the Bay a long blue opening between two lines of stitch.'}
}
export const emptyLinen=()=>({
  town:Array(6).fill(null),board:null,walk:null,walks:[],pages:[],birthday:'',started:false
})
const pins=(c,w)=>Number(Boolean(c.f.accounts[w.god].end||c.f.order===w.god||c.f.order==='own'))+Number(c.done('gospel:pin'))
const oneStep=c=>c.done('gospel:ib')||c.trait('focus')>=3
const places=(w,p)=>p.map((v,i)=>w.people[i]+' '+coords(v)).join(' · ')
const meter=l=>l.town.filter(Boolean).length
const cn=a=>a.map(coords).join(', ')
const names=['Dawn','Noon','Night']
function view(w,b){
  const turn=b.past.length
  const lines=[]
  const s=w.shut?.[turn%2]||[]
  for(let y=0;y<5;y++){
    const row=[]
    for(let x=0;x<5;x++){
      const n=y*5+x,k=b.p.indexOf(n)
      row.push(k>=0?['D','N','T'][k]:n===w.bay?'B':n===w.hill?'H':w.wall.includes(n)?'■':s.includes(n)?'×':w.glue?.includes(n)?'●':'·')
    }
    lines.push((y+1)+'　'+row.join('　'))
  }
  return w.title+' · '+(w.limit-turn)+' pulls left. North is up. Slide every building to a stop or down either drain.'+
    '\n\n　 A　 B　 C　 D　 E\n'+lines.join('\n')+
    '\n\n'+b.p.map((v,i)=>['D','N','T'][i]+' '+w.people[i]+' '+coords(v)+(i===b.pin?' (held)':'')).join(' · ')+
    '\n\nB Bay '+coords(w.bay)+' · H Hill '+coords(w.hill)+' · ■ posts '+cn(w.wall)+'.'+
    (w.heavy===0?' D is heavy. Moves one square.':'')+
    (w.glue?' ● Starch at '+cn(w.glue)+' stops a slide on entry.':'')+
    (w.shut?' × Gates bar entry at '+cn(s)+'. Next pull at '+cn(w.shut[1-turn%2])+'.':'')+
    (b.short?' Next pull goes just one square.':'')
}
export function washScene(c){
  const l=c.f.linen,b=l.board
  if(!l.started)return 'In the blue shadow under the linen you can hear the noise of a market starting up.'
  if(b)return view(wards[b.i],b)
  return meter(l)+'/6 wards lifted. Every street can go to Bay or Hill. Keep buildings on the same bank to connect them by time of day in the Second City. You can move a ward again.'+
    (l.walk?' Finish or abandon the walk to change the plan.':'')+
    (l.town.some(Boolean)?'\n\n'+l.town.flatMap((p,i)=>p?[wards[i].title+' — '+p.map((a,k)=>names[k]+' '+coords(a)).join(', ')]:[]).join('\n'): '')
}
function lift(c,add,l,b){
  const w=wards[b.i],group='Wash day',ready=b.p.every(x=>x<0)
  if(ready)add('hang','Hang '+w.title+' to dry',{group,hint:places(w,b.p)+'. Replaces any earlier plan for this ward.'},()=>{
    const first=!l.town[b.i]
    l.town[b.i]=b.p;l.board=null
    if(first){
      c.mark('linen'+b.i,'Lifted '+w.title+' from a sleeping boy’s back')
      c.xp('craft',2);c.log(w.kept)
      if(meter(l)===1)c.log('“Put your foot between the stitches,” says Lem. “Go down there. See what they do when you’re not looking.”')
    }else c.log('The foundations go down in the new places. Here and there on the old site a bare bulb still burns at the end of a cord.')
  })
  if(!ready&&b.past.length<w.limit){
    for(const [d,label] of Object.entries(directions)){
      const next=slide(w,b.p,d,b.past.length,b.pin,b.short)
      add('tilt'+d,'Pull '+label.toLowerCase(),{hours:0,group,hint:places(w,next),disabled:!w.shut&&b.p.every((v,i)=>v===next[i])?'Nothing moves.':''},()=>{
        b.past.push({p:b.p,left:b.left,used:b.used,pin:b.pin,short:b.short})
        const gained=next.flatMap((v,i)=>v<0&&b.p[i]>=0?[w.people[i]+' settles at the '+coords(v)+'.']:[])
        if(b.pin!==-1)b.left--
        if(b.short)b.used=true
        b.p=next;b.pin=-1;b.short=false
        c.log(gained.join(' ')||'You pull the sheet '+label.toLowerCase()+'. A great wave of cloth runs through the yard.')
        if(b.past.length===w.limit&&next.some(v=>v>=0))c.log('The hem is up against the mangle. Undo a pull or start the ward afresh.')
      })
    }
    if(b.left)for(const [i,n] of b.p.entries())if(n>=0)add('pin'+i,b.pin===i?'Unpin '+w.people[i]:'Hold '+w.people[i],{group:'Pins and hems',hours:0,hint:'Fix one building for the next pull. '+b.left+' pin(s) left.'},()=>{
      b.pin=b.pin===i?-1:i;c.log(b.pin===-1?'The pin comes out.':'The head of a pearl pin rests on the roof.')
    })
    if(!b.used&&b.trim)add('hem',b.short?'Let out the hem':'Shorten the next pull',{group:'Pins and hems',hours:0,hint:'All slides last at most one square. Once per ward.'},()=>{
      b.short=!b.short;c.log('You adjust the hem.')
    })
  }
  if(b.past.length)add('unpull','Undo the last pull',{group,hours:0},()=>{
    Object.assign(b,b.past.pop());c.log('The houses run back up the cloth. Behind them, seven or eight feet in the air, a long tail of loose change.')
  })
  add('unclip','Take down the sheet',{hours:0,group,hint:'Discard these pulls. All settled streets stay where they were.'},()=>{
    l.board=null;c.log('Lem folds the whole street over her arm.')
  })
}
export function wash(c,add){
  const l=c.f.linen
  if(!l.started){
    add('drop','Catch a drop in your palm',{hours:0},()=>{
      l.started=true
      c.log('In the drop, a street.\n\n“I’m Lem,” the woman says. “His mother.” She turns off the tap with her elbow. “They built on him as fast as he grew. I thought that was the end of it when they took him away. But every time I came to change the bed there was the print of another whole city on the linen. People living there and all. People paying me rent.”')
      c.log('“Will you take the other end? I want to get it off him.”\n\nOn a washing board she has marked two drains. A little harbour. A hill on which even now someone is building a pump. “They can live here, on their own ground. You can take them through either hole.”')
    })
    return
  }
  if(l.board)return lift(c,add,l,l.board)
  if(meter(l))add('between','Step between the stitches',{hours:0,hint:'Visit the settled streets of the Second City.'},()=>{
    c.move('shLining');c.log('You put one foot through the cloth and the other on a tiled roof, no longer than a stride apart.')
  })
  if(!l.walk)for(const [i,w] of wards.entries()){
    if(i>0&&!l.town[0])break
    const n=pins(c,w),trim=oneStep(c)
    add('lift'+i,(l.town[i]?'Rehouse ':'Lift ')+w.title,{group:'Wet sheets',hours:0,hint:w.limit+' pulls · '+w.people.join(', ')+(n?' · '+n+' pins':'')+(trim?' · short pull':'')},()=>{
      l.board={i,p:w.start.slice(),past:[],left:n,pin:-1,trim,short:false,used:false};c.log(w.story)
    })
  }
  if(!l.help)add('helpwash','Ask Lem how to work a sheet',{hours:0},()=>{
    l.help=true;c.log('“Three buildings. D, N and T for the dawn, noon and night shifts. Send them down either drain in any order. For practice on Sardine Row try north, west and north again.”\n\n“She who serves the right god, or has already solved that mystery, can stick a pin through a roof for a turn. A church of your own does it too. You can shorten a pull with Focus three. Or get me that little dressmaker and the man with the bad foot they talk about over at Rimhaven.”')
  })
}

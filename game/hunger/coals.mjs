// A cold hearth needs the number of coals shown. On lighting it sends
// runners ONCE. Spent coals never rebound. Use spill() for the preview
// and for play. A breadth-first queue is bounded by eight fires.
const wards=[
  {
    title:'The washed lane',stock:[1,2,2,1,3,1,2,2],fuel:4,
    house:['Inn','Kiln','Byre','Forge','Washhouse','Mill','Weir','Gate'],
    open:'The first morning after opening the line, the sun fails to come up. Rain like a handful of nails thrown hard at a door. The village has four hot bricks wrapped in sackcloth. Before the day is out, the woman at the inn tells you, there will be eight ovens going. If you still know how it used to be done.',
    end:'One by one great ovals of orange light come out on the wall of rain. Once the children know there is going to be supper they get very choosy about where they have it.'
  },{
    title:'Black boots',stock:[2,2,1,3,1,2,2,1],fuel:4,holes:[0,5],mill:[3],
    house:['Guns','Band','Lock','Prison','Cut','Horse','Ferry','Sick'],
    open:'The old gun train has become an almshouse for injured soldiers. Two of the wagons still have bars on the windows. They tell you there is nowhere else to put the children at night. One has the same word picked out in nailheads as the wagon in Rusk’s train.',
    end:'In the light of the eight braziers a line of children step out of the wagons. One of them has got into an officer’s boots. It takes all his concentration to stay upright. You get down on your knees in the mud and roll the tops over.'
  },{
    title:'The two shores',stock:[3,1,3,2,2,2,1,2],fuel:6,holes:[1,6],mill:[0,2],
    house:['Chalk','Salt','Flour','Oats','Pike','Pitch','Pear','Meat'],
    open:'On either side of the water the old houses have gone back to calling each other by what they used to sell. There were two Salt families. Nobody wants to be the one to put that second name down on the roll. There have been some things said about them and the army.',
    end:'The two old women at Salt come out with a broken crock each and hold them up for you to see. Together the halves make a whole jar. Around the rim it says WHAT WE HAD WE LENT.'
  },{
    title:'The starlit quarter',stock:[3,2,2,1,3,2,1,3],fuel:5,holes:[0,4],mill:[1,6],
    house:['Rig','Ray','Tail','Pen','Bows','Pool','Red','Blue'],
    open:'A faint ring in your fingers every time you touch the wire. A little later the bell speaks. It is Tal calling up from the pit. The star crop has failed and the town is dark. From this far away a hot spark is the size of a single human word.',
    end:'“Thank you,” says Tal from all eight speaking horns at once. The kettles sing at every landing. From today the nursery crews will keep a little corner of each raft for the village oven.'
  }
]
const spreads=[[-1,1],[1,2],[-1,-2],[1,4]]
const orders=['Both neighbours','Next two','Previous two','Across and next']
const plus=(d,k)=>d.mill?.includes(k)
const hole=(d,k)=>d.holes?.includes(k)
const mark=(d,k)=>plus(d,k)?'+':hole(d,k)?'×':''
export function spill(g,k){
  const d=wards[g.ward],left=[...g.left],q=[k],lit=[]
  for(let k=0;k<q.length;k++){
    const j=q[k]
    if(!left[j]||--left[j])continue
    lit.push(j)
    if(hole(d,j))continue
    for(const p of spreads[g.order])q.push((j+p+8)%8)
    if(plus(d,j)&&g.order!==3)q.push((j+4)%8)
    else if(plus(d,j))q.push((j+7)%8)
  }
  const warm=d.house.filter((_,i)=>left[i]&&left[i]!==g.left[i])
  return {left,lit,win:left.every(n=>!n),line:[lit.length?'Lights '+lit.map(i=>d.house[i]).join(', '):'',warm.length?'Warms '+warm.join(', '):''].filter(Boolean).join('. ')+'.'}
}
export function fireScene(c){
  const g=c.f.cable.fire,d=wards[g.ward]
  return d.title+' · '+g.fuel+' hot bricks · runners to '+orders[g.order].toLowerCase()+'.\n\n'+d.house.map((s,i)=>s+mark(d,i)+' '+(g.left[i]||'lit')).join(' / ')+'.\n\nAround the ring in this order. Numbers are coals still needed. Each new fire sends one coal to each destination.'+(d.holes?' × sends none. + also sends across, or back one if already going across.':'')+' Light all eight before you run out.'
}
function begin(c,i){
  const f=c.f,b=f.cable,d=wards[i]
  const g=b.fire={ward:i,left:[...d.stock],fuel:d.fuel,order:0}
  c.log(d.open)
  if(i===0&&f.house.acts.includes('salt')){
    g.left[1]--
    c.log('A warm brick already in the kiln. “Against that loaf,” says Ora. She has been waiting seven years to give you this.')
  }
  if(i===1){
    if(f.free){
      g.left[3]--
      c.log('People you freed have kept one brazier smouldering for you.')
    }else if(f.end==='black')c.log('The bars are new. Someone has hammered the old nails out of the charred wood and put them back, one by one.')
  }
  if(i===2&&b.levy!=='deal'){
    g.left[0]--
    c.log('The sack that would have gone to the soldiers pays for a coal at Chalk.')
  }
}
export function fireList(c,add){
  const f=c.f,b=f.cable
  const n=b.fires||0
  if(n<3||(n===3&&c.done('hungerpit:freeSong'))){
    const d=wards[n]
    add('hearths','Carry fire · '+d.title,{hours:0,group:'The last kitchens',hint:'Light eight hearths on '+d.fuel+' bricks. First flame sends coals along the ring.'},()=>begin(c,n))
  }
  if(n===3&&!c.done('hungerpit:freeSong')&&c.done('hungerpit:eye'))add('distant','Listen at the line',{hours:0,group:'The last kitchens'},()=>{
    c.log('“If only we could talk across it.” Ora has heard of something down in the pit they call the pound, of how when it sleeps all the voices trapped underneath come pouring out at once.')
  })
}
export function fireActions(c,add){
  const f=c.f,b=f.cable,g=b.fire,d=wards[g.ward]
  if(g.fuel){
    for(let i=0;i<8;i++)if(g.left[i]){
      const p=spill(g,i)
      add('ember'+i,d.house[i]+' · '+g.left[i]+' left',{group:'Carry a hot brick',hint:p.line+(p.win?' Every window lit.':'')},()=>{
        g.left=p.left;g.fuel--
        c.log(p.line)
        if(!p.win){
          if(!g.fuel)c.log('By the time you get back the bricks are cold. Try a different route from the first house.')
          return
        }
        b.fire=null;b.fires=g.ward+1
        c.xp('heart',2)
        c.give('hungerRye',2+g.fuel)
        c.log(d.end+' Your share is '+(2+g.fuel)+' flood loaves.')
        if(b.fires===3){
          c.mark('fires','Got every hearth in Rill alight')
          c.give('hungerTongs')
          c.log('They put the long tongs into your hands. Ora tells you she never did find out whether the chalk burner came home. “If he ever does he’ll be able to see the windows from the ridge.”')
        }else if(b.fires===4)c.mark('hearth','Put fire in the kitchens of Goodwife')
      })
    }
    for(let i=0;i<(c.done('hungerpit:freeSong')||c.wears('hungerBells')?4:3);i++)if(g.order!==i){
      add('order'+i,orders[i],{hours:0,group:'Send the runners',hint:'Affects the whole next cascade and keeps until changed.'},()=>{
        g.order=i
        c.log('You tell the children where to go with the hot coals. '+orders[i]+'.')
      })
    }
  }
  add('relight','Start this round again',{hours:0,group:'The last kitchens'},()=>begin(c,g.ward))
  add('bankFire','Put the bricks back in the oven',{group:'The last kitchens',hours:0,hint:'Leave this round. Keep completed rounds.'},()=>{
    b.fire=null;c.log('The men by the door stand aside for you to pass.')
  })
}

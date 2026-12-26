import {roots,islands,trial,root,plots,winds} from './seeds.mjs'
import {trust} from './base.mjs'
// Sidra's land survey. Each fledged bird can be planted independently.
// The paper plan is always recoverable and only the first live year pays.
const types=['float','knife','rag']
const original=['btmrmb','brbtac','brcabb']
const uses=['The finches mark a safe packet channel through the Gulf.','Firefly light cuts through cloud for star sights.','Orchard boats bring twelve servings to camp.']
const appear=c=>types.some(k=>c.done('winter:'+k))
const names=s=>[...s].map(root).join(', ')
const rows=s=>[...s].map(t=>t.toUpperCase()).join(' ')
const cards=(c,k)=>k!=='x'&&(k!=='o'||c.state.flags.glacier?.projects?.[1])&&(k!=='h'||c.f.honey)
const keys=c=>Object.keys(roots).filter(k=>cards(c,k))
const guide=k=>roots[k][1]+'–'+roots[k][2]+' wet · '+(['dries adjacent','neutral','wets adjacent'][roots[k][3]+1])
export function soilText(c){
  const d=c.f.deep
  if(d.menu!=='atlas')return ''
  if(d.isle==null)return 'Sidra’s survey · '+Object.keys(d.wild).length+'/3 countries planted. '+(c.f.letter?'Leven’s letter lies open at the description of the tree where the Saint Noon came to rest.':'The right edge of the map is furry with pinholes.')+'\n\nEach island is the back of a growing tern. Sow a circle of six plots. Watch the four winds change them. Plant on paper as often as you like. Only a living island can be committed to the map.'
  const i=d.isle,s=d.plan[i],[n,base,goal]=islands[i],preview=trial(i,s)
  const code=keys(c).map(k=>k.toUpperCase()+' '+root(k)+' '+roots[k][1]+'–'+roots[k][2]+(roots[k][3]===0?'':roots[k][3]===1?' (+)':' (−)')).join(' · ')
  return [
    n+' · '+goal+' '+uses[i],
    'Clockwise, touching at the ends · '+plots.map((p,j)=>p+' '+base[j]).join(', ')+'.\nSown · '+rows(s)+'\n'+code+' · X bare.',
    preview.log.map((q,t)=>winds[t]+' · wet '+q.wet.join(' ')+' · survivors '+rows(q.kept)+' → '+rows(q.next)).join('\n'),
    'After thaw · '+preview.n+' green, '+preview.u+' kinds · '+(preview.pass?'ready.':'revise the plan.'),
    d.help?'Each root needs a wetness in its range. Use base wetness each season. Rain adds one to '+(i===1?'even':'odd')+' plots counting from 1. Drought takes one from the rest. Add one from each neighbouring (+) root and subtract one for each (−) root. Clamp between 0 and 5. All roots count before any die.\n\nFailed plots go bare. Seeds blow one step from survivors into bare plots, clockwise in Mist and Rain, back in Drought and Thaw. Recompute with the new roots each time. Check the goal after Thaw.':'',
    d.plot!=null?'Editing '+plots[d.plot]+'. Currently '+root(s[d.plot])+'. Each choice previews the final result after all four winds.':''
  ].filter(Boolean).join('\n\n')
}
function launch(c,i,res){
  const f=c.f,d=f.deep
  d.source??={}
  d.source[i]=d.plan[i]
  d.wild[i]=res.s
  c.log('Four winds pass over the water. '+names(res.s)+'.')
  if(i===0){
    f.lane=true;trust(f,'noll')
    c.log('A single finch lands on a mast. Long before the tower lights the whole length of the channel is a buzzing line of green. Noll stands listening to the depth of water under each note. '+uses[i])
  }
  if(i===1){
    f.prism=true;trust(f,'oss')
    c.log('The first duck comes up with a whole constellation in its beak. Oss holds a flame under the jar and puts it to his eye. There are stars on the backs of the stars. '+uses[i])
  }
  if(i===2){
    f.grub+=12;trust(f,'bell')
    c.log('One of the apples is quite transparent. You can see the tiny brown pips hung up on their invisible threads. Bell puts it in the window to watch the light pass through it. '+uses[i])
  }
  c.mark('isle'+i,'Woke the green heart of '+islands[i][0]);c.xp('wild',3)
  if(Object.keys(d.wild).length===3){
    c.mark('countries','Planted three new countries on the sea')
    c.log('“So now what do we put in the bit that says whose they are?” Sidra is holding the pen very carefully, in case a drop should fall on anybody’s country. She looks up at you. You will have to agree on a name before the morning boat goes out.')
  }
  d.isle=null
}
export function planting(c,add){
  const d=c.f.deep,group='Living atlas',z={group,hours:0}
  if(!d.menu&&appear(c))add('atlas','Read Sidra’s new map',{...z,hint:'Plan living orchards on the backs of the fledged terns.'},()=>{
    d.wild??={};d.plan??=[...original];d.menu='atlas';d.isle=null
    c.log('Sidra has put a thumb on a place on the map so new that it only has a name on one side of the paper. Her breakfast, lined up by the window, sprouts little green heads as she speaks.')
  })
  if(d.menu!=='atlas')return false
  if(d.isle==null){
    for(const [i,k] of types.entries())add('isle'+i,'Chart '+islands[i][0],{...z,hint:d.wild[i]?'Established · '+names(d.wild[i]):uses[i],disabled:c.done('winter:'+k)?'':'Lead this chick up from G6.'},()=>{
      d.isle=i;d.plot=null;d.help=false;c.log(islands[i][4])
    })
    if(c.done('winter:countries')&&!d.charter){
      for(let [k,title,detail,text] of [
        ['crew','Put the three names in the owners’ box','A bird charter. A controlled lift between camp and each sledge station.','“Float. Knifebill. Sunday Rag.” The clerk objects on the grounds that the names lack titles. Sidra prefixes all three with Captain. The matter rests there.'],
        ['paper','Keep the countries off the published map','A refuge. Get a copy of the living atlas to wear.','You show Sidra where to put the shadows under a bank of cloud. There will always be a little bad weather here on maps. On the first clean sheet she teaches you to recognise the three shapes.'],
        ['family','Entrust the map to the pilots’ families','A new trade. Freight earnings at the Herring Stairs and a scholarship for Sidra.','The survey goes into a little round case and the case is hung up over the first stair. The first name on the list of pilots is Sidra Kirke. Her handwriting has that tremor you get when you know something is real.']
      ])add('deed'+k,title,{group,hint:detail+' Permanent.'},()=>{
        d.charter=k;c.mark('deed','Gave the new countries a place on the map');c.log(text+' '+detail)
        if(k==='paper')c.give('winterAtlas')
        if(k==='family')c.give('coin',15)
      })
    }
    add('shut','Fold up the living atlas',z,()=>{d.menu='';c.log('You blow the last of the seeds off the paper.')})
    return true
  }
  const i=d.isle,j=d.plot,s=d.plan[i]
  if(j==null){
    for(let q=0;q<6;q++)add('plot'+q,(q+1)+' · '+plots[q]+' · '+root(s[q]),{group:'Plant on paper',hours:0,hint:guide(s[q])},()=>{d.plot=q;c.log('Sidra makes a hole for the seed with a pencil.')})
    const res=trial(i,s)
    if(!d.wild[i])add('green','Sow the living island',{group,hours:4,hint:'Fix this result permanently. '+uses[i],disabled:res.pass?'':'Meet the goal after all four winds.'},()=>launch(c,i,res))
    add('original','Restore '+(d.wild[i]?'the planted plan':'Sidra’s first sketch'),z,()=>{d.plan[i]=d.source?.[i]||original[i];c.log('The pencil marks go pale and disappear.')})
    add('index','Back to the three countries',z,()=>{d.isle=null;c.log('You put the sheet back under glass.')})
  }else{
    for(let k of keys(c)){
      let v=s.slice(0,j)+k+s.slice(j+1),r=trial(i,v)
      add('plant'+k,root(k)+' · '+guide(k),{group:'Plant at '+plots[j],hours:0,hint:rows(r.s)+' · '+(r.pass?'ready':r.n+' green, '+r.u+' kinds')},()=>{
        d.plan[i]=v;d.plot=null;c.log(roots[k][4])
      })
    }
    add('same','Leave this plot alone',z,()=>{d.plot=null;c.log('You brush the hole over.')})
  }
  add('rain',d.help?'Put the rules away':'Read the rules of wind and rain',z,()=>{d.help=!d.help;c.log('Sidra turns a page.')})
  return true
}

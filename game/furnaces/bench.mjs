import {bed,tile,taps,terrain,offset,well,gap} from './burn.mjs'
import {wagon,cap,limit,plate} from './boiler.mjs'
import {served} from './people.mjs'

const fittings={
  plain:['Bare feet','Standard pressure 8, water 3.'],
  tank:['Flank tanks','Hold 5 water.'],
  iron:['Iron bands','Hold 11 pressure.'],
  mist:['Spray valve','At overflow, spend 1 remaining water to lose 5 pressure.'],
  slow:['Long ankle','All steps, backing and vaults cost 1 less pressure.']
}
export function benchScene(f,v){
  return plate(v)+' · '+fittings[v.shoe][0]+(v.lined?' · Rime chest':'')+'\n'+
    'The fitting bench is on a platform between two moving legs. Sim keeps a bowl of plums on it. They all have a bruise on the same side.\n'+
    (f.crew.length===1?'Serve two different addresses to dig up the consort.':'Bring the baths alongside to exchange pressure, water or cargo.')+
    ' One fitting per bath. Bring Rime from the drowned cut at Stoke to protect frozen letters.'
}
export function bench(c,add,v){
  const f=c.f,group='Fitting bench'
  if(served(f)>=2&&f.crew.length===1){
    const p=v.pos==='A4'?'A3':'A4'
    add('twin','Unearth the Tin Sister at '+p,{group,hours:1,hint:'A second furnace and a second deck of cards. She waits until you steer her or give her a roll.'},()=>{
      f.crew.push(wagon('Tin Sister',p,1))
      c.log('Up comes a tiled roof, dripping. A woman in gold slippers arrives by the time the old bath stands level. “You found my sister,” Sim says. For a second you can’t tell which one she means.\n\nAbba takes the new cab. “If we pump on both bells together, D1 and D7, we could call up our missing street.”')
      c.mark('twin','Raised the Tin Sister from the Burn')
    })
  }
  for(const [id,[name,hint]] of Object.entries(fittings)){
    if(id===v.shoe)continue
    const unlocked=id==='plain'||f.parts.includes(id)
    const req=id==='tank'?{cloth:1}:id==='iron'?{iron:1}:id==='slow'?{furnacesCake:1}:{salt:1}
    add('fit'+id,(unlocked?'Fit ':'Make and fit ')+name,{group,hours:unlocked?0:1,cost:unlocked?{}:req,hint:hint+' Excess water and pressure drain off. Both baths can use the pattern.'},()=>{
      if(!unlocked)f.parts.push(id)
      v.shoe=id
      v.w=Math.min(cap(v),v.w);v.p=Math.min(limit(v),v.p)
      c.log(name+' on '+v.name+'. '+hint)
    })
  }
  if(c.state.bag.steelJack&&!v.jack)add('jack','Fit the lifting jack',{group:'Road Ward',hint:'Unlock X. Step directly left for 2 pressure. Keep the jack.'},()=>{
    v.jack=true;c.log('Adle’s iron claw fits the empty socket exactly. It can lift the whole bath sideways. X on a roll steps left without turning.')
  })
  if(c.state.bag.steelRoof&&!v.harness)add('harness','Rig a chimney harness',{group:'Road Ward',hint:'Unlock Y. Step directly right for 2 pressure. Keep the harness.'},()=>{
    v.harness=true;c.log('You run a line through each of the seven knees. Y on a roll steps right without turning.')
  })
  if(c.state.bag.steelCrank||v.brake)add('brake',v.trim?'Unhook the brake wheel':'Set Hobb’s brake at 6',{hours:0,group:'Road Ward',hint:'On a regulated roll bleed before a stroke would finish above 6. An inserted stoke can still melt ice. Keep the wheel.'},()=>{
    v.brake=true;v.trim=!v.trim;c.log('The small red marker goes to '+(v.trim?'6.':'the very end of the dial.'))
  })
  if(!v.lined&&c.state.bag.fireRime)add('line','Line the parcel chest with Rime',{group,cost:{fireRime:1},hint:'This bath keeps summer frozen above 6 pressure. A burst will still thaw it.'},()=>{
    v.lined=true;c.log('The sheet of ore holds a white print of your hand even after you take it away.')
  })
  if(!f.parts.includes('tank')&&c.rank('craft')>=3)add('sew','Patch a tank out of spare aprons',{group,hint:'Craft 3. Learn flank tanks for free.'},()=>{
    f.parts.push('tank');c.log('The ankle straps make excellent bindings. You can fit flank tanks to either bath now.')
  })
  if(c.state.bag.exCoke&&v.p<limit(v))add('coke','Bank a sack of beehive coke',{group,cost:{exCoke:1},hours:0,hint:'Fill to the pressure limit with no stroke. Can thaw a parcel.'},()=>{
    v.p=limit(v);c.log('A perfect comb of fire from the Twelve Yards. Every mouth in the iron grate sings the same high note.')
    if(v.parcel==='ice'&&!v.lined){v.parcel='cricket';c.log('The ice melts. A cricket hops out of the box.')}
  })
  if(f.crew.length===2){
    const b=f.crew[1-f.helm],group='Couplings'
    if(gap(v.pos,b.pos)===1&&!b.broken&&!v.broken){
      if(v.w&&b.w<cap(b))add('pour','Pass 1 water to '+b.name,{hours:0,group},()=>{
        v.w--;b.w++;c.log('A bucket swings between the baths. '+b.name+' now holds '+b.w+' water.')
      })
      if(v.p&&b.p<limit(b))add('pipe','Pass 1 pressure to '+b.name,{hours:0,group,hint:'Can thaw the receiving parcel above 6.'},()=>{
        v.p--;b.p++;c.log('The line goes stiff. '+b.name+' rises to '+b.p+'.')
        if(b.parcel==='ice'&&!b.lined&&b.p>6){b.parcel='cricket';c.log('The summer parcel sings.')}
      })
      if(v.parcel)add('pass','Hand over the parcel',{hours:0,group,hint:'Watch the other gauge. Above 6 can melt it.'},()=>{
        b.parcel=v.parcel;v.parcel=''
        if(b.parcel==='ice'&&!b.lined&&b.p>6)b.parcel='cricket'
        c.log('Over goes the little box. '+(b.parcel==='ice'?'White frost on the lid.':'A trill from inside.'))
      })
    }
  }
  add('tow','Tow '+v.name+' back to the cistern',{group:'Salvage',hours:3,
    disabled:f.crew.some(w=>w!==v&&w.pos==='A4')?'Move the other bath off A4 first.':'',hint:'Rewind and park this roll. Face east with 5 pressure, full water. Keeps the cargo.'},()=>{
    if(f.express?.carrier===v.name){f.express=null;c.log('The express goes back with the runners.')}
    v.pos='A4';v.d=1;v.w=cap(v);v.p=5;v.pc=0;v.play=false;v.broken=false
    c.log('The village hires out its longest chain. Half the Burn rings like a table with a loose leg. You are back at A4.')
  })
}
export function salvage(c,add,v){
  const f=c.f,t=tile(f,v.pos),group='Split boiler'
  function mend(){
    v.broken=false;v.p=3;v.w=f.street?.off.sheets==='r'?cap(v):1
    if(!f.salvage){f.salvage=true;c.give('furnacesPlug');c.mark('burst','Found the pearl in a split bath')}
    c.log('Sim pushes the halves together. The new seam cools from white to butter yellow. The gauge reads 3. Water in reserve · '+v.w+'.')
  }
  add('seam','Close the crack with clay',{hours:c.trait('fire')>=2?0:2,group,hint:'Keep this ground intact. Fire resistance 2 lets you work at once.'},()=>{
    c.log('People come out of the ash carrying the oddest possessions. A four-poster bed. A plate of eggs, still hot. Someone’s whole kitchen window, geranium and all.')
    mend()
  })
  if(t==='.'||t==='='||t==='%')add('sink','Drive the shell into the ground',{hours:2,group,hint:'Open a permanent pool here. Refit the boiler.'},()=>{
    f.land[v.pos]='~'
    c.log('The ground breaks in a perfect circle. Mud shoots up through every crack and little glass fish begin to patter on the roof.')
    mend()
  })
  for(let d=0;d<4;d++){
    const p=offset(v.pos,d)
    if(p&&tile(f,p)==='#')add('bridge'+p,'Cast a glass road over '+p,{hours:2,group,hint:'Permanently fill this rift (+3 heat). Refit the boiler.'},()=>{
      f.land[p]='%'
      c.log('The spill hardens in the air as you turn it. Far below, a bluebird sees a sky open in the earth and goes down to try it.')
      mend();c.mark('bridge','Crossed a rift on a fallen furnace')
    })
  }
}

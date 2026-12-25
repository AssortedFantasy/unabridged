// The inn's back room takes normal plates, including substitutions.
// A packed lunch loses its contents, so send the plate here before packing.
import {weather} from '../weather/climate.mjs'
export const hatch='feastHall'
export const hall={name:'The Back Table',links:['feastHouse'],
  desc:'A board laid on two old trestles. Nails in the lower crosspiece for muddy clogs. Under the window someone has kept the space clear so that a person can stretch out on a bench between shifts.'}
export const localFood={
  coreBrown:['Croft’s brown ale','112'],
  coreHare:['Hare loaf','212'], coreRusk:['Ship’s biscuit','102'], coreMalt:['Roasted malt','301'],
  coreHoney:['Heather comb','410'], coreEel:['Orr silver eel','104'], corePerch:['Redfin perch','013'],
  coreBream:['Deep bream','203'], coreFlake:['Flower salt','021'], coreCure:['Barrel herring','023'],
}
export const localRecipes={
  stout:['Porkless knuckle','pot',['coreBrown','bread'],'You steep the crust in the beer until it has all the weight and richness of the shank of a hog. An excellent excuse for another drink.'],
  tea:['First light','pot',['coreMalt','coreHoney'],'Beck sets a china saucer upside down on each cup until the last person has sat down. Nobody drinks cold tea this morning.'],
  twins:['The two hares','ice',['coreHare','feastFig'],'A split loaf round a dark fig. Separated at the waist the two halves go hopping off down the table.'],
  woodsmoke:['Winter on the Orr','smoke',['coreEel','coreRusk'],'The crumb soaks up the last of the good dark juices. The whole dish tastes of sitting close to a fire.'],
  silver:['The silver tail','fire',['corePerch','coreFlake'],'You crack the white crust at the table. A small bright fish swims out in a river of steam.'],
  weigh:['The heavy side','pot',['coreBream','feastCap'],'The great broad head has fallen apart in the broth. There is a small and very choice mouthful in each cheek.'],
  herring:['Payday hash','fire',['coreCure','bread'],'Chop it small and turn it in the pan until the corners begin to catch. The queue reaches the door.'],
  lace:['A sailor’s collar','foam',['coreFlake','feastCurd'],'A line of salt runs through the delicate white frill. At the first spoonful the whole thing falls to pieces.'],
  shore:['The walk home','press',['coreRusk','coreHoney','coreMalt'],'A long bar stamped into sections, one for each mile from the harbour to the green.'],
  bend:['Sunday at the bend','ice',['corePerch','coreHoney','feastGrape'],'You cut the little red fins out of a single grape skin. The rowers keep asking which boat is ahead.'],
}
const parcels=[
  {name:'The night shift',from:'Beck’s Back Oven',gate:'bake',
    first:'The pit women come in with a clean handkerchief each to set under their plates. Susa brings a pair of boys who keep getting taller and thinner as they grow. “Give them something to last all the way up the hill.”',
    ask:'A hot bread dish. Roast, smoke or stew. Depth at least 3.',
    ok:(c,p)=>['fire','pot','smoke'].includes(p.method)&&p.v[2]>=3&&p.bread,
    line:'The older boy cuts a little piece off the end, wraps it in his handkerchief and says he ate it all. Susa quietly puts a second piece beside it.',
    pay:{coreSteel:1,coreNail:2},food:'coreRusk'},
  {name:'The river watch',from:'The Lower Stairs',gate:'fish',
    first:'“We catch them, clean them and sell them,” says Moss. “When did we last sit down together and have a bit ourselves?” All down the board they are taking the hooks out of their sleeves.',
    ask:'Fish, at least 2 sharp and more depth than sweetness.',
    ok:(c,p)=>p.input.some(k=>c.item(k).tags.includes('fish')||['feastMussel'].includes(k))&&p.v[1]>=2&&p.v[2]>p.v[0],
    line:'The watch is silent to the last bone. Then a fierce discussion breaks out over whether the fish came from above the chain or below it. The man who brought it sits grinning into his mug.',
    pay:{coreCrook:1,coreNet:1},food:'coreEel'},
  {name:'The carters',from:'The Counterweight',gate:'oil',
    first:'Eb wants a dish he can recognise right down to the fields the grain came from. At the last place the drivers called they were served something they couldn’t get through the door of the cart.',
    ask:'A sweet dish you could carry. Roast or press. Sweetness at least 4, sharpness at most 2.',
    ok:(c,p)=>['press','fire'].includes(p.method)&&p.v[0]>=4&&p.v[1]<=2,
    line:'One driver has to leave early. You cut a portion into neat portable squares and the others hold his hat open for them. Not a drop gets on the lining.',
    pay:{coreHoney:2,coreSeed:3},food:'coreMalt'},
  {name:'The colour makers',from:'The Rush Shed',gate:'herb',
    first:'Oriel has spent the afternoon matching shades of blue by a very bad light. The last thing she wants is another blue thing on her plate. She asks for the sharpest dish in the house.',
    ask:'A cold or whisked dish. Sharpness at least 4. No fire pepper.',
    ok:(c,p)=>['ice','foam'].includes(p.method)&&p.v[1]>=4&&!p.input.includes('plotPepper'),
    line:'For a long time Oriel rolls the sour juice round her tongue. Then she reaches into her bag, pulls out two squares of blue cloth and puts them in the right order.',
    pay:{corePaper:2,coreDye:1},food:'coreFlake'},
  {name:'The Yearwood visitors',from:'the Travelling Surgery',gate:'kin',
    first:'The visitors have been making calls on households that only have one season. One of them has been from winter to high summer five times today. They would like to sit in a quiet room and eat a little of everything.',
    ask:'At least 2 of all three tastes. No smoke.',
    ok:(c,p)=>p.v.every(v=>v>=2)&&p.method!=='smoke',
    line:'They sit a long time, passing the bowl round. Someone says, “I thought it was Saturday.” Someone else says it is Saturday. They find this very funny indeed.',
    pay:{coreSheet:1,coreWax:2},food:'coreHare'},
]
const allowed=(c,t)=>t.gate==='kin'?c.done('kin:rounds'):c.done('core:work'+t.gate)
const goods=(c,o)=>Object.entries(o).map(([k,n])=>n+' × '+c.item(k).name).join(', ')
const forecast=c=>weather(c,'vine')
function result(c,p,t) {
  const w=forecast(c),hot=['pot','smoke','fire'].includes(p.method)
  const season=(hot&&(w.wet||w.frost))||(!hot&&w.heat)
  const money=12+Math.min(c.rank('heart'),5)+4*Number(season)+Number(p.key!=='')*3
  const extra=p.input.includes(t.food)
  return {season,money:money+(extra?5:0),extra}
}
export function hallScene(c) {
  const f=c.f,p=f.plate,t=parcels[f.party],w=forecast(c)
  if (!f.open) return 'Take up the inn at the front desk first.'
  if (!t) return 'Finish a batch on your own account at Beck’s Back Oven, the Lower Stairs, the Counterweight or the Rush Shed to bring in a work crew. A completed Yearwood call brings in the visitors. One table a day.\n'+f.groups.filter(Boolean).length+'/5 crews fed · '+f.banquets+' suppers.'
  return [t.name+' · '+w.kind+' in the vines. '+t.ask,'They especially like '+c.item(t.food).name.toLowerCase()+'.',
    p?p.name+' · '+(t.ok(c,p)?'Fits the order.':'Doesn’t suit. Keep it or pack a lunch in the kitchen.'):'Bring a finished plate from the Long Kitchen.'].join('\n')
}
export const crewOrder=f=>parcels[f.party]?.ask
export const crewFit=(c,p)=>parcels[c.f.party]?.ok(c,p)
export function hallActions(c,add) {
  const f=c.f,p=f.plate,t=parcels[f.party]
  const group='Work suppers'
  if (!t) {
    for (const [i,k] of parcels.entries()) {
      const seen=allowed(c,k)
      add('crew'+i,'Seat '+k.name.toLowerCase(),{group,hours:0,
        disabled:!seen?'Work at '+k.from+' first.':c.day===f.fed?'Come back tomorrow.':'',
        hint:k.ask+(f.groups[i]?' Served before.':'')},()=>{
        f.party=i
        c.log(k.first+'\n\n'+k.ask)
      })
    }
  } else {
    if (p&&t.ok(c,p)) {
      const r=result(c,p,t)
      for (const [id,name] of [['cash','Charge '+r.money+' coin'],['swap','Take a share of their work']]) {
        add('feed'+id,name,{group,hours:2,hint:id==='cash'?'Includes Heart, signature, favourite and weather bonuses.':goods(c,t.pay)+'.'},()=>{
          const pay=id==='cash'?{coin:r.money}:t.pay
          for (const [k,n] of Object.entries(pay)) c.give(k,n)
          f.groups[f.party]++
          f.party=-1
          f.fed=c.day
          f.plate=null
          f.banquets++
          f.renown+=r.extra?3:1
          c.xp('heart',2)
          c.log(t.line+' You take home '+goods(c,pay)+'.')
          if (f.groups.every(Boolean)&&c.mark('crew','Fed every crew at the Back Table')) {
            c.give('feastCup')
            c.log('Someone has soldered five small scraps of metal to a pewter cup. There is the shape of a hand in it. Whoever takes the cup up finds it a good fit.')
          }
        })
      }
    }
    add('postpone','Release the table',{group,hours:0,hint:'Keep the food and invite another group.'},()=>{
      f.party=-1
      c.log('They have come in twos and threes. They go out again in a great crowd, making plans for a meal together farther down the road.')
    })
  }
  if (f.sheeted<f.beds.length) add('linen','Dress another room in fine linen',{group:'Inn stores',cost:{coreSheet:1},
    hint:'One room gains 3 coin per future booking. Applies in room order.'},()=>{
    f.sheeted++
    c.log('You tuck the top edge under the bolster and shake out a long white wave. A new guest will see it from the door.')
  })
  if (!f.seals) add('seals','Fit wax seals on the crocks',{group:'Inn stores',cost:{coreWax:2},hint:'Double portions last a full day instead of 6 hours.'},()=>{
    f.seals=true
    c.log('There is a little rush in the middle of each new seal. The green line wavers gently when the crock is ready.')
  })
}

// One intervention per plate. A lost menu needs an unaltered reconstruction.
export function taste(c,add,p,preview) {
  if (p.dressed) return
  const heart=c.rank('heart')>=3||c.wears('corePeel')
  const lore=c.rank('lore')>=3||c.trait('focus')>=2
  const spices=['coreHoney','feastSour','coreFlake']
  const hint=(i,by)=>{
    const v=p.v.slice()
    v[i]+=by
    return 'Once per dish'+(c.f.case?'. The cellar expects unaltered meals.':'')+preview(c,{...p,v})
  }
  for (let i=0;i<3;i++) {
    const k=spices[i],name=['sweet','sharp','deep'][i]
    if (heart||c.has(k)) add('finish'+i,'Add 1 '+name,{group:'Finish at the table',cost:heart?{}:{[k]:1},hours:0,
      hint:hint(i,1)},()=>{
      p.dressed=true
      p.v[i]++
      c.log('A little touch of '+c.item(k).name.toLowerCase()+'. Everybody at the counter leans forward to taste.')
    })
    if (lore&&p.v[i]) add('ease'+i,'Remove 1 '+name,{group:'Finish at the table',hours:0,
      hint:hint(i,-1)},()=>{
      p.dressed=true
      p.v[i]--
      c.log('You skim off the last spoonful before the flavours settle together. The balance shifts.')
    })
  }
}

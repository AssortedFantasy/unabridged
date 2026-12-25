// Heat is spent on every regular job, never on paging or free speech.
// The furnace shortens work while banked. Travelling wet without shelter
// sparks a pressure increase and sheds heat. A job at 6 steam vents itself.
import {action,cash,travel,price,bounded,outsideWeather,outdoor,waters,diet,moment,hint,payHealth} from './body.mjs'
import {has} from './vat.mjs'
import {grade,tact,hand} from '../brew/matter.mjs'
const fuel='coal oil wax fuel wood resin bark charcoal stick sulfur'
const calorific=(c,k)=>k==='formCoal'?10:Math.min(8,2+grade(c,k)+(has(c,k,'coal charcoal oil sulfur')?2:0)+(c.rank('craft')>=5?1:0))
const jobs=[
  ['green',3,'Bake through the night','The bricks are cold again. Beck is on the floor with his arms inside the ash chute. There should have been a cartload of split oak here last Wednesday.','He brings the trays very close, on a long paddle. You can smell the hair on his wrist beginning to burn. He turns his hands over, palms up, and says he’ll remember how it felt to have a friend put themselves in the oven.',{bread:6,coin:4}],
  ['quay',4,'Warm the bathhouse','Two boys in long drawers are putting wet clothes in a heap. The water in the stone cistern is cold enough to set your feet off aching.','You hold on to the brass ladder to stop the current carrying you off. Downstream, steam lifts from the surface. For a while the building smells of clean bodies instead of river mud.',{cloth:4,rope:2}],
  ['mine',5,'Keep the pit pumps turning','Smoke coming back out of the door of the boiler. The men on the down shift are sitting on a beam in the dark, their feet kicking in water.','All through the job a young man at a long wet rope is shouting at you to keep going. “You don’t have to stay,” he says, when you stop. It is the first time anybody here has said that to you.',{iron:4,gem:1}],
  ['high',6,'Break the pass','A man with frost on one side of his face has been walking in a circle for hours. His wife is due to meet him with the dogs.','You sink your hands into the bank. By a peculiar trick of the ice you can see his wife coming right up to you through it. When you help her through the hole the dogs refuse to follow. They can smell what you are.',{rope:4,oil:4,coin:8}],
  ['still',7,'Light the night boat','No pilot will take the crossing in the dark. The bell on the far shore goes on ringing. The people on this side have lit all the straw they own.','The pilot hangs you by two ropes over the bow. Thousands of small fish rise near the surface and are gone. On the way back he lets you hold the child. There is a frost on its head which no amount of heat will lift.',{formLife:1,formWire:2,coin:12}]
]
const cover=(c,b)=>!b.door||c.trait('rain')>=2
const cool=(c,b,z)=>!cover(c,b)&&z.wet?3:z.frost?2:z.heat?0:1
const active=b=>b.heat>=4&&b.door
const script=[
  ['vent','Run the whistle',2,0,'Cold steam, piped through your front teeth. A thin high sound opens the ringing in your ears. Steam pressure falls by two.',{salt:2}],
  ['ink','Burn scale off the walls',0,2,'On the curved inside of a rib you find a layer of soot fine enough to write with.',{ink:2,formCoal:1},{wood:1}],
  ['blow','Blow cloud glass',3,3,'You close a hand on a bubble of steam. When you open it again you have half a dozen panes, most of them cracked.',{formScale:2,gem:1}],
  ['quench','Temper heel wire',2,4,'A little red animal snakes out of your wrist. A quick breath of cold air and it goes rigid.',{formWire:2},{ore:1}]
]
export default {
  title:'The walking furnace',short:'Furnace',
  offer:'Work at least 2h long takes an hour less while hot and open. Craft +2 and great fire resistance then. Cold costs Wild and Might. Burn fuel. Rain drains heat. Pressurised work can hurt you. Close the draught for steady travel.',
  birth:'The nurse clears a little coal out of your mouth. “I had one,” she says. “A boy. Same build as you. Used to sit in the snow for hours, had his own little pool.” She fastens the door on your chest with a nail. There is a draught through all the little passages of your skull.',
  init:()=>({heat:6,steam:0,door:true,done:[],paid:0}),
  stats(c,b){
    return {craft:active(b)?2:0,fire:b.heat?5:2,warmth:b.heat?4:-1,wild:b.heat?0:-2,might:b.heat>=6?2:b.heat?0:-2,guard:b.door?0:1,stealth:active(b)?-2:0}
  },
  view(c,b){
    const w=outsideWeather(c)
    return 'Fire '+b.heat+'/10 · steam '+b.steam+'/6 · door '+(b.door?'open':'closed')+' · '+w.kind+'. '+(active(b)?'Hot work saves an hour. ':'Reach 4 fire and open the door to speed work. ')+
      'Other adventures’ timed tasks cost 1 fire and add 1 steam with the door open. At full pressure the next hot job costs up to 5 health and vents. Rest costs 3 fire. A road costs '+cool(c,b,w)+' in current weather. Rain protection 2 or a closed door keeps the fire dry.'+
      '\n\nWinter calls · '+jobs.filter(([k])=>!b.done.includes(k)).map(([k])=>c.place(k).name).join(', ')+(b.done.length===5?'complete.':'.')
  },
  change(c,b){
    const w=outsideWeather(c)
    return a=>{
      if(travel(a)&&b.heat)hint(a,'Road · −'+Math.min(b.heat,cool(c,b,w))+' fire')
      if(b.door&&b.heat&&action(a)){
        if(active(b)&&a.hours>1)price(a,'Hot work',-1)
        if(b.steam>=6)hint(a,'Boiler will vent · up to 5 damage')
      }
    }
  },
  after(c,b,a,p){
    const before=b.heat
    if(travel(a)){
      const w=outsideWeather(c,p.at,p.hour)
      b.heat=bounded(b.heat-cool(c,b,w))
      if(before&&w.wet&&!cover(c,b))b.steam=bounded(b.steam+2,6)
    }
    if(a.id==='rest'){b.heat=bounded(b.heat-3);b.steam=0}
    if(action(a)&&b.door&&b.heat){
      b.heat--
      if(b.steam===6){
        b.steam=0
        const h=payHealth(c,5)
        c.log('The pin jerks out and draws a red line across your chin. Steam howls in the pipe. '+h+' health lost before the door slams shut.')
        b.door=false
      }else b.steam++
      if(a.id==='smelt'&&before>=4){c.give('iron');c.log('One more casting from the heat behind your ribs.')}
    }
    if(before&&!b.heat)c.log('When the fire goes out you hear the little bones settling. Cold lowers Might and Wild. Feed the furnace or gather sparks under Body.')
  },
  act(c,b,add){
    if(diet(c,add,'burn','Burn fuel',fuel,'Wood, oil, wax, bark or other fuel. Close the door to keep out rain.',
      k=>'+'+calorific(c,k)+' fire, up to ten.',k=>{
        b.heat=bounded(b.heat+calorific(c,k))
        c.log(c.item(k).name+' goes quietly when you poke it down. A red patch comes and goes under your nails. Fire '+b.heat+'/10.')
      }))return
    add('door',b.door?'Shut the draught':'Open the draught',{hours:0,group:'Body',hint:'Closed gives 1 Guard, blocks rain and stops work using fire or making steam.'},()=>{
      b.door=!b.door;c.log(b.door?'Something inside you sits up and takes a deep breath.':'On the back of the door is the name of the smith who made you.')
    })
    if(!b.heat)add('spark','Strike a spark',{group:'Body',hours:2,hint:'Recover 2 fire anywhere.'},()=>{
      b.heat=2;c.log('Two teeth on the left are meant for this. The spark lands very softly in the old bed of ashes.')
    })
    if(waters.includes(c.at)||outsideWeather(c).wet)add('soak','Take in cold water',{group:'Body',hours:0,hint:'Spend 1 fire for 3 steam.',disabled:b.heat?'':'Cold.'},()=>{
      b.heat--;b.steam=bounded(b.steam+3,6)
      c.log('For one instant your whole head is full of white vapour.')
    })
    for(const [key,title,s,h,line,out,cost]of script)add(key,title,{group:'Steam work',cost,disabled:b.steam<s||b.heat<h?'Too cold or too little steam.':'',
      hint:'Spend '+h+' fire and '+s+' steam. '+Object.entries(out).map(([k,n])=>n+' '+c.item(k).name).join(', ')},()=>{
      b.heat-=h;b.steam-=s;c.log(line+' '+cash(c,out)+'.');c.xp('craft')
    })
    const j=jobs.find(([k])=>c.at===k&&!b.done.includes(k))
    if(j){
      const [at,heat,title,intro,line,out]=j
      const h=Math.max(2,heat-Math.floor(hand(c)/4))
      add('winter',title,{group:'Winter calls',hours:3,disabled:b.heat<h?'Warm to '+h+' fire first.':'',hint:intro+' Needs '+h+' fire. Craft and precision save fuel.'},()=>{
        b.done.push(at);b.heat-=h;b.steam=bounded(b.steam+2,6)
        c.log(line+' '+cash(c,{...out,coin:(out.coin||0)+tact(c)})+'.');c.xp('heart',3)
        if(b.done.length===5)moment(c,'boiler','Kept the cold out of five houses',
          'A letter from the nurse in a large angular hand. “The boy I spoke of has heard of your adventures and wants to know if you take pupils. He would like to be allowed to keep his own door.”')
      })
    }
  }
}


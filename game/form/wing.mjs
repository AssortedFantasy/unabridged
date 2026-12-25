// Air roads all terminate at public interchanges. Keep a row of exactly
// four possible bearings per coast, independent of chapter-specific gates.
import {waters,route,towns,dry,outdoor,outsideWeather,travel,price,bounded,action,cash,diet,moment,hint} from './body.mjs'
import {grade,tact} from '../brew/matter.mjs'
const bearings=['N','E','S','W']
const rows=[
  ['high','glass','red','frost'],['sky','clock','brass','spire'],
  ['vine','court','sun','coast'],['fell','steppe','jade','rim'],
  ['woods','ruin','ink','quay'],['green','market','fen','free']
]
const windplaces=rows.flat()
const opposite=k=>bearings[(bearings.indexOf(k)+2)%4]
function points(c,b){
  const w=outsideWeather(c)
  const wind=b.wind||w.direction,boost=c.trait('sail')>=4||c.trait('speed')>=5
  return bearings.map((d,i)=>{
    const cost=d===wind?Math.max(1,3-w.wind):d===opposite(wind)?6:4
    const where=rows[b.layer][i]
    return {d,where,cost:Math.max(1,cost-Number(boost)),withWind:wind===d}
  })
}
function metal(c){
  return Object.values(c.state.gear).filter(k=>c.item(k).tags.some(t=>['metal','steel','iron','gold','copper'].includes(t))).length
}
function flies(b){return b.spread&&b.rain>0}
const misty=(c,k=c.at,h=c.hour)=>{const w=outsideWeather(c,k,h);return w.wet||w.fog||waters.includes(k)}
const drains=(c,b,w)=>1+Number(w.heat||dry.includes(c.at))+Math.min(2,metal(c))
const ration='fish fruit berry food extract honey milk tea water salt seaweed'
const drops=[
  ['vine','Grapes turned to raisins on the vine, the soil so powdery that each puff steals the colour from the bunches.','A great white sheet is passed along the wall by the hands of dozens of people. The water is so hard to come by now that they won’t let a drop of you reach the ground.','brewRoot'],
  ['steppe','Footprints in an empty pond. The hoofprints go in, the boot prints walk back out.','Someone begins to crow like a cock. Then another. Your rain is so localised the riders can take their boots off on the dry side, walk into it and come out the other side with clean feet.','brewWing'],
  ['sun','A white square in the middle of the sand. Two men with a blanket are trying to stretch it a little further over the body of a camel.','From up here the first man to put his face to the sky looks very small. He is howling with laughter. The old camel is already up on her feet and pulling on the halter.','brewEye'],
  ['brass','Coughing from a ventilation shaft. Nothing to see down there. The pumps at street level are chained shut.','The shaft draws the falling water in. Out of a crack near the base of a chimney a crowd of little figures runs out in the street, arms up. They are singing something so fast the words all run into one.','brewFlame']
]
export default {
  title:'The tenant of the weather',short:'Cloud',
  offer:'Spread to ride the wind, cross linked roads instantly and grow Sail, Speed and Stealth. It spends rain, faster with metal. Dry air costs Might and Craft. Water, fog and fruit replenish you. Fold up to save rain.',
  birth:'Above the little bath in a stain on the ceiling you see the shape of a man with a ladder. He turns to look up at you. You recognise the narrow bald patch on his head. In a wet dress on the floor below Marta is telling him to take the lid off the chimney.',
  init:()=>({rain:9,layer:5,wind:'',spread:true,visited:[],gifts:[],blown:0}),
  stats(c,b){
    const w=outsideWeather(c),s=flies(b)
    return {rain:4,sail:s?3:1,stealth:s?2:0,speed:s?3:0,haul:-2,might:b.rain?0:-3,craft:b.rain?0:-2,spirit:w.storm?3:0}
  },
  view(c,b){
    const w=outsideWeather(c),k=b.wind||w.direction
    return 'Rain '+b.rain+'/12 · '+(b.spread?'spread':'folded')+' · '+w.kind+' · wind '+w.wind+' toward '+k+(b.wind?' (borrowed)':'')+'. Metal pieces '+metal(c)+'.'+
      ' A dry road here spends '+drains(c,b,w)+' rain if spread. Arrive near water, fog or precipitation to gain 2. Exposed work in heat and dry country costs 1. Rest near moisture to refill.'+
      '\n\nAir roads · line '+(b.layer+1)+'/6 · windward costs more. Sail 4 or Speed 5 saves one rain. Drought calls · '+(drops.filter(([k])=>!b.gifts.includes(k)).map(([k])=>c.place(k).name).join(', ')||'all answered')+'.'
  },
  change(c,b){
    if(!flies(b))return
    const w=outsideWeather(c)
    return a=>{
      if(travel(a)){
        price(a,'Cloud',-1)
        hint(a,'Up to '+drains(c,b,w)+' rain on a dry crossing')
      }
    }
  },
  after(c,b,a,p){
    const w=outsideWeather(c)
    if(travel(a)){
      if(misty(c))b.rain=bounded(b.rain+2,12)
      else if(flies(b)){
        const past=outsideWeather(c,p.at,p.hour)
        b.rain=bounded(b.rain-(1+Number(past.heat||dry.includes(p.at))+Math.min(2,metal(c))),12)
      }
    }
    if(a.id==='rest'&&misty(c))b.rain=12
    if(action(a)&&flies(b)&&(w.heat||dry.includes(c.at)))b.rain--
    if(!b.rain&&p.flags.form.body.rain)c.log('The last of the wet has gone. You have shrunk to a little whistling column of dust. Refill under Body to restore Craft and Might.')
  },
  act(c,b,add){
    if(diet(c,add,'sip','Take water by mouth',ration,'Draw water from provisions or a potion.',
      k=>'Recover '+(2+grade(c,k))+' rain.',k=>{b.rain=bounded(b.rain+2+grade(c,k),12);c.log('You draw the wet out of it in a fine spray. '+b.rain+' rain.')}))return
    const free=misty(c),w=outsideWeather(c)
    add('gather','Gather moisture',{group:'Body',hours:free?1:3,hint:free?'Refill and heal 5.':'Recover 3 rain. Full refill at water or in fog or precipitation.'},()=>{
      b.rain=free?12:bounded(b.rain+3,12);if(free)c.heal(5)
      c.log(free?'Your feet are in the water. So is half the sky.':'A long time holding yourself against the cold side of a stone. A little water gathers underneath.')
    })
    add('fold',b.spread?'Fold into a travelling jar':'Spread over the road',{hours:0,group:'Body',hint:'Folded saves rain and loses fast travel.'},()=>{
      b.spread=!b.spread;c.log(b.spread?'The lid rocks on the rim of the jar. You inflate yourself in a rush.':'The world narrows to one small clear circle.')
    })
    if(flies(b)&&outdoor(c.at)&&route.includes(c.at)){
      for(const n of [-1,1]){
        const x=(b.layer+6+n)%6
        add(n>0?'down':'up','Line '+(x+1)+' · '+rows[x].map(k=>c.place(k).name).join(', '),{group:'Air roads',hours:0},()=>{
          b.layer=x;c.log('You settle into a band of birds. '+rows[x].map((k,i)=>bearings[i]+' '+c.place(k).name).join(' · '))
        })
      }
      for(const {d,where,cost,withWind}of points(c,b))if(c.at!==where)add('fly'+d,d+' · '+c.place(where).name,{group:'Air roads',hours:withWind?0:1,disabled:cost>b.rain?'Too little rain.':'',hint:'Spend '+cost+' rain.'+(withWind?' With the wind.':'')},()=>{
        b.rain-=cost;b.wind='';c.move(where)
        if(!b.visited.includes(where)){b.visited.push(where);c.xp('wild')}
        c.log('In the middle of the journey something very solid gets caught up in your chest. You put it down carefully on a string of hills. It is a shed with several pigeons in it.')
        if(w.storm){c.give('formScale');c.log('A sheet of cloud isinglass is caught in the lee of your arm.')}
      })
      if(!b.wind)add('borrow','Turn the wind for one flight',{hours:0,cost:c.rank('lore')>=5?{}:{brewDross:1},group:'Air roads',hint:'Reverse direction until you take an air road. Free at Lore 5.'},()=>{
        b.wind=opposite(w.direction);c.log('A cold thread curls in the other direction. Your next flight runs towards '+b.wind+'.')
      })
    }
    const task=drops.find(([k])=>k===c.at&&!b.gifts.includes(k))
    if(task){
      const [at,line,text,item]=task
      const cost=Math.max(4,8-Math.floor(tact(c)/2))
      add('rain','Rain on the waiting ground',{group:'Drought',hint:line+' Spend '+cost+' rain. Heart and Speech help collect it.',disabled:b.rain<cost?'Gather moisture first.':''},()=>{
        b.gifts.push(at);b.rain-=cost;c.log(text+' '+cash(c,{[item]:2,coin:10,formScale:1})+'.');c.xp('heart',2)
        if(b.gifts.length===4)moment(c,'drought','Broke four droughts',
          'In the school at Ibis Gate the children have heard who you are. They draw pictures of rain falling from the hands of an enormous figure. When you see the drawings you realise none of them has ever seen you with a face.')
      })
    }
  }
}

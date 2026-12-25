// A lithic body is a sequence, not a cumulative equipment buff. Only its
// weathering surface sets the extra skill. Opposite neighbours resonate.
import {next,signs} from '../brew/signs.mjs'
import {assay,grade,hand} from '../brew/matter.mjs'
import {travel,price,bounded,diet,cash,route,outsideWeather,moment,changed} from './body.mjs'
const suitable='stone rock clay glass gem ore metal shell bone ceramic chalk crystal sand gravel mineral salt iron'
const faces=['wild','blade','craft','guile','lore','heart']
const terrain=[
  ['mine',5,'The fallen roof','There is daylight in the pit where none has been for a hundred years. A boy who went down on his own account to look for silver is visible trapped between two white slabs.','The slabs settle on your back. After they get him out he has time to tell you, before his father comes for him, exactly where to find the silver.',{gem:2,ore:3}],
  ['ruin',1,'The broken stair','A pilgrim with a wooden leg looks at the ninety-foot climb to the top of the tower, then sits down to put a second pair of socks on.','You stretch one foot to the other side and the pilgrims go safely across. You get a good look at the bottom of every boot on the road. Near the end somebody with bare feet stops a moment to leave you a kiss.',{iron:3,rope:2}],
  ['coast',3,'The gap in the breakwater','In the seaward wall a little blue triangle is getting larger by the minute. All the boats are in the water.','They come through in order, smallest first. When the last one is in you let the sea take the wall away. A child is sitting in the shallows with a little wooden boat. You keep the waves back for him too.',{formScale:3,formWire:1}],
  ['glass',4,'The leaning window','A woman points to the sky and makes a sign over her mouth. A sheet of glass that has been reflecting the forest since before the town was built is coming down like a tree.','For a day the forest stands on the soles of your feet. When the new frame goes up there is a small gap through which a live bird gets out.',{formCharge:3,formLife:1}],
  ['pass',0,'The thaw','Two wagons in the ditch, fifty sheep in the road. A loose wall of mud is moving down the slope towards a stand of bare trees.','When it is over you can see nothing but a smooth wet hillside. Your hands stick out of it like the stumps of two old trees. In each of them a small lamb, astonished.',{cloth:5,formMilk:2}],
  ['red',2,'The split in the furnace','There is a crack in the side which goes down and round and up. Every now and then when the men are off the floor a little red tongue comes out and looks for something.','For several hours you are the whole of the eastern wall. You hear the men talking quite plainly through the lining. At the end of the shift one draws a small black heart where he thinks your chest must be.',{formCoal:5,gem:2}]
]
const top=b=>b.slabs.at(-1)
const song=b=>b.slabs.filter((x,i)=>i&&next(x.s,3)===b.slabs[i-1].s).length
const rank=b=>top(b)?Math.min(3,top(b).g+Number(song(b)>0)):0
const delay=(c,b)=>Math.max(0,Math.ceil(b.slabs.length/2)-Number(!!c.state.gear.mount)-Number(c.trait('speed')>=2))
function loss(c,b){
  const s=top(b)
  if(s&&--s.lives<=0){
    b.slabs.pop();c.give('brewDross',2)
    c.log('The last of the '+c.item(s.id).name.toLowerCase()+' breaks away clean. Two lumps of spent earth. You are lighter by one coat.')
  }
}
export default {
  title:'The walking stone',short:'Stone',
  offer:'Swallow stone or metal in layers. Gain Guard, great hauling strength and the surface’s skill. Up to two extra hours per road unless mounted, fast or ringing. Impacts wear the surface. Empty stone has little strength.',
  birth:'Some men with a block and tackle guide you down onto the floor. Your first word sounds like a cart going by. There is a little blue vein through the heel of your hand. A man with no shirt on has run his finger along it twice already and had to be asked to leave.',
  init:()=>({slabs:[],ring:0,works:[],hour:0}),
  stats(c,b){
    const n=b.slabs.length,y=top(b)
    const t={guard:n,vigor:n*3,haul:n*2,might:n?n:-1,dig:1+n,stealth:-n}
    if(y)t[faces[y.s]]=rank(b)
    return t
  },
  view(c,b){
    return 'Inside out · '+(b.slabs.map(s=>c.item(s.id).name+' ('+signs[s.s]+', '+s.lives+')').join(' → ')||'bare stone')+'. Ring '+b.ring+'/9. Opposed neighbours '+song(b)+'. Road penalty '+(b.ring?0:delay(c,b))+'h.'+
      '\n\nGain the last layer’s skill until its impacts run out. Work, strike a chord, make a bell in the flesh. Each charge of ring cancels one road penalty. Places that need a wall · '+(terrain.filter(([k])=>!b.works.includes(k)).map(([k])=>c.place(k).name).join(', ')||'none left')+'.'
  },
  change(c,b){
    const d=delay(c,b)
    if(!b.ring&&d)return a=>{if(travel(a))price(a,'Stone',d)}
  },
  after(c,b,a,p){
    if(travel(a)&&b.ring)b.ring--
    if(c.hp<p.hp&&!a.id.startsWith('wear:')&&!a.id.startsWith('remove:')&&b.slabs.length){
      b.ring=bounded(b.ring+1+song(b),9)
      loss(c,b)
    }
    if(a.id==='rest'){
      b.ring=0
      if(b.slabs.length>=2&&['mine','pass','under','red','high','glass','ruin'].includes(c.at)){
        c.log('Your body rolls over in its sleep. In the morning a trench full of colour · '+cash(c,{ore:b.slabs.length,gem:song(b)})+'.')
      }
    }
    if(['ore','smelt','forge','wash'].includes(a.id)&&b.slabs.length&&changed(c,p).length){
      c.log('The stone shakes, hardens, rings. '+cash(c,{ore:1+song(b)})+'.')
      b.ring=bounded(b.ring+1,9)
    }
  },
  act(c,b,add){
    const n=b.slabs.length,s=top(b),hits=id=>grade(c,id)+2+Math.floor(hand(c)/4)
    if(n<3&&diet(c,add,'stone','Swallow a layer',suitable,'Swallow up to three layers. The last marrow sets your skill. A mount and Speed 2 each remove an hour of delay.',
      k=>{
        const i=assay(c,k)[1],loud=s&&next(i,3)===s.s
        return signs[i]+' · '+faces[i]+' +'+Math.min(3,grade(c,k)+Number(loud||song(b)>0))+' for '+hits(k)+' impacts.'+(loud?' Resonant.':'')
      },k=>{
        const i=assay(c,k)[1]
        b.slabs.push({id:k,s:i,g:grade(c,k),lives:hits(k)})
        c.log('You feel a thin layer moving out over your skin. '+faces[i]+' +'+rank(b)+'. '+(song(b)?'A low chord sounds from below.':''))
      },1))return
    if(n){
      add('slough','Split off '+c.item(s.id).name,{group:'Strata',hours:0,hint:'Lose the surface. Get spent earth and one pure salt if resonant.'},()=>{
        if(song(b))c.give('brew'+signs[s.s])
        c.give('brewDross');b.slabs.pop();c.log('You put a thumb in a seam and pull. The shell comes away in two great plates.')
      })
      add('ring','Strike your ribs',{group:'Strata',hint:'One impact. '+(3+2*song(b))+' charges of ring. Opposites sing louder. Rest ends ringing.'},()=>{
        b.ring=bounded(b.ring+3+2*song(b),9)
        c.log('A note runs through your bones to the ground and from there a long, long way off. '+b.ring+' fast roads.')
        loss(c,b)
      })
      if(n>=2)add('turnstone','Turn yourself inside out',{group:'Strata',cost:hand(c)>=6?{}:{brewDross:1},hint:'Reverse all layers. Free of earth with Craft + Focus + Assay 6.'},()=>{
        b.slabs.reverse();c.log('The sound goes on for a long time. '+c.item(top(b).id).name+' faces out now.')
      })
    }
    const task=terrain.find(([k])=>c.at===k&&!b.works.includes(k))
    if(task){
      const [at,i,title,intro,line,out]=task
      const match=s?.s===i
      add('wall',title,{hours:match?2:5,group:'Stonework',hint:intro+' Spend one impact. A '+signs[i]+' surface can bear the weight alone.',
        disabled:match||n>=2?'':'Bring two layers or a matching surface.'},()=>{
        b.works.push(at);c.xp('heart',2)
        c.log(line+' '+cash(c,{...out,coin:match?10:5})+'.')
        loss(c,b)
        if(b.works.length===6)moment(c,'wall','Made a bridge of your body six times',
          'A man from the survey comes with a roll of papers and a measuring cord. He would like very much to put you on the map. He has set aside the bottom corner for you and made six little drawings in brown ink.')
      })
    }
  }
}

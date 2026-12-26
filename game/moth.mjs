// Moth House off veil. Goods mothDust, mothSilk, mothHour.
// Deeds moth:friend, bell, hatch, line, twelve, album, parks, ring, weave, master, crowns,
// room, round, statute, charter/guild/strike, partition. Pattern Rooms at mothWard.
// :rafter gives a Hunt pin. :cats, :nine, :fold and :catloft/catroam/catquilt
// from the roof. A travelling familiar of origin 'roof' lends a badge to fairy.
import {species,hearts,frames,blushes} from './moth/book.mjs'
import {size,party,option,addPet,bedroom,profile,fatigue} from './moth/life.mjs'
import {cart,cartScene,street,dispatchLead,modify,after} from './moth/work.mjs'
import {rooms,patentScene,patent} from './moth/patent.mjs'
import {enrich,cloth,sewing,sewingScene,bonuses} from './moth/travel.mjs'
import {wildScene,field,rounds} from './moth/wild.mjs'
import {quilt,quiltScene} from './moth/quilt.mjs'
import {league,leagueScene} from './moth/league.mjs'
import {tests} from './moth/routes.mjs'
import {roofState,roofScene,roofActions} from './moth/roof.mjs'
import {catSchool,foster} from './moth/tenth.mjs'
import {roofTests} from './moth/rooftests.mjs'

const items={
  mothDust:{name:'Pillow dust',desc:'Six colours of soft dust from the bells of a dream. Used in preserves, the exercise yard and on the hatching quilt.'},
  mothSilk:{name:'Lunar silk',desc:'A single thread of concentrated sleep. Unwind at Moth House for cloth or use in the pattern rooms.'},
  mothHour:{name:'Folded hour',desc:'Sixty minutes in a tiny pleat. Spend at Moth House to refresh the entire loft and finish incubation instantly.'}
}
const routes=[
  [['upstairs'],roofScene,roofActions],
  [['sewing'],sewingScene,sewing],
  [['doors','door','turn','haven','post','portraits','column'],wildScene,field],
  [['loft','care','train','lessons'],profile,bedroom],
  [['quilt','partner','pair'],quiltScene,quilt],
  [['league','fixtures','rules','bill','bout'],leagueScene,league],
  [['cart','guest'],cartScene,cart],
  [['office'],c=>'Return to the Pattern Rooms to '+(c.f.challenge?'use the key.':'try another night shift.'),()=>{}],
]
const route=f=>routes.find(([pages])=>pages.includes(f.page))
function team(c) {
  const f=c.f
  return 'Team — '+party(f).map(p=>p.name+' ('+species[p.kind].name+' '+p.rank+(fatigue(c,p)?', asleep '+fatigue(c,p)+'h':'')+')').join(', ')+
    '. '+size(f)+'/36 species · '+Object.keys(f.won).length+' titles.'+
    (f.egg?' Egg '+(f.egg.due<=c.hour?'ready.':'in '+(f.egg.due-c.hour)+'h.'):'')
}
function scene(c){
  if(c.at!=='mothHouse')return patentScene(c)
  const f=c.f
  if(!f.serial)return '“There are things you dream of holding,” says Mo, “and then you wake up and there they are.” Three pairs of eyes watch you from a basket of washing. Choose your first familiar. You can find the others in the wild.'
  const view=route(f)
  if(f.page==='bout')return leagueScene(c)
  return team(c)+'\n\n'+(view?view[1](c):
    !f.hatches?'Befriend wild dreams behind the curtains. Visit the loft to train, change your team or find a partner. Two rank 1 familiars can raise a new one together.':
    'Mo folds a fresh pile of sheets. Under the table the young ones are busy finding out what they can do to a shoe.')
}
function actions(c,add) {
  const f=c.f
  if(c.at==='mothWard'){patent(c,add);return}
  if(c.at!=='mothHouse'){street(c,add);return}
  const nav=(...args)=>option(c,add,...args)
  if(!f.serial){
    for(const [id,blush,line]of [
      [1,2,'Stays up late to mend the whole team.'],
      [9,3,'Quick at drumming up focus and striking first.'],
      [34,5,'Scatters dust over the whole opposing team and reflects hits.']
    ]){
      const s=species[id]
      add('welcome'+id,'Take the '+s.name,{hours:1,group:'Mo’s basket',hint:hearts[s.heart]+' '+frames[s.frame]+'. '+blushes[blush]+'. '+line},()=>{
        addPet(c,id,blush,{origin:'Mo’s basket'});c.give('mothDust',2);c.xp('heart')
        c.mark('friend','Adopted a familiar from Mo’s basket')
        c.log('Mo shakes out the basket. Two little shapes go bounding off into separate dreams. The third settles comfortably on your shoulder. “That one used to bite.”')
      })
    }
    return
  }
  if(f.page==='house'){
    nav('doors','Explore the curtains','doors')
    nav('loft','Visit the loft','loft',()=>{f.filter=-1},'View traits, change your team, train and copy moves.')
    nav('quilt',f.egg?'Inspect the egg':'Visit the hatching quilt','quilt')
    nav('league','Enter the bedside league','league')
    nav('portraits','Read the field book','portraits')
    nav('cart','Inspect the day cart','cart',null,'Put your team to work in the waking world.')
    nav('sewing','Take a companion or sew gear','sewing',()=>{f.pattern=''},'Carry an awake runner for bonuses on the roads.')
    rounds(c,add)
    nav('upstairs',f.roof?'Resume the roof outing':'Follow the cats onto the roof','upstairs',()=>{f.pane=''},'Send awake runners after the nine lives of Mo’s old cat.','','The tenth life')
    add('brush','Brush out the bedding',{hours:2,group:'Housework',hint:'Collect two pillow dust.'},()=>{
      c.give('mothDust',2);c.xp('craft');c.log('The trick is to stop just as the shadows of the sleepers begin to show through the sheets.')
    })
    if(c.has('mothSilk'))add('unwind','Unwind lunar silk',{hours:1,group:'Housework',cost:{mothSilk:1},hint:'Make two cloth.'},()=>{
      c.give('cloth',2);c.log('Held up to the light one piece of cloth shows the moon waxing, the other waning.')
    })
    if(c.has('mothHour')&&(f.egg?.due>c.hour||Object.values(f.pets).some(p=>fatigue(c,p))))add('unfold','Open a folded hour',{hours:0,cost:{mothHour:1},
      hint:'Wake all sleeping familiars and finish incubation.'},()=>{
      for(const p of Object.values(f.pets))p.sleep=c.hour
      if(f.egg)f.egg.due=c.hour
      c.log('The room stays exactly as it is while the sun goes round it at an alarming speed.')
    })
    return
  }
  route(f)[2](c,add)
  if(f.page==='care')catSchool(c,add,f.pets[f.eye])
  if(f.page==='quilt')foster(c,add,f.egg)
  if(f.page!=='bout')nav('house','Back to Mo','house',()=>{f.glimpse=null},'','','Moth House')
}
export default {
  id:'moth',title:'Moth House',guide:{at:'veil',text:'Adopt a dream familiar, train a relay team and raise new species under Mo’s quilt.'},
  places:{...rooms,mothHouse:{name:'Moth House',links:['veil'],desc:'A lodging house with six enormous beds and several hundred very small ones. Along the walls a pulse of colour travels through shut curtains.'}},
  enrich,bonuses,items:{...items,...cloth},init:()=>({
    ...roofState(),
    escort:0,imprints:[],pattern:'',
    serial:0,pets:{},team:[],album:{},eye:0,other:0,leaf:0,filter:-1,page:'house',door:0,glimpse:null,
    havens:{},posts:{},finished:[],egg:null,hatches:0,locks:[],ring:null,won:{},fixture:'',division:0,
    work:false,visits:{},labours:0,guest:'',signed:false,lab:'desk',model:0,patient:'',cases:{},challenge:false,statute:'',rescued:[]
  }),
  scene,actions,modify,
  after(c,a,old){
    if(c.at==='mothWard'&&old.at!=='mothWard'){
      const f=c.f
      f.lab=f.page==='office'&&f.signed&&!f.statute?'office':'desk'
      if(f.page==='office')f.page='house'
    }
    after(c,a)
  },
  journal(c){
    const f=c.f
    if(f.egg)return 'Moth House at the Velvet Border. Egg '+(c.hour>=f.egg.due?'ready on the quilt.':'ready in '+(f.egg.due-c.hour)+'h.')
    if(f.ring)return 'A league fixture is waiting at Moth House. Return to play or concede.'
    if(f.roof)return 'On the roof of Moth House · '+f.attic.length+'/9 lives. Beat '+f.roof.t+'/'+f.roof.limit+'.'
    if(f.work&&!f.guest)return dispatchLead(f)
  },tests:[...tests,...roofTests]
}

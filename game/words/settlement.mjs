// A vote changes what can be named. No copies of field objects. Even after
// the geese change course, echoes and standing orders keep their addresses.
export const hosts={inn:'the inn beds',market:'the cloth hall',quay:'the ferry sheds'}
const houses=Object.keys(hosts)
const home=c=>c.at==='wdFlake'
const flight=f=>f.bank.snow[0]-f.bank.snow[1]
const station=(f,field)=>{
  const route=Object.keys(field)
  return route[(flight(f)+route.length)%route.length]
}
export function reach(c,field){
  const f=c.f
  if(f.end==='disperse'&&(home(c)||houses.includes(c.at)))return houses
  if(f.end==='flight'&&home(c))return [station(f,field)]
  if(f.end==='freehold'&&f.bank.beet&&(home(c)||['ruin','wdSchool'].includes(c.at)||f.taproots&&Object.hasOwn(field,c.at)))return ['beet']
  return []
}
export function moveIn(c){
  const f=c.f
  if(f.end==='freehold'){
    f.bank.beet=[1,2,3]
    c.log('“What did we bring out with us in the dirt?” The farmer pulls a root as big as her fist. You can see the figures of the schoolyard snow running up it. Try a spell on the beet at Stint, school or the Keep.')
  }
  if(f.end==='flight')c.log('A goose puts its bill through the cloud deck and points. “Wherever we cast a shadow,” translates Mole, “we can still make a living.”')
  if(f.end==='disperse')c.log('“There’s a knack to it.” Pern tugs hard on the thread in your hand. Somewhere a ferry pilot falls out of bed. You can name the pie tin, scales and fog horn from any of the three homes now.')
}
function reunion(c,add){
  const f=c.f,group='The white thread'
  if(houses.includes(c.at)){
    add('thread','Pull the white thread to Stint',{group,hint:'Spend 1 snow voice to call the square together. From there, follow any household’s thread back.',disabled:!f.bank.snow[2]?'Give the snow a voice.':''},()=>{
      f.bank.snow[2]--;c.move('wdFlake')
      c.log('One tug. The walls roll up like a pair of stockings. In the middle of the old square a kettle is coming to the boil on a much larger stove than the one you left.')
    })
  }else if(home(c)){
    for(const id of houses){
      const noun={inn:'pie tin',market:'scales',quay:'fog horn'}[id]
      add('thread'+id,'Follow the thread to '+c.place(id).name,{group,hours:0,hint:'Spend 1 voice from the '+noun+'.',disabled:!f.bank[id][2]?'Give the '+noun+' a voice.':''},()=>{
        f.bank[id][2]--;c.move(id)
        c.log(({inn:'The thread is tied to a loose button on Pern’s apron. She came three hours ago to borrow a cup of flour.',market:'A child in the cloth hall is unwinding the old square for the sheer fun of seeing who’ll come tumbling out.',quay:'A wet ceiling passes through your head. One of the tugmen has been keeping his spool in the bilge.'})[id])
      })
    }
  }
}
const crop=row=>row.map(n=>n>3?0:n*2)
export function lift(c,to){
  const f=c.f
  if(!f.ripens||f.ripens>to)return
  const row=f.bank.beet
  c.log('The beet comes up '+crop(row).join('/')+'. '+(row.some(n=>n>3)?'Something goes off in the field like a sack of paper bags. The village dogs scatter.':'A child who was standing on it when it grew gets a good look at the next county.'))
  f.bank.beet=crop(row);f.ripens=0
}
function farm(c,add){
  const f=c.f,beet=f.bank.beet,group='The sugar beet field'
  if(!beet)return
  if(!f.ripens)add('earth','Earth up the sugar beet',{group,hours:0,hint:'In 6h each quality doubles. Above 3 it bursts to zero. Spells can change the crop until then. Now → '+crop(beet).join('/')+'.'},()=>{
    f.ripens=c.hour+6
    c.log('You draw the earth up round the collar. The farmer knocks on it with one knuckle. Something inside there knocks back.')
  })
  if(!f.taproots)add('roots','Show the beet at the county fair',{group,hint:'Bring a beet at 6/6/6. Spend it to reach the beet by spell at every field station.',disabled:beet.every(n=>n===6)?'':'Grow or charge it to 6/6/6.'},()=>{
    f.bank.beet=[0,0,0];f.ripens=0;f.taproots=true
    c.mark('roots','Grew a beet as big as a village')
    c.log('They never get it to the fair. The roots go under every house in the county. The judges come here instead, one at a time, led by the white hairs tickling the bottoms of their boots. By the time the last arrives there’s a bare hollow full of rain. You can still talk to the roots.')
  })
}
export function settlement(c,add,field,job){
  const f=c.f
  if(f.end==='disperse')reunion(c,add)
  if(!home(c))return
  if(f.end==='freehold')farm(c,add)
  if(f.end==='flight'){
    const id=station(f,field)
    add('chart','Read the watch geese’s chart',{group:'Above '+c.place(id).name,hours:0,hint:'Each snow heat moves you one place forward. Weight moves you back. See the full circuit.'},()=>{
      c.log('Start at the inn. Count snow heat forward, snow weight back. The ends join.\n\n'+Object.keys(field).map(k=>c.place(k).name+(k===id?' (below)':'')).join(' → '))
    })
    job(c,add,id,true)
  }
}
export function forecast(c){
  const f=c.f
  return f.ripens?'Beet in '+(f.ripens-c.hour)+'h · '+f.bank.beet.join('/')+' → '+crop(f.bank.beet).join('/')+'.':''
}

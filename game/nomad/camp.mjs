// The hearth clock advances only on striking camp. Field trips and games spend
// ordinary hours. Four crossings per rider preserve four scenes from a life.
export const home='nomadLife'
export const join=xs=>xs.filter(x=>x!==''&&x!=null).join(' · ')
export const signed=n=>n>0?'+'+n:String(n)
export const fields=['mares','sheep','oxen','hay','felt','milk']
export const stocks=f=>join(fields.map(k=>f[k]+' '+k))
export const enough=(f,price)=>{
  const missing=Object.keys(price).filter(k=>f[k]<price[k]).map(k=>price[k]+' '+k)
  return missing.length?'Requires '+missing.join(', '):''
}
export const describe=obj=>Object.entries(obj).filter(([,n])=>n).map(([k,n])=>n+' '+k).join(', ')
export function pay(f,price){
  for(const [k,n] of Object.entries(price))f[k]-=n
}
export function grant(f,gifts){
  for(const [k,n] of Object.entries(gifts))f[k]+=n
}
export const schools=['the long table','the high saddle','the listening place']
export const motto=[
  'Everybody eats before anyone rides.',
  'We go where our own hooves will carry us.',
  'The animals know what the country needs.'
]
export const practice=[
  'Guests contribute 2 hay each crossing.',
  'Race and hunt with 2 extra wind. Shorter journeys.',
  'Resting range recovers faster. +1 to all taming attempts.'
]
export function custom(f,k,n=1){ f.values[k]+=n }
export const law=(f,k)=>f.laws.includes(k)
export function common(c,add){
  const f=c.f
  if(f.page&&f.page!=='play'){
    add('back','Back to camp',{group:'Camp',hours:0},()=>{
      f.page=''; c.log('A twist of smoke in the east, just where you left it.')
    })
  }
  if(f.page!=='play')add('out','Return to the Sorrel Sea',{hours:1,group:'Camp',hint:'Leave the cinder with the chimney bearer. Resume from this moment.'},()=>{
    f.page=''; c.move('steppe'); c.log('For a long while afterwards you smell the smoke on your hair.')
  })
}
export function tabs(c,add){
  const f=c.f
  for(const [id,label,hint] of [
    ['ride','Ride across the plain','Choose a neighbouring pasture and take the camp with you. No change of season.'],
    ['herd','Tend the herds','Trade, store fodder, raise animals and prepare for the crossing.'],
    ['string','Horses and training','Train your mount, pair bloodlines and choose a horse for the next crossing.'],
    ['games','Mounted games','Hunt, ride a race or play the sun game.'],
    ['path','Walk the country','Explore this pasture on foot. Follow local tracks and buried rivers.'],
    ['people','Other travellers','Find the three wandering hosts and their roads.'],
    ['song','The family song','Read the lives behind you and adopt a custom.']
  ])add(id,label,{group:'Household',hours:0,hint},()=>{
    f.page=id; c.log([
      'You lift the leather case from the map and pin down the four corners with knives.',
      'The animals come in very different colours but all smell of the same sun.',
      'A pair of ears pricks up at the sound of your footsteps.',
      'The white tails at the top of the playing pole lift in a wind you cannot feel yet.',
      'You drop the reins and step out of your boots.',
      'Someone has left a stick in the ash pointing north.',
      'The song keeper warms her drum in the mouth of the chimney.'
    ][['ride','herd','string','games','path','people','song'].indexOf(id)])
  })
}
export const age=f=>Math.floor(f.turn/4)
export const season=f=>f.turn%4
export const seasons=['First grass','Tall sun','Seedfall','Black frost']
export const fate=f=>f.turn>=16?'After the song':seasons[season(f)]
export const title=f=>join([f.rider,age(f)<4?'Life '+(age(f)+1):'The living',fate(f)])
export function clause(opts){
  const {group,hint,hours=1,cost,disabled}=opts
  return {group,hint,hours,cost,disabled:disabled||''}
}

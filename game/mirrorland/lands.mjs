import {neighbors} from './optics.mjs'

// id = the public place to take its impression. The first four are Ida's
// original plates, kept in the drawer even after another landscape is fitted.
// Crop, aspect and neighbour needs stay with the land, people with coordinates.
const stock=[
  ['oat','Oat Hill','gold','bread','might','The girls twist the last straw into a crown. It goes to the fattest mouse.'],
  ['pot','Big Pot','both','ore','craft','A country three streets wide, completely paved with the broken spouts of kettles. By moonlight you can whistle through the whole of it.'],
  ['ice','Ice Floes','blue','fish','sail','The ice is clear as gin. You can watch the white backs of divers rolling in their sleep on the seabed.'],
  ['pit','Wolf Den','dark','herb','stealth','The wolves have raised a boy. Since the age of five he has insisted upon laying a place at table for the postman.'],
  ['quay','Rushes','blue','rope','haul','No one can pull a boat here against the current. Grandparents wave goodbye to their children each morning, walk upstream by lunch and wait to be born.'],
  ['woods','Old Beech','gold','wood','wild','Whole trees come out of the forest on the first warm morning and stand in the road, dazed by the light. A girl with a switch turns them back.'],
  ['fen','Fat Wick','dusk','oil','sight','The bog lamps have young this year. Men marooned at night count the lights and subtract the litters.'],
  ['pass','Crook','gold','cloth','speed','A shepherd puts the point of his staff down in a gully and splits it open like a pea. Four caravans roll out, bells still ringing.'],
  ['mine','Hot Nail','blue','iron','dig','A blacksmith diving for cold takes a chain around his waist. His apprentices judge the depth by the colour of his bubbles.'],
  ['ruin','Spires','edge','iron','blade','Once a year the whole garrison turns its back. In the courtyard under the enormous willow two generals dance together.'],
  ['coast','Tidepool','both','salt','sail','The children crack shellfish as big as boats. When the shells let go their hinges the children have boats.'],
  ['glass','Pupil','twin','ink','spirit','You bend over a field of glass. In every furrow a little you bends down to see who has come.'],
  ['red','Clinker','sunset','iron','fire','At dusk the milkmaids skim the silver off the lava. Their gloves lie in the grass like five-fingered cakes of black bread.'],
  ['fell','Black Dog','dark','rope','stealth','The wall casts a long black shadow even without the sun. Gifts of bone and ribbon keep the shadow wagging.'],
  ['high','Bellows','sky','oil','warmth','A man pulls a tent peg out of the summit. The mountain blows down with a crack to the size of a boot.'],
  ['sun','Ibis','lonely','salt','speed','At high noon the nesting colony takes flight in perfect silence. There is the sudden and quite ordinary noise of the hens that were underneath.'],
  ['free','Arcades','both','cloth','guile','A printer runs off a fine edition of the city. People who have never left their district unfold their copies and go walking in the margins.'],
  ['vine','Red Milk','farm','bread','heart','It was a bad winter. The gnarled old vines came indoors to be nursed. This spring the grapes taste of the families.'],
  ['under','Black Sea','deep','oil','focus','There is a second surface a fathom under the first. The ferryman takes his daughter out and shows her where to knock.'],
  ['court','Thrones','court','ink','speech','On the green in front of the courthouse a crown is being fitted for a head that has yet to arrive.'],
  ['sky','Swifts','sky','cloth','luck','The birds make one nest between them large enough to catch the moon. From the rim you can look down into craters full of feathers.'],
  ['still','Pears','dusk','herb','heart','The dead come up from the water with their arms full of fruit. Each family shares a pear and a story about the living.'],
  ['clock','Platform','twin','ink','lore','The platform slides through a stationary train. Through its windows you see your own face on a journey you are yet to make.'],
  ['rim','Dry Fleet','edge','wood','haul','The first ship taken apart for firewood lives on as smoke. The sight of its sails swelling in a still room quite takes your breath away.'],
  ['jade','Red Wall','delta','fish','rain','The mangroves hoist their roots in unison. A fleet in full sail slips between, with a finger to spare.'],
  ['steppe','Stud','farm','rope','might','A mare drops her foal standing up. The foal has the roof of a little red house on its back.'],
  ['frost','High Ice','deep','fish','warmth','A tower of warm light plants its foot on the ice. Black tulips follow in the shape of a very large boot.'],
  ['spire','One Sky','court','ore','speech','Everyone in town flings a handful of flour out the window. For an instant a woman of prodigious size can be seen getting dressed.'],
  ['ink','Fine Sand','delta','ink','lore','The first footprints to come back are round and deep and clustered around the monuments of kings. Somebody gets out a drawing of an elephant.'],
  ['bone','Teeth','lonely','ore','blade','The setting sun goes between the ribs one by one. At the last rib the beast lets out a breath as long as a summer.'],
  ['orchard','Yearwood','sunset','herb','wild','In the time it takes you to cross a field the windfalls have grown into trees. You come home with a beard full of apple blossom.'],
  ['veil','Sleeves','dark','cloth','guile','All night in their sleep the seamstresses bring their needles together. By dawn three more marriages will have to be arranged.'],
  ['brass','Pits','whirl','gem','craft','A relentless little engine runs in the cellar under the works. They have never found a way to stop it. Here it has room to grow.'],
  ['miStair','Pasture','any','bread','speed','Two mares take the grass shoulder to shoulder. The only way to tell which is the reflection is to look at the way the blades bend after each mouthful.'],
  ['miLodge','Red Coats','sunset','iron','guard','The soldiers of the little country practise marching among the strawberries. One entire regiment breaks ranks in the presence of a large white butterfly.'],
  ['miFruit','Pie Fair','farm','bread','heart','An old woman puts a top crust on the village and cuts a little hole where the steeple can come through. A great brown smell of butter passes over the world.'],
  ['miBank','Strongbox','dark','gem','guile','The bankers are in the market for a night watchman. Every morning a few more coins are missing and a few more girls walk up to the factory gate and get jobs.'],
  ['miBar','Underwake','blue','fish','spirit','The ferries come in two at a time, keel to keel. The first mate, a competent young man with gills, serves on both.']
]
export const lands=Object.fromEntries(stock.map(([id,name,need,crop,aspect,story])=>[id,{id,name,need,crop,aspect,story}]))
export const needs={
  any:'anywhere',gold:'gold only',blue:'blue only',both:'both lights',dark:'dark',
  dusk:'dark beside blue',sunset:'gold only beside dark',twin:'both lights with another double anywhere',
  edge:'any light on outer rim',sky:'any light on top row',lonely:'gold only in a corner',
  farm:'any light beside a bread or herb landscape',deep:'blue only on bottom row',
  court:'any light beside two other landscapes',delta:'blue on a fork',whirl:'in a whirlpool'
}
export const original=stock.slice(0,4).map(l=>l[0])
export function fertile(f,r,i){
  const k=lands[f.tiles[i]]?.need, t=r.tones[i]
  const near=neighbors[i]
  if(k==='any'||k&&near.includes(f.tiles.indexOf('miStair'))&&f.graze===i)return true
  switch(k){
    case 'gold':return t===1
    case 'blue':return t===2
    case 'both':return t===3
    case 'dark':return t===0
    case 'dusk':return !t&&near.some(j=>r.tones[j]&2)
    case 'sunset':return t===1&&near.some(j=>!r.tones[j])
    case 'twin':return t===3&&r.tones.some((u,j)=>i!==j&&u===3)
    case 'edge':return !!t&&i!==4
    case 'sky':return !!t&&i<3
    case 'lonely':return t===1&&i!==4&&i%2===0
    case 'farm':return !!t&&near.some(j=>['bread','herb'].includes(lands[f.tiles[j]]?.crop))
    case 'deep':return t===2&&i>5
    case 'court':return !!t&&near.filter(j=>f.tiles[j]).length>=2
    case 'delta':return !!(t&2)&&f.board[i]>=3
    case 'whirl':return r.whirl.includes(i)
    default:return false
  }
}

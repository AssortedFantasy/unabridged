import {kept} from './storm.mjs'
import {origin} from './incense.mjs'

const item=(name,desc,slot,traits)=>({name,desc,slot,traits,tags:'sacred relic'})
export const items={
  wrBell:item('Bell with the sky inside','Goes off when something larger than you are comes near. At Amar a continuous roar.','charm',{vigor:5,spirit:2}),
  wrFlag:item('The hair of Amar','A standard that flies before any wind. Worn wound about the breast.','back',{speed:3,might:2}),
  wrFoam:item('A pair of snow feathers','Turn them over and the little white veins fill with seawater.','feet',{sail:3,speed:2,rain:3}),
  wrHook:item('Nerve hook','It tugs a little when held near a hand that wants to make a fist.','hand',{might:3,blade:1,dig:2}),
  wrCup:item('Water in my palm','The water runs upward along the life line.','offhand',{rain:2,fire:4,vigor:3}),
  wrFish:item('The fish of Grief','A flicker of a fin. Just behind it, a rush of bright scales under your skin.','charm',{wild:2,sail:3,luck:2}),
  wrSong:item('My six voices','What I say once I have said seven times, and the seventh may be heard as far as morning.','charm',{speech:4,spirit:3}),
  wrTimbrel:item('The seamless round','Stretched on a hoop of gold. Whatever is sounded here cannot be silenced.','tool',{focus:3,heart:1,lore:1}),
  wrathWheel:item('A white sun at my back','It rises with me. I feel its heat even at the bottom of the sea.','back',{fire:5,vigor:12,spirit:4}),
  wrMace:item('The end of Doru','My name beaten into the iron so many times that it might be mistaken for decoration.','hand',{blade:2,might:5,guard:2}),
  wrFlood:item('The river that killed a god','A running shoal under each foot. No current in the world can drown them.','feet',{wild:2,sail:5,speed:4,rain:4}),
  wrChild:item('The little copper pan','I feel the hammering of her little hand right through the brass of the handle.','offhand',{heart:2,speech:3,guard:1}),
  wrShard:item('An empty window','Carries the exact light that used to fall from the smithy roof in Amar. Look through all four fires after the war to use it on a drive.','tool',{sight:4,focus:3}),
  wrHorse:item('Sun mare','A stamp of her hoof loosens iron at the roots of mountains.','mount',{speed:4,haul:5,might:2}),
  wrCoat:item('Storm over my shoulders','Woven out of the dark feathers of the first night.','body',{warmth:4,rain:3,guard:2}),
  wrTongue:item('My other mouth','Blue paint in a little clay egg. The first word the woman ever spoke, with its own terrible weight.','charm',{guile:2,spirit:4,stealth:3}),
  wrLoaf:item('The bread of the other life','Very hot to the touch. It keeps its place in a bag, even an empty one.','tool',{heart:2,craft:2,warmth:2})
}
const deaths={
  wheel:['Nail him to the sky','A sun at my back · fire, vigor, spirit.',
    'I pound him flat against the sky. I take up the terrible remnant of him and hold it up between me and the sun. A coin of darkness over the face of the day.\n\nI put my thumb to the middle. I press. A little point of light. It burns through my thumb and I laugh. Another point of light. The bones of my arm are full of light. OUT THROUGH HIM, SUN. All at once the thousand holes are one great hole. I stand in it where my enemy was, and my shadow falls across the kingdom, and there is nothing in the air between me and the first of all mornings.','wrathWheel',
    'Now there is a white sun hanging low over the world. As I walk I see my shadow walking ahead of me in the long grass. Where I leap it leaps over a mountain.'],
  mace:['Beat his last heart out upon the world','The end of Doru · blade, might, guard.',
    'I come down out of heaven at a run. All the way down the wall I am beating his heart against the world. I have the great red thing by the end of a cord and at the end of each long swing I let it strike. Once for the woman with the shutters! Once for the boat made of doors! Once for every little spit of fat on the coal of a poor man’s hearth!\n\nI see his face come up for the last time in the metal of the world under my feet. “Little animal,” he says.\n\nI give him the little animal. I drive him through the iron with the heel of my little foot.','wrMace',
    'I strike the ground once for the pleasure of hearing how solid it sounds. Not a galloping vein left anywhere under it. All that iron mine to swing.'],
  flood:['Wash even his name from the deep','River shoes · wild, sail, speed, rain.',
    'I take him under like a stone between my teeth. Down past the anchors. Down past the houses that are the roots of the islands. Down where the whales have to stop singing to go any further in. There, in the bare bright place beneath the mass of the water, I let him out.\n\n“Give it all back,” I say. A voice under a world of water! I speak. HE BEGINS TO COME UNDONE. The names of the first lovers in Amar come tumbling out of him. Horses, sheaves of wheat, the white turn of a stair. All the things he has ever taken go up in a throng toward the air. I drive the water right through the last atom of him.','wrFlood',
    'Where I plant my feet in the air I hear the small sound of the sea through the pebbles in my shoes. The road goes out across the water, to the very edge.']
}
export function destroy(c,add) {
  const f=c.f
  if(!f.finish||f.end)return
  for(const [id,[label,hint,line,gift,tail]] of Object.entries(deaths))add('kill'+id,label,{group:'An end forever',hint:hint+' Destroy Doru utterly. This determines the last trophy.'},()=>{
    f.end=id
    c.log(line+'\n\nI LOOK FOR MY ENEMY AND HE IS NOWHERE.')
    c.give(gift)
    c.mark('dead','Destroyed Doru, husband of fire')
    c.mark(id,label)
    c.xp('heart',3);c.heal(c.maxHp)
    c.log((f.ash?'In the high place where the city was, my cry goes out alone. The sound of me comes back as the sound of every person I have burned. I take the sound into my mouth and blow on the sun till it goes white.':
      'And from the floor of Amar a great shout comes up over my head. The houses are empty. The whole country has come out to see what the sky will be like without him. Red Tam throws his yellow shirt up into the air and it goes on rising.')+
      '\n\n“'+f.cry+'!”\n\n'+tail+' I have '+c.item(gift).name+'.')
    f.finish=false
    c.move('wrCity')
  })
}
const friends={
  M:['Race Miri across the roof','The roof is flat. This is the first time the roof has been flat since they built the house. Miri has been up all night painting a white line across it. “First one over,” she says. “All the way round the world if I beat you.”\n\nOff we go. The tiles are still hot. At the end of the first length she takes her pin out and tears the line wide open. A black horse comes tearing out between us with the first white line of morning on its flank. I am on its back before the first light goes out of the tiles.','wrHorse'],
  Z:['Climb into the evening with Zet','He has made a pair of long wings out of throwaway night. Until the killing they had always had to import what little darkness they slept under in tightly tied sacks. The whole square is full of children in black coats. They all want to see us go up.\n\nI take a long run at the wall. My arms beat once. Down in the square a boy throws a black cap after me and over the wall I sail.','wrCoat'],
  O:['Let Ossa teach me her first word','She puts a little blue on my upper lip with the blunt end of a brush. Then she takes my hand and lays it at the base of her throat. I feel the beginning of the word as a little movement of the bone. We go outside to say it.\n\nAcross the whole width of Amar the dogs stop barking. A pane of glass a mile off goes over in the sun. She puts the paint away in a little clay egg and gives it to me.','wrTongue']
}
export function cityAfter(c,add){
  const f=c.f,group=f.ash?'The absence':'The first morning'
  const once=(id,title,text,gift)=>{
    if(f.morn.includes(id))return
    add('dawn'+id,title,{group,hint:gift?'Receive '+c.item(gift).name+'.':''},()=>{
      f.morn.push(id)
      if(gift)c.give(gift)
      c.log(text)
    })
  }
  if(f.ash){
    const lives=f.voice==='loose'?'\n\nAcross the lane somebody is setting out bread. I know the way that person cuts it. One good thick piece and then the little sliver to go with the last of the butter. I gave myself a life here. I left myself just time enough to cut the bread.':
      f.voice==='host'?'\n\nI count my shadows on the glass. Seven of them. All the lives I took into me went up the stair with me. All seven spoke the word.':''
    once('ash','Stand where the window was','I find a corner of light quite square in the field of ash. I put my shoulder against it as I did on the morning I went in. I see what the world looked like a breath before I burned Amar. A little pan. A pair of wet shutters on a white stair.'+lives+'\n\nI put the light away and walk straight up the sky. Look through all four fires to take the window as a companion at the Upper Fire.','wrShard')
    if(c.done('wrath:pane'))once('sill','Find out where the cattle go','I dig down through the ash until I come to the sill. A green shoot is pushing up against the stone. Beside it a print in the earth like a little heart cut straight down the middle.\n\nI put two fingers in the track. I have been sending the cattle here. It has been raining here.\n\nI leave the window open.')
    return
  }
  once('girl','Take back the sound of my name','She puts the copper pan in my hand. She has driven a hole halfway through it with the end of her hammer. Around the hole, smaller than the seeds of grass, are all the little letters of my name. I put the pan to my ear and hear her begin again.\n\n“How did you know,” I say, “where I was?”\n\nShe takes the hammer up again in both hands. “I started right at the beginning when there wasn’t anybody anywhere,” she says. “I called all the way up. I listened at every fire. Then you heard me.”','wrChild')
  once('Tam','Eat the first meal in the sun','We eat on the remains of the boat. The ham, the whole of it. A loaf in the shape of a sleeping dog with its feet in the air. Peaches in wine. A thousand people who want to hold the knife and tell us their part in the war.\n\nWhen they bring in the little stove everyone moves back just a little. Red Tam takes a coal in the tongs and holds it up before me. I look into the coal.\n\nFor the first time I see the inside of a tree.')
  for(const [k,v] of Object.entries(friends))if(kept(f,k))once(k,...v)
  if(f.voice==='loose')once('other','Knock on the door of my other life','I recognize the place at once. '+origin(c)[1]+'. The one who came out of the god with me has had it built all over again. I knock. On the other side I hear myself give the cry, a little hoarse now, a little out of breath, with all the sounds of a busy household rising behind me. Out comes my own hand holding a great loaf of bread.','wrLoaf')
}
const doors={
  inn:'I snuff the lamp at the bedside and lie there in a square of moonlight. On the floor at the foot of my bed a little black hound gets up and stretches. From Amar to the end of the room is one pace of a dog. I have been all that way.',
  mine:'A woman at the pan lifts a piece of hot metal out of the fire. You can see the shape of her whole arm through it and the shape of the place on her arm where a little boy has been learning to draw a horse.',
  coast:'In every tooth of the wave a boat of doors. Tam has taught the whole city to sail. The shore opens like a pair of hands and all the boats go sliding in.',
  sky:'I climb to the top of the last ladder and put my hand on the bare head of the morning. I can see the little boats coming up from below. I can see the edge of the world and a road going out beyond it.'
}
function ashes(c,k){
  // These are the people the player remembers pulling aboard, never survivors.
  const raised=id=>c.f.rescued.includes(id)
  if(k==='mine')return 'The woman at the pan wants to know why I am sitting here watching a pin go white in the fire. '+(raised('M')?'I tell her about Miri. How to get a woman twice my weight out of the sea with one hand. The way you have to get a grip on the bone above the wrist. I show her on my own arm.':'I draw the five towns of the Hand for her in the dirt with the toe of my shoe.')+' She pushes the work to the back of the hearth and sits down beside me.'
  if(k==='coast')return 'A shutter has washed up on Shingle Bay. I carry it the length of the strand and back looking for its fellow. Then I stand it up among the bonfires of the fishermen and cut Red Tam’s name into the wood. There is room underneath for his wife and his daughter. I never asked him their names.'
  if(k==='sky')return raised('Z')?'There is a black feather on the top step. I know what Zet would have made of it. I spread it out over the blue and for half a breath there is evening in the world. When I let it go it comes apart in the ordinary way of ash.':'On the Blue Stair the wind lifts a little ash out of my hair. I watch it rise until my neck hurts. I was sure I could see the plan of a street in it.'
  return 'The hound gets up from the settle. I have been saying “'+c.f.cry+'” to the apple logs in a voice too low for anyone else to hear. '+(raised('O')?'I remember the movement in Ossa’s throat when she took her mouth back. On my own throat I can find the very place.':'I lay the poker down where I found it.')+' He comes across the floor and leans his whole weight against my knees.'
}
export function epilogue(c,add){
  const f=c.f,k=c.at
  if(!f.end||!doors[k]||f.opened.includes(k))return
  add('look','Look through the fire after Doru',{group:'Every fire',hours:0,hint:'A final return to the place I heard them. One lesson and one door.'},()=>{
    f.opened.push(k);c.xp(k==='sky'?'lore':k==='coast'?'wild':k==='mine'?'craft':'heart',3)
    c.log(f.ash?ashes(c,k):doors[k])
    if(f.opened.length===4){
      c.mark('world','Looked through all the doors of fire')
      if(f.ash)c.log(c.has('wrShard')?'Four hot corners on the empty window. I can take it as a companion at the Upper Fire.':'Near the pit of Amar there was a window. I should go back and stand where it was.')
      c.log(f.ash?'I have been to all four fires. Into the glass at the bottom of the sky I carve one more name, my own. I am '+c.name+'. I am the last of Amar.':'The journey is accomplished. I put my hand out to steady the world as I step off.')
    }
  })
}

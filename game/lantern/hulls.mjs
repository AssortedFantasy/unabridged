import {at,square} from './optics.mjs'

export const weather={
  spin:['Rolling deck','Mirrors turn together every third beat.',3],
  bell:['Bad wiring','Switchable lamps reverse every fourth beat.',4],
  heat:['White squall','Lose a thread in light every fourth beat.',4],
  frost:['Black squall','Lose a thread in shade every fourth beat.',4],
  pack:['Blood in the water','Hunters get a second step on even beats unless one hits on the first.',2]
}
export const gifts={
  reel:['Silk reel','Recalling the hand lamp takes no beat.'],
  shear:['Tailor’s shears','Spend a beat to discard all ordinary hunters on each deck.'],
  turnkey:['Turnkey','Once on each deck step to your opposite square across the centre.'],
  plume:['Swift’s plume','Two extra beats on every deck.'],
  nail:['Nail of time','Arm the shutter for an extra instant switch on each deck.']
}
// All eight transformations preserve the ray geometry. Change handedness of
// mirrors on every odd quarter turn or horizontal reflection, not both.
const hulls={
  toad:{
    name:'Mother Toad',door:'B5',limit:15,
    rows:['.O...', '.#./.', '.....', '.\\.o.', '.....'],
    goals:[['B1',1,'Ladle','The cook had a rule against serving the dead. At midnight every bowl went back into the pot. You can hear a thousand spoons rapping on the inside.'],
      ['E3',0,'Salt','A little store of tears in a white jar. On the lid a sketch of an open mouth.']],
    foes:['A2','D5+'],lace:['E5',1],
    story:'The steam of a good thick soup fogs the air between your fingers. A black stripe of mould runs round the galley at high water.',
    heirloom:'the cook’s recipe for a dinner that feeds any number of people, provided nobody is served last'
  },
  print:{
    name:'The Goose Girl',door:'E3',limit:16,
    rows:['..o..','.#.#.','./.\\.','..U..','..O..'],tide:2,
    goals:[['A1',2,'Black type','The last word set before the press went down was the word LAND. You put it in your pocket.'],
      ['A5',0,'A wet sheet','Against the light you can read tomorrow’s news. Half a column of births and the usual prize for the biggest goose.']],
    foes:['B3+','E1'],lace:['C2',2],
    story:'Printing press on a sloop. A page of headlines slaps against the ceiling. The press keeps taking bites out of the floor.',
    heirloom:'the engagement notice the editor slipped into his own obituary'
  },
  orchard:{
    name:'November',door:'C1',limit:17,
    rows:['O...o','./.\\.','.#~#.','..~..','..O..'],
    goals:[['A4',1,'A faller','You hold the apple up by the stalk. Your arm stretches until your fingers brush the lake bed.'],
      ['E5',2,'The graft','Two kinds of pear and a single white tooth grow on the same bough. When you break it off the tooth comes too.']],
    foes:['C4+','D2'],lace:['B1',0],
    story:'The fruit ship carries her orchards alive. The crew sleep in hammocks slung under the lower branches, their little knives tied to their wrists.',
    heirloom:'a pressing of the orchard master’s last summer, warm enough to ripen a pear'
  },
  judy:{
    name:'Punch and Judy',door:'A1',limit:16,
    rows:['....O','..\\..','O~.~o','../..','.....'],
    goals:[['D5',0,'The stick','A thumb wrestles the stick away from a little painted hand. Judging by the applause you have won.'],
      ['E2',1,'The policeman','The policeman takes his helmet off and weeps. It is the first night of the season that he hasn’t been turned into sausages.']],
    foes:['D1+','B5'],lace:['B4',0],
    story:'Two little stages face each other across a row of benches. The audience choose who to watch and which of them shall get it in the neck.',
    heirloom:'a finger puppet with the captain’s terrible squint'
  },
  hen:{
    name:'The Iron Hen',door:'B1',limit:16,tide:3,
    rows:['.....','.O~/#','...~.','#\\.u.','.....'],
    goals:[['E4',1,'A live egg','Something turns in its sleep inside a shell of seamless brass.'],
      ['A3',0,'Tin nest','The name on the rim has been scratched out. You can see it quite clearly by the holes in the tin.']],
    foes:['A2+','D5'],lace:['D1',1],
    story:'Two hundred matching cages. A sign on each in beautiful script. DO NOT OPEN UNLESS THE CAPTAIN IS DEAD.',
    heirloom:'a photograph of the deckhands in their Sunday feathers'
  },
  veil:{
    name:'The Wedding Boat',door:'D5',limit:16,
    rows:['..O..','./~\\.','o~.~O','.#.#.','.....'],
    goals:[['A1',1,'Buttonhole','A rosebud wrapped in a lock of hair. There is a small wormhole in the middle of the rose.'],
      ['D3',1,'Old blue','You unpick the seam of the blue dress. Out falls a little pair of felt shoes.']],
    foes:['E5','E2+'],lace:['C5',0],
    story:'In the middle of the dance a hole opened in the lake and took the band. The dancers, who had paid for the whole night, kept going.',
    heirloom:'the black wax cylinder the fiddler made the day before she lost her hands'
  },
  window:{
    name:'The High Window',door:'A5',limit:22,
    rows:['..O..','./.\\.','o...O','.\\./.','..o..'],
    goals:[['E1',0,'Register of the dead','All these years you thought the toll was paid on the body. Here are the names of the dead crossed out, and in another column the weight of each shadow.']],
    foes:['C5'],lace:['C3',2],bailiff:'E5',
    story:'A house with a single high window above the waterline. Inside, a very tall man in a white shirt is setting the table for one. A black hand rests on each of his shoulders.',
    heirloom:'the brass weight against which all the dead were measured'
  }
}
export const names=Object.keys(hulls).filter(k=>k!=='window')
export const relic=id=>hulls[id].heirloom
export function makeCard(c,hull,hard,gift){
  const possible=Object.keys(weather).filter(k=>k!=='spin'||/[\/\\]/.test(hulls[hull].rows.join('')))
  return {hull,hard,gift,orientation:c.rand(8),wind:hard?c.pick(possible):''}
}
export function build(card){
  const s=hulls[card.hull],a=card.orientation
  const transform=p=>{
    let x=p%5,y=Math.floor(p/5)
    if(a>=4)x=4-x
    for(let i=0;i<a%4;i++)[x,y]=[4-y,x]
    return 5*y+x
  }
  const coord=s=>square(transform(at(s)))
  const tiles=[]
  Array.from(s.rows.join('')).forEach((v,i)=>{
    tiles[transform(i)]=!!(a%2)!==(a>=4)?({'/':'\\','\\':'/'}[v]||v):v
  })
  return {id:'fleet',name:s.name,story:s.story,weather:card.wind,limit:s.limit,door:coord(s.door),
    rows:[tiles.join('')],goals:s.goals.map(([p,...rest])=>[coord(p),...rest]),
    foes:s.foes.map(p=>coord(p)+(p.endsWith('+')?'+':'')),
    lace:[coord(s.lace[0]),s.lace[1]],bailiff:s.bailiff?coord(s.bailiff):'',tide:s.tide||0,
    tip:s.bailiff?'Trap the bailiff in crosslight on two different squares. He crosses water, checks for a trap, takes a step toward you and checks again. A touch costs one thread.':'Return to the door. Each lost thread stays lost across decks. Bring the lace to recover this vessel’s heirloom.'}
}

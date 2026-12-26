import {hands,faces,times,senses} from './field.mjs'

// A whole sense is one line. Preserve cell order when touching the prose.
// Every object must be something all four impulses can act on, even in a poem.
export const voices=[
  [
    ['sun','the sun','Small enough to shut in a fist, hot enough to show the bones.'],
    ['coin','the coin','In the water it wriggles like a tooth in a loose gum.'],
    ['lilac','the lilac','The back door is open. The bush has come partway in.'],
    ['ladder','the ladder','The upper rungs are full of gilders. Over each head a little storm of gold.'],
    ['pigeon','the pigeon','There is a blue satin sheen to its neck, the colour a mouth goes under water.'],

    ['drum','the drum','A fat sound, with a flea in it where the skin is split.'],
    ['drip','the drip','Somewhere on the other side of the wall a man is counting along.'],
    ['hymn','the hymn','Three voices continue to the end. Two start the next verse.'],
    ['whistle','the whistle','All down the street at once the shutters go bang.'],
    ['noon','noon','Twelve cuts of the chisel and the boys run out for pies.'],

    ['silk','the silk','The shawl is so fine it takes me a minute to know my palm is wet.'],
    ['soap','the soap','Suddenly I have hold of my own wrist.'],
    ['ring','the ring','On the inside a whole line of writing has worn down to a tickle.'],
    ['thorn','the thorn','Under the dug-up nail my little red heart can be seen beating.'],
    ['bee','the bee','We have a small intimate disagreement. She leaves me her knife.'],

    ['grease','the grease','Things are swimming in the pan that never could swim in life.'],
    ['steam','the steam','Everybody in this room is made of onions.'],
    ['wax','the wax','A sweet thread of it running through the day. In and out like a stitch.'],
    ['hay','the hay','Summer, flattened, tied in bundles, poking me hard in the eyes.'],
    ['dust','the dust','At the bottom of each breath a little white village collects.'],

    ['lemon','the lemon','The back of the mouth fills up with weather.'],
    ['salt','the salt','I have been putting my wet head on somebody else’s shoulder.'],
    ['wine','the wine','There is a wasp at the bottom. He has died in a fighting posture.'],
    ['blood','the blood','Well, I know this penny. The mint is in my cheek.'],
    ['rain','the rain','Copper off the roof, then a little run of sugar from the pear tree.']
  ],[
    ['fire','the fire','The girl jumps through. For an instant the soles of both her feet are visible.'],
    ['mirror','the mirror','Every woman here holds a little grey pond upright in her hand.'],
    ['widow','the widow','She stands in the glass adjusting her mouth. Stop. Try again.'],
    ['moon','the moon','Half of it caught like a fishbone at the back of the street.'],
    ['sky','the sky','A man leans out on a plank to mend a split in the blue.'],

    ['pin','the pin','I can hear it fall through two floors of dancing.'],
    ['laugh','the laugh','The top note comes out through the nose. I would know him in a battle.'],
    ['bell','the bell','They have stuffed an old stocking down its throat for economy.'],
    ['hound','the hound','Four little nails on the roof above my bed. A pause. Four more.'],
    ['chisel','the chisel','Now on my left side. Now coming back to take a little more from the right.'],

    ['glove','the glove','It is forbidden to lay a bare hand on a runner. I have him by the ear.'],
    ['scar','the scar','A hard white worm writhes out when he lifts his arm.'],
    ['hair','the hair','The brush is still full. I have to sit down a minute.'],
    ['pulse','the pulse','It is the quick double beat of a man pretending to sleep.'],
    ['chip','the chip','A sharp little crumb. It has my dimple.'],

    ['perfume','the perfume','Rose, rose, rose, rose, under it the reek of a punctured purse of eels.'],
    ['bay','the bay leaf','The little run of warm green over the back of my neck.'],
    ['lilies','the lilies','Six bouquets. I put them all outdoors and the street goes bad.'],
    ['dung','the dung','He has passed the stables. The horses know him for an apple man.'],
    ['moss','the moss','First there is no scent at all. Then it is a year later.'],

    ['almond','the almond','I push it into the hole where the tooth was. There. A fine fit.'],
    ['sugar','the sugar','In the baths, everything you eat is just on the point of melting.'],
    ['soup','the soup','There is only one person who knows what seasoning this lacks.'],
    ['snow','the snow','Black on one side where it fell on the chimney pots.'],
    ['lime','the lime','It eats a hole in the tongue exactly big enough to put a word through.']
  ]
]
export const face=(f,i)=>f.side===1||i>=4?1:0
export const verb=(f,i)=>(face(f,i)?faces:hands)[i%4]
export const word=(f,i,p)=>voices[face(f,i)][p]
export const phrase=(f,i,p)=>verb(f,i)+' '+word(f,i,p)[1]
export const line=(f,i,p)=>'I '+phrase(f,i,p).toLowerCase()+'.'
export const location=p=>times[p%5]+' / '+senses[Math.floor(p/5)]
export const aimText=(f,aim)=>Object.entries(aim).map(([i,p])=>
  (f.pos[i]===p?'✓ ':'')+phrase(f,+i,p)+' ('+location(p)+')').join(' · ')
export function field(f,off=0){
  const columns=times.join('   /   ')
  return (face(f,off)?'RYE':'HAND')+'    '+columns+'\n\n'+senses.map((s,y)=>{
    const cells=[]
    for(let x=0;x<5;x++){
      const p=y*5+x,i=f.pos.slice(off,off+4).indexOf(p)
      const noun=word(f,off,p)[0]
      cells.push(i<0?noun:'['+verb(f,i+off).toUpperCase()+' '+noun+']')
    }
    return s+'    '+cells.join(' · ')
  }).join('\n\n')
}
export function poem(f,pos=f.pos){
  return pos.map((p,i)=>line(f,i,p)).join(' ').replace(/(\. )(I )/g,'$1$2')
}

import {book,brief,consume,id,row,spare,wardrobe} from './book.mjs'

// A fitting solves the measurements. After a day in service one feature of
// that exact piece can become a permanent local preference alongside fashion.
// Keep the keys stable. The selected field, not its position, survives in saves.
const tests={
  Tunic:{
    motif:['stripe','stripes','Mara goes over the side. Someone calls out “Third hand!” and throws the rope exactly a yard downstream of her. “See?” she says when you haul her in. “They knew who it was. They know how far I can swim.”'],
    fit:['loose','loose fit','Mara hooks a thumb into each gusset. The new boy slides his hands in beside hers. Together they swing a sack over the rail. “First day here I broke half the eggs in the county.”']
  },
  Shirt:{
    weave:['twill','twill','There is a burr in the shirt. Ruth works it along the slant of the rib until it rolls off the edge like a field mouse down a furrow. She has a palmful in ten minutes.'],
    edge:['stitch','saddle stitch','There is a neat cut through the stitches at the knee. Ruth plucks a single loop out with her teeth and the next holds fast. “Tell your cutter the wire fence lost.”']
  },
  Cape:{
    edge:['wax','proofed edges','Ibb has planted a little row of cress under the dripping edge of the thwart. Every seed has come up outside the boat.'],
    weft:['hemp','hemp weft','Ibb hauls a broken spar to the gunwale in a sling made of the cape. The cloth has drawn so tight in the water that you have to take the pin out of the shackle to free it.']
  },
  Gown:{
    fast:[true,'fast dye','Dene takes a coloured gown out of a wash with the sheets. The sheets come up white. She holds them to the window. “Good. We can have flowers again.”'],
    edge:['button','button stands','A man with one good hand shows you how he can dress without calling for help. He does the buttons up and undoes them in the course of the same story, five times.']
  },
  Coat:{
    edge:['quilt','quilting','Tim puts a cup of water in the chair and runs down the steps. One drop on the floor. He runs up with his old coat on. You can track him all the way to the top.'],
    fit:['lined','lined fit','Tim tips out a great many feathers from his old coat. He used to sleep in it between jobs, in a chicken house. He tells you about his first night under the stars in the new one.']
  },
  Robe:{
    ground:['black','black ground','The magistrate asks if the witness looks afraid. Margit leans her black sleeves on the black rail. “Ask my hands,” she says.'],
    edge:['patch','patch pockets','Under cover of the folds Margit has slipped a petition out of one pocket and into another. It goes through three courts before anybody thinks to ask after it.']
  },
  Apron:{
    weft:['wool','wool weft','A coal jumps out of the firebox. Ban taps the tiny hard bead it leaves in the wool. “Used to have to chase them all the way down to the floor.”'],
    fit:['close','close fit','Ban threads herself between two hot pans and comes out the other side with the apron clean. She reaches under the table and hands you a long fork. “Back you go.”']
  },
  Dress:{
    weave:['felt','felt','Lale comes down the orchard path with six girls in tow. They have found out that if you stand very still in a felt dress the bees will walk all over you picking up the pollen. Nobody has said a word about a bride.'],
    ground:['red','red ground','“I was afraid they’d think it was a wedding.” Lale lifts the hem. There is red juice halfway to her knee. “We trampled the fruit in our good things. Half of them thought it was my birthday.”']
  }
}

const options=r=>Object.entries(tests[r.k]).filter(([key,[value]])=>r[key]===value)
export const request=k=>Object.values(tests[k]).map(([,s])=>s).join(' or ')
export function inUse(c,t,r){
  const road=c.f.roadClothes??={}
  road[t]={piece:{...r},due:c.hour+24,choice:''}
  return options(r).length?' Come back in a day to see which detail catches on.':
    ' For a local sample, bring a second piece with '+request(r.k)+'.'
}
export function standard(f,t){
  const ref=f.roadClothes?.[t]
  return ref?.choice?tests[ref.piece.k][ref.choice]:null
}
export function matchStandard(f,t,r){
  const ref=f.roadClothes?.[t]
  return ref?.choice&&r.hand&&r[ref.choice]===ref.piece[ref.choice]
}
export function afterWear(c,add,name,introduce){
  const t=c.at,ref=c.f.roadClothes?.[t]
  if(!ref||ref.choice)return
  const act=row(add,'A day’s wear · '+name)
  const {piece,due}=ref,k=piece.k,ways=options(piece)
  if(!ways.length){
    const r=wardrobe(c,true).find(x=>x.k===k)
    const gap=!r?.hand||!options(r).length?'Bring a hand-cut piece with '+request(k)+'.':
      c.wears(id(k))&&!spare(c,id(k))?'Take the piece off first.':''
    act('second','Supply another '+book[k].name.toLowerCase(),(r?brief(r)+'. ':'')+'Give this copy without a fee. Test it for a local premium in a day.',()=>{
      consume(c,r)
      c.log('“You’re back! What have you changed?” You put both pieces on the table.'+inUse(c,t,r))
    },gap)
    return
  }
  for(const [key,[,title,story]] of ways){
    act('sample'+key,'Set the local example for '+title,'Piece #'+piece.number+'. +2 local points for '+title+' on any hand-cut work. Choose one detail permanently.',()=>{
      ref.choice=key
      c.log(story+'\n\nThe next time a cutter here asks for a sample of '+title+', this is what they’ll get.')
      introduce(c,t)
    },c.hour<due?'Try again in '+(due-c.hour)+'h.':'')
  }
}

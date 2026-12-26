// The lock ring runs clockwise Mill → Toll → Orchard → Slip. An opening
// resolves the surface current, then the underground tide. Only the former
// carries punts. At equal heights unmoored boats trade places.
export const basins=['Mill','Toll','Orchard','Slip']
export const routes={
  flour:{
    title:'Bread round',start:[4,2,3,1],red:[1,2],blue:[3,0],tide:'000000',limit:6,
    story:'Bea wants fresh bread at the orchard before milking. Her brothers want the empty tins back in time to bake for the afternoon. On the far boat a dog is waiting to see which way breakfast goes.',
    end:'The dog arrives first. The children on the steps know this means there is bread. Bea sends each of her brothers a slice buttered on both sides.',
    pay:{bread:2}
  },
  print:{
    title:'The borrowed alphabet',start:[2,4,1,3],red:[2,1,3],blue:[1,0,2],tide:'00+00-00+00-',limit:10,
    story:'There is enough type on the river to print one side of a petition at a time. Take the letters round to the tenants and bring the same ones up to print the reply. The long s and the f must travel separately.',
    end:'Two pages on a warm stone. Both sides, even the householder who objects to the very existence of the river, have signed a request for a second alphabet.',
    pay:{ink:1}
  },
  nettle:{
    title:'Uprooting day',start:[1,1,4,4],red:[3,1,2],blue:[0,3,1],tide:'0--0+00-0+0',limit:11,
    story:'Lady Nettle asks for passage to her summer pasture. Her roots will not go under the bridge unless her crown goes round the long way. You send a boy ahead to explain this to the sheep.',
    end:'Roots and crown meet again on the far side. Her Ladyship gives a great rustling sigh. “One wants a change of view now and again. All along that bank it’s nothing but bottoms.”',
    pay:{herb:2}
  },
  coal:{
    title:'A hot supper for the watch',start:[5,0,3,2],red:[1,3,0],blue:[3,1,2],tide:'++0-00-0+0-',limit:10,
    story:'Each side is on watch against the other. If the two crews meet on a dark bank they will quarrel. Get them both fed and bring the warm bricks back to the stove.',
    end:'Two men in opposite uniforms come down to the water with the same complaint. “We never got a spoon.” They sit up together until morning, whittling six apiece.',
    pay:{oil:1,fish:1}
  },
  snow:{
    title:'The last ice',start:[3,4,2,1],red:[2,0,3,1],blue:[0,3,1,2],tide:'-0+0--00+0-+0+',limit:13,
    story:'The ice merchant has bought a piece of the old winter for a woman in the lying-in room. Carry a cache ahead, exchange it halfway and bring some back for the man who cut it.',
    end:'On the white sheet, a dark curl of hair no longer than your thumbnail. Anet puts the last little piece of winter between the woman’s lips.',
    pay:{salt:2}
  },
  trial:{
    title:'The flood charter',start:[1,2,3,4],red:[2,1,2],blue:[0,2,0],tide:'-0+0--00+0',limit:10,
    story:'A novice lockkeeper has a rehearsal on dry land with two little tin boats and a trough. You are being examined in the great flood. The assessor perches on a roof, wearing a mackintosh over his good suit.',
    end:'Both boats pass under the assessor’s feet. He takes his hat off. Once with the right hand for the lockkeeper. Once with the left for all the people who will pass this way.',
    pay:{coin:5}
  }
}
export function frame(id){
  return {levels:[...routes[id].start],pos:[0,2],got:[0,0]}
}
export const destinations=id=>[routes[id].red,routes[id].blue]
export const won=(id,v)=>destinations(id).every((path,i)=>v.got[i]===path.length)
export function opening(id,v,i,gate,tied=-1,ice=false){
  const levels=[...v.levels],pos=[...v.pos],got=[...v.got]
  if(gate!==4){
    let a=gate,b=(a+1)%4
    if(levels[a]<levels[b])[a,b]=[b,a]
    const equal=ice||levels[a]===levels[b]
    if(levels[a]!==levels[b]){levels[a]--;levels[b]++}
    for(const [from,to] of equal?[[a,b],[b,a]]:[[a,b]]){
      const j=v.pos.indexOf(from),k=v.pos.indexOf(to)
      if(j>=0&&j!==tied&&(k<0||equal&&k!==tied))pos[j]=to
    }
  }
  const tide=routes[id].tide[i]
  if(tide==='+'||tide==='-'){
    const a=tide==='+'?2:0,b=2-a
    if(levels[a]>0&&levels[b]<5){levels[a]--;levels[b]++}
  }
  destinations(id).forEach((path,j)=>{
    if(path[got[j]]===pos[j])got[j]++
  })
  return {levels,pos,got,slide:!!v.slide&&!ice}
}

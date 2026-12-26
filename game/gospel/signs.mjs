// There is one of each sign in the world. Your tongue is the tenth socket.
// A sign remains where it was put even after the event it made possible.
export const rooms={
  gospelHouse:['bell','bread','cock'],
  gospelSteps:['oven','board','string'],
  gospelLip:['net','surf','sail']
}
const signs=['Teeth','Heat','Breath','Speech']
export const startSigns=()=>({bell:'Speech',bread:'',cock:'Breath',oven:'Heat',board:'',string:'',net:'Teeth',surf:'',sail:''})
// First line is also the preview when the gift changes hands.
const miracles={
  bell:['bell',
    'The bell bites off its clapper. A small, embarrassed sound. It works the broken end about its mouth, looking for a good place to spit.',
    'The bronze grows pale. In every house on the spit the little fire irons swing toward the chapel.',
    'A stiff draught comes downstairs. It smells of the lane behind the slaughter yard where, eighty years ago, they dug the pit to cast the bell.',
    '“Lift up your hearts.” This was the first thing it heard in the pit. Very faintly, if you put an ear to the rim, it goes on. “No, lift with your legs. You’ll have a rupture.”'],
  bread:['first loaf',
    'A seam opens along the bottom of the loaf. In it you can see a bite taken out of the world, the exact width of a boy’s shoulders.',
    'Ice runs off the loaf like butter. There are hollows under the crust. A prayer laid down here seven winters ago is coming loose.',
    'A fine wheeze comes out through the slashes on top of the loaf. Flour turns in the air. For a moment you see the lungs of a man asleep on his side.',
    '“We were all together then. Why is it when they tell about the famine they never tell how nice it was to sleep all in one bed?”'],
  cock:['weathercock',
    'The iron cock reaches down through the thatch to peck at a visiting hat. The owner returns the compliment with a crust of his own.',
    'The cock runs red on its spindle. A flock of starlings turns, turns again and settles on the roof to warm its little round feet.',
    'Up in the rafters a wind begins. It blows at the altar from six directions at once. Even a word caught under a plate would lift.',
    '“Foul from the west. Foul from the north. Vile from the south. From the east a little soft rain such as fell on you the day you were married.” Nobody here is married.'],
  oven:['oven',
    'A row of pearly knobs like the keys of a spinet. Nothing comes out of this oven whole.',
    'The oven takes fire. A woman with a blistered arm brings her face close to the opening to inspect the colour of the bricks.',
    'Out of the oven comes a generous updraught. Every empty sack puts on the figure of the person who last carried it.',
    '“Nine loaves went in still crying. Six loaves went in laughing. All came out the colour of money. Why do I remember the ones that cried?”'],
  board:['butcher’s block',
    'The block begins to hollow itself. It sends out long, curled staves like apple peel. A fleet of little bowls gathers in the shavings.',
    'The wood sweats pitch. You remember a dark, hot room of resin between the bark and the tree, though you have never been in one.',
    'The block floats a foot off its trestles. A pair of kitchen boys lie down beneath it to see what they’ve written on the underside.',
    '“Wrong grain, Bet. For years I have wanted to tell you. Saw with the grain.” Bet puts down her saw. “But then the butter runs off.”'],
  string:['sausage skin',
    'Little rows of teeth take hold of the pegs. The skin works its length along the line. Next door they take in the washing.',
    'Fat rains into the yard. There is a brief but very thorough attendance by dogs.',
    'An empty pudding swells to the size of a brewer’s horse. A boy lets go of the tail. It bangs about impatiently under the eaves.',
    '“God keep us. God make us clean. God show us the way home.” A short silence. “Did I do it right? I’ve only ever heard it backwards.”'],
  net:['seine',
    'Each knot has the teeth of a pike. The whole net strains toward the lip. Bet keeps a hand on the corks.',
    'An extravagant lattice of fire runs down the shingle. The sea boils in little diamonds. There is a smell of hot hair.',
    'A lung opens in every mesh. A thousand tiny breaths draw the gulls down low enough for you to see the red spots on their bills.',
    '“A little fish leaps a big fish eats a little fish leaps a big fish eats.” At each knot the story forks. Every version is true.'],
  surf:['surf',
    'The sea eats three yards of beach in one bite. With a toothpick of driftwood it gets most of a jetty out from between its grinders.',
    'A wide hem of steam unfurls. The ice at the corners of Sweeting’s mouth begins to soften.',
    'The water holds itself up like a sheet at a window. Out where you would expect the horizon you see a line of unlit houses.',
    '“My darling. My darling. My darling. My darling.” Bet takes off her boots and, up to her knees in water, gives the answer. “I am here.”'],
  sail:['altar cloth',
    'A hundred mouths pick out the embroidery. A saint’s gold eye passes from lip to lip like a sweet.',
    'Gold letters rise clean off the cloth. High above the sea the birds fly briefly through the word FORGIVE.',
    'The cloth fills like the cheek of a trumpeter. Two strong women on the sheet take long steps into the air.',
    '“Under here.” You lift the cloth. “See?” There are dozens of initials scratched on the underside of the hem. “Everyone always thinks they’re the first.”']
}
export const noun=k=>miracles[k][0]
const tell=(k,v)=>miracles[k][signs.indexOf(v)+1]
export function inventory(f){
  return Object.entries(rooms).map(([at,keys],i)=>{
    const held=keys.filter(k=>f.sign[k]).map(k=>noun(k)+' — '+f.sign[k])
    return ['Chapel','Kitchen','Lip'][i]+': '+(held.join(', ')||'empty')
  }).join(' · ')+'.'
}
export function miracleActions(c,add){
  const f=c.f
  for(const k of rooms[c.at]){
    const old=f.sign[k], v=f.hand
    if(!old&&!v)continue
    const label=v?(old?'Trade '+v+' for '+old+' at the ':'Give '+v+' to the ')+noun(k):'Taste '+old+' from the '+noun(k)
    add('kiss'+k,label,{hours:0,group:'Miracles',hint:v?tell(k,v).split('. ')[0].replace(/[.?!]$/,'')+'.':'Carry it on your tongue. The '+noun(k)+' falls still.'},()=>{
      f.hand=old;f.sign[k]=v
      if(v==='Speech')f.words[k]=true
      c.log((v?tell(k,v):'You put your tongue to the '+noun(k)+'. ')+
        (old?(v?'\n\n':'')+({
          Speech:'Other people’s words pile up behind your teeth.',
          Teeth:'Three hundred teeth come in at once. You find you can fold them down.',
          Heat:'The roof of your mouth is as hot as the sand under a fire.',
          Breath:'Something in your mouth is blowing out to sea.'
        })[old]:''))
    })
    if(old==='Speech'&&!f.words[k])add('hear'+k,'Hear the '+noun(k),{hours:0,group:'Miracles'},()=>{
      f.words[k]=true;c.log(tell(k,'Speech'))
    })
  }
}

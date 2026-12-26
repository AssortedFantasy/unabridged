// Played on three separately editable strips. A short strip holds its last
// position. Witnesses 0..5 use the six lamp towns in the order in plates.mjs.
export const crew=['Orris','Hip','Sedge']
export const room=['Stage','Pit','Box','Flies','Wardrobe','Cellar','Roof']
export const paths=[[1,2,3,4],[0,2,5],[0,1,6],[0,4,6],[0,3,5],[1,4],[2,3]]
export const fire=[-1,2,1,5,4,2,0,1,4,3]
export const start=[0,1,3]
export const notes=[
  '0033045436', // first digit = starting room, then nine moves
  '1040155436',
  '3444045436'
]
export const shots=[
 [1,2,'00.','The fourth foot','Lorn',
 'On the floor of the empty stage is the mark of an iron foot. Just here, between Orris and Hip, somebody has planted a ladder. You can see three more marks where they moved it to get the angle right. The fourth goes a little way through the boards.\n\n“Where did you get our ladder?” asks Dobbin. You point to the other side of the wall. “Quite right. Well then. Who put up the one inside?”'],
 [2,3,'.44','A good coat','The inn',
 'Hip has got her hand inside a sleeve and Sedge has the cuff. They give a pull and the coat goes suddenly heavy between them. It is a very good coat. Out of one pocket fall two pennies, a piece of string and a folded diagram of a room with crosses for the doors.\n\n“My father always hangs his coat up before he comes in,” says Dobbin. “He owns a hat as well. That’s what he wears when he wants to go unrecognised.”'],
 [2,4,'304','Snow in June','The Red Cantons',
 'An order for snow. Orris empties the basket. Hip looks up into a fall of fluttering white shreds and puts her tongue out. Sedge has come to the back of the wardrobe and is reading the orders there, holding each to the light.\n\n“Do you know what we used for snow?” Hip asks.\n\n“The old tickets.”\n\n“Old, nothing. They had our names on them. Somebody’s been cutting up the wages.”'],
 [4,6,'010','The red flag','Copper Delve',
 'Here the picture jumps. You might easily think Orris stepped on Sedge’s foot. Look at the boy’s hand. A little red pennant. Look at Hip in the pit. She is trying to show him something in the dark by pretending to dry her own hair.\n\n“The lamp,” she says. “It was raining in the lamp. Someone had to get up there and cover it. That flag means hold everything.”\n\nAnd for thirty whole seconds they do.'],
 [5,7,'454','The latch','The Last Court',
 'Hip is in the cellar. Turn the lamp down a little. On the inside of the door there is a small spring catch of polished brass. A hand comes through the door, trips it, and snaps it back. Orris and Sedge are at the other end of the passage. Between them, on the floor of the wardrobe, a pool of lamplight is growing round the feet of a very short girl.\n\n“I don’t know that dress,” says Dobbin. “I’ve been looking all this time at the hand. That is a dress I grew out of when I was six.”'],
 [6,7,'555','One inch more','Stillwater',
 'All three down in the dark together. Someone has put a piece of glass across the mouth of the cellar. The reflection of the little girl comes out to meet them. As she comes she is growing taller. She has a basket of notices pinned to the front of her dress. Each of the notices has a date. Each date is the night of a fire.\n\nA man with a hat in his hand puts a little chalk line on the inside of the door, one inch higher than the last. “Very good, Dobbin. Again tomorrow.”']
]
export const blank=()=>({reels:[[],[],[]],who:0})
const at=(r,i,b)=>r[i][Math.min(b,r[i].length)-1]??start[i]
export const inFrame=(r,b)=>start.map((_,i)=>at(r,i,b))
export function found(r,[a,b,pose]){
  for(let x=a;x<=b;x++)if(inFrame(r,x).every((z,i)=>pose[i]==='.'||z===+pose[i]))return x
  return 0
}
export const planText=([a,b,pose,title,city])=>title+' · '+a+'–'+b+' · '+pose.split('').flatMap((x,i)=>x==='.'?[]:[crew[i]+' in '+room[+x]]).join(', ')+' ('+city+')'
export function damage(r,i){
  const burns=[]
  for(let b=1;b<=9;b++)if(at(r,i,b)===fire[b])burns.push(b)
  return burns
}
export const out=r=>start.every((_,i)=>at(r,i,9)===6)
export function score(r){
  return shots.map(s=>found(r,s))
}

export const court='draughtsCourt', table='draughtsTable', stairs='draughtsStairs', bench='draughtsBench'
export const rivals={
  pearl:{name:'Pearly Bunt',law:'street',depth:1,style:'greedy',pay:3,
    hint:'Beginner. Grabs the biggest score in reach. Eight free tips.',
    open:'Pearly unfolds a mattress across the wet step for you. Each Board of Health stamp on it makes an excellent playing square.',
    win:'Pearly is delighted. “Now find somebody wearing trousers with pockets.” She shows you how to cut a notch in your bedpost that looks like a perfectly natural accident.',
    loss:'“Unkind of me to win the first one.” She shows you the beds she made, and then, in a different tone, the beds you gave away.'},
  tanner:{name:'Fay the Tanner',law:'river',depth:2,style:'shove',pay:6,
    hint:'Pushes a whole line through gaps. Favours knockouts.',
    open:'There is a crescent of red in every one of Fay’s nails. “Play it like we do down by the vats. The whole river goes past you, fish and all.”',
    win:'A pair of sisters lift Fay off the bench by her elbows to make room for a paying customer. “One more,” she says from the air.',
    loss:'Fay flicks the fallen rings over the lip of a pot. They come back up a uniform and lovely nut brown.'},
  porter:{name:'Mr Orris',law:'stair',depth:3,style:'wall',pay:8,
    hint:'Builds solid walls in the valuable corners.',
    open:'Mr Orris brings his own tall chair. He has been paid to sit in it, day and night, until the house behind it is sold.',
    win:'Mr Orris offers you the chair for an hour. Up there you can see the courtyards of eight other houses, all at play.',
    loss:'You shake his hand. It has the great solidity of a joint of beef. He is already looking past you for the next game.'},
  sister:{name:'Sister Birch',law:'cold',depth:3,style:'book',pay:9,
    hint:'Beds count against you. She sets traps two pushes ahead.',
    open:'“Now on the island none of us wants to touch the sheets. Especially in winter.” The sister is home on her first furlough in twenty years. It will be three days before she makes it out of this street.',
    win:'“I used to play against the devil. Once a week. You have his way of using both hands.” She asks very shyly if she may copy your play.',
    loss:'“It isn’t enough to make a man uncomfortable,” she tells you. “You must leave him nowhere else to sit.”'},
  ducal:{name:'The little duke',law:'moon',depth:4,style:'book',pay:12,
    hint:'Fights for the centre. Studies four pushes ahead.',
    open:'The little duke sticks her tongue out and bites down very gently. Her enormous father, who has brought her out disguised as a pastry cook, mirrors the gesture exactly.',
    win:'Her father slips you an extra pie. “You’ll be down in the history books, you know. Probably in the little bit at the bottom, but it’s something.”',
    loss:'“Can we take this one home?” Her father shakes his head. “Won’t get any better playing the same people over and over.”'},
  mina:{name:'Mina Lent',law:'clock',depth:4,style:'book',pay:18,
    hint:'The champion. Outside squares walk after each button push.',
    open:'Mina Lent sits down to defend the mattress. Under her big gold name pin you can see four smaller holes where she tried it and didn’t like the effect.',
    win:'Mina takes a very long time to unpin the little gold mattress and slide it across the counter. Her thumb comes away yellow. “Don’t wear it to sleep.”',
    loss:'Mina takes your score sheet upstairs for the collection. There is always a light up there, at the end of a row of lightless windows.'},
}
export function card(f,key){
  return f.records[key]||{win:0,draw:0,loss:0}
}
export const beaten=f=>Object.keys(rivals).filter(k=>card(f,k).win)
export const room=(c,add,id,label,at,log,hint='')=>add(id,label,{hours:0,hint,group:'Crow Court'},()=>{c.move(at);c.log(log)})

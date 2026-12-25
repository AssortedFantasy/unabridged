// One person's "tryst" can be another person's service to a superior.
const threshold={
 Pike:{
   guest:'She’s wearing a man’s plain blue shirt with the sleeves turned up and nothing on her feet. Without the three inches of burnished heel you’re used to she comes just about up to your nose. She stands on the threshold and asks you in as though she were some distance away.',
   tue:'Linn looks at me and drops her candle. There’s a small ridiculous fire in the passage. We stamp it out between us. “I thought I’d killed you,” she says into the dark. “Well,” I say, “how much do you want to try again?”'
 },
 Fig:{
   guest:'She waves from the bed when you come in. “Please don’t tell them I’m here. I’m meant to be personally seeing to the insertion of an enema into a mule belonging to a man who once tried to have me whipped. I told my boy where to put it. I didn’t specify into whom.”',
   tue:'I find her on her stomach in the middle of the bed, studying a picture of herself with no clothes on and trying with the tips of her fingers to make the same extraordinary shape in the sheet. “My God, look,” she says, sitting up at once. “That arse. I wish I’d known at the time.”'
 },
 Veil:{
   guest:'He’s got down as far as a short linen shift and a pair of sock suspenders with little clocks on them. “An opportunity for you to run away,” he says quite pleasantly. He turns his back and counts from ten to one.',
   tue:'He hears me turn the knob and begins, “My very dear old friend.” Then he sees me, and says, in a very businesslike voice, “Off with it.” I look down at my hand on the knob. Five good fingers. “What?” I say. “The face. I’d like the one I remember.”'
 }
}
function relation(c,k){
 const f=c.f
 if(f.tue)return 'bought'
 if(c.state.flags.pair?.away&&!c.state.flags.pair?.friend)return 'other'
 if(c.job==='edge'||c.past==='siege'||c.done('host:victory'))return 'rank'
 if(c.job==='barter'||c.count('coin')>=60)return 'rich'
 if(c.job==='house'||c.job==='waste'||c.count('coin')<5)return 'poor'
 if(c.past==='cell'||c.done('heist:trial'))return 'crook'
 if(c.past==='field'||c.job==='hand'||c.job==='field')return 'worker'
 if(c.past==='court'||c.job==='oath'||c.fame>=20)return 'seen'
 return 'easy'
}
const play={
 Pike:{
  rank:'Every order she gives, including the quiet one about her mouth, comes out at the same pitch as the orders from the hill the winter you watched the road for movement. You stop her.\n\n“Oh, God. You went.” She sits on the boards and puts her hands over her head, the very thing you want to do. “I went too. I didn’t think you could be old enough.”\n\nYou spend the night working out how many times it was possible for either of you to have done for the other in the course of that long and exceptionally fatiguing war. It’s not a night either would have forgone.',
  poor:'“I’ve had the girl wash your things and put you something out for tomorrow.” She’s bought you, without trying them on you once, two pairs of drawers, a thin shirt for summer and two good thick ones for putting on underneath. The girl comes right in and starts to unlace you. Linn has to send her out again.\n\n“Look, I know I come over like a brigadier when I’m trying to be kind. But I’ve had the beast off your back and there isn’t a button that matches any other bloody button.”',
  rich:'She opens her mouth very carefully to let you see that the teeth are all there. When you look away she tips your chin back with a finger. “Isn’t this how you do it? My father used to get people with money to come right up and feel the back ones.”\n\nShe has a high, bright laugh, pitched to give the most offence in the smallest possible time. You discover to your astonishment that the back teeth are gone.',
  worker:'A long time goes by in which all you do is get the hard leather off her ankles and work at the places that stick. She’s keenly embarrassed about the sores until you show her how the work leaves the same marks on a different part of the body. She kisses each in turn. You lose count of the apologies.',
  bought:'I back her into her own bedroom and out the other door into the butler’s pantry, going on making her back up till the cutlery drops on the stone floor and everybody in the house knows where we are. “You were never to have been there,” she says when we’re steadier. “I was willing to pay whatever they asked for you. I thought once I’d bought you I could set you free.” It takes quite a while to explain about the price of my brother. By morning she has sent for the original bill.'
 },
 Fig:{
  poor:'All her life somebody else has been there to say there’s more downstairs. She hears what your belly has to say and sends for a breakfast for six at once. You eat more slowly than seems humanly possible. When the girls come in to change the basin she lifts the counterpane high over the empty tray. She has been hungry herself, once, and can’t bear that anybody should know.',
  worker:'When she opens the drawer for a handkerchief you see a little diagram made up of crosses and circles. You recognise the going price for a full day at the harvest and the sign for a half share against the name of a girl who’s gone sick. The basket in which they sent up the wine has her name on it too. “Go on,” she says. “I was wondering how long it would take us to get down to what I do for a living.”',
  seen:'“They’re going to be right along here at six to see how much of us they can find in bed together. If you go over by the lamp you’ll get your name in it.” After a while you hear what she’s not telling you. She wants very badly to be in it herself. When the door opens she gives you a look of delighted complicity over the white back of her shoulder.',
  bought:'“I used to tell my husband there’s a place on a reflection, just there, where you can get hold of it and pull right through.” She puts two fingers inside the edge of my ear. Her ring is beautifully cold. “I was coming to find you that night. You know that, don’t you? Did nobody tell you who got your brother into that tree?”',
  crook:'She has a little game of asking to be forgiven. The first three things she tells you are invented. After the fourth she seems in danger of falling off the bed. “If I tell a priest, he’s got to let me off. The great advantage of telling you is that you might actually make something of it.”'
 },
 Veil:{
  rich:'You can hear him going through the contents of the bag while you wash yourself. When you come back in he’s shovelling the coins frantically off the bed. The sound ought to make you furious. “My dear,” he says, “you’re going to tread on an absolute fortune in a moment and I’m damned if I can remember which bit belongs to you.”',
  poor:'He asks what he ought to leave you on the washstand. It’s several minutes before it occurs to him that you might have come here for the pleasure of his company. Without a word of apology he puts his hand over his eyes and sits down on the lid of the linen chest. You sit down beside him. He leans against you in a kind of shock.',
  bought:'“You can have the one I’m using or the one you’ve got on yourself if you’d prefer.” He asks me if I remember how we used to do that at the back of the counting house, for a whole afternoon passing for one another. I remember the great exhilaration of slapping myself across the face in the person of a man who could order me to be put to death. “Let’s have a go,” I say.',
  crook:'“What would you have done,” he asks afterwards, “if I’d called in the porter when you first came into my office?” He didn’t forget the name, he tells you. He knew it the instant the figure came up crooked in the last column. And then, wrapping his bare legs in the warm sheet to go and get a drink, “It’s an awfully long time since I’ve had anybody stay who I wasn’t absolutely certain would be there in the morning.”',
  rank:'He’s particularly interested in the number of times you got paid before it all went quiet. A matter of a missing decimal point on a contract he wrote up some years ago. Long after he’s asleep you’re lying awake trying to remember whether it was three or four times and whether this is the bastard who owes you nine months’ wages.'
 }
}
export function tryst(c,k,plain){
 const f=c.f,l=relation(c,k)
 f.arrangement??={};f.arrangement[k]=l
 let line=play[k][l]||plain
 if(l==='other'){
   const partner=({S:'Sella',J:'Joa',M:'Moth'})[c.state.flags.pair.away]
   line='“Do they know?” It’s the first time anybody here has mentioned '+partner+'. It comes as such a shock that you give a loud, quite unconvincing laugh.\n\n'+({
     Pike:'“My husband used to sit at the foot of the stairs whittling a little stick. People would come to him for the loan of his knife on the way up.” She asks you to have somebody come and tell her, just once, if her presence is going to hurt anybody. The word once, she says it twice.',
     Fig:'“Have you noticed,” she says, “that the person who asks you that invariably has something in mind for which it would be very convenient if you had already made the necessary arrangements?” She’s turned her wedding ring round with the stone inside her palm. It leaves a small, square mark under your ear.',
     Veil:'“I thought I’d ask. In case I should be wanting to send a hamper to the wrong address.” In the middle of the night he wakes you from a deep sleep to ask it again.'
   })[k]
 }
 if(l==='poor'&&k==='Pike')c.give('cloth',3)
 if(l==='poor'&&k==='Fig')c.give('bread',3)
 if(l==='crook'||l==='worker'&&k==='Fig'||l==='bought')f.secrets[k]=1
 return threshold[k][f.tue?'tue':'guest']+'\n\n'+line
}
export function privateDebt(c,add,k){
 const f=c.f,x=f.arrangement?.[k]
 if(!x||x==='easy'||f.vows?.[actor(f)]||f.end)return
 const group='Between us'
 if(!f['answer'+k]){
  const question={
    poor:'“Will you tell me the first thing you’d like to have bought for yourself? No kindnesses now. A plain answer.”',
    rich:'“What’s the most you’ve ever paid to be forgiven something?”',
    rank:'“They weren’t all dead. What did you say to the ones who weren’t?”',
    bought:'“If I could give you one more face, one you could keep for good, who would it be?”',
    seen:'“Who’s the last person you’d like to see you with your clothes thrown over my chair?”',
    crook:'“There’s some quite important people in bed this minute praying you don’t tell me anything else. Who am I going to have the most fun with?”',
    worker:'“When did it start to hurt?”',
    other:'“Do they know?”'
  }[x]
  add('answer'+k,'Say the thing out loud',{group,input:{label:question,limit:100},hint:'Your answer stays between you.'},words=>{
   f['answer'+k]=words||'I don’t know'
   c.log(question+'\n\n“'+f['answer'+k]+'.”\n\n'+({Pike:'Linn repeats it very softly, once. “I don’t know if I’m going to be good at this. It feels like waiting to find out if a thing I’ve done in a different country has cost somebody their life.”',Fig:'“Right,” she says. “I am going to pretend that wouldn’t have occurred to me in a hundred thousand years.” Her nose wrinkles at the bridge. When she plays faro, you realise, there’s a perfectly good way of taking her for every penny she’s got.',Veil:'“That’s going to be a terrible bore for you if I turn out to be unreliable,” he says. Then he gives you the name he used to use for the men to whom he owed the largest sums of money. It’s just one syllable, a very common name.'})[k])
   c.xp('heart',2)
  })
 }
}
function actor(f){return f.tue?'tue':'hand'}
export function later(c,k){
 const f=c.f,s=f['answer'+k]
 return !s?'':'\n\n“'+s+'.” '+({Pike:'You thought she was asleep. The exact words you gave her, in the little level voice she uses to tell the horse she’s coming in at the side.',Fig:'The words still mean the same thing to her. You find it quite difficult to say if that’s true for you.',Veil:'In all the years you know him he never once offers to put it in writing.'})[k]
}

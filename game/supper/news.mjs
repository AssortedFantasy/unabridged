// Once per old line, on another occasion with both neighbours delighted.
// Each account pays in the materials of the people concerned.
import {name} from './people.mjs'
const reports={
 '01':['The fish lamp','At first the babies slept through to sunrise. Then they began to wake up for the part where the little fish gets away. Bina is cutting out a new ending in which all the fish go to bed.','oil'],
 '02':['The first word','Cor comes in with a lump of type on a string round his neck. Just the letter R. Ando quotes one of the twins, at length, with a very good growl.','ink'],
 '03':['An afternoon off','Ando took such a long bath that his fingertips puckered. Dulcie reports that the youngest has developed a taste for playing with the little glass fish on her cap.','herb'],
 '04':['An egg to a basket','The ferry has changed the rules. Everything that travels two to a basket is still eggs, but eggs now travel free only if accompanied by a hen. Ando has bought a hen.','coin',3],
 '05':['Down the ways','The oyster boat is so soundly built that the first thing Fara does with it is turn it upside down and sleep through a downpour beneath it.','corePeg'],
 '06':['A wolf in the nursery','The wolf works very well if you remember to growl. Ando forgets to growl. Two small voices under the cradle do it for him.','cloth'],
 '07':['A secret pipe','Following that leak took them up through the attics and down into the forgotten cistern below the privy. Hedd would like you to know that you now have running water. Ando would like you to be quite sure to boil it.','wood',2],
 '12':['The lantern papers','The privy is the best place in the building for reading now. By popular demand Cor prints a joke at the bottom of every slip. Bina tells you one a little too rude to set in type.','corePaper'],
 '13':['The new light','An inquiry into the missing lamp at the mayor’s stable ended abruptly when the mayor’s mother let it be known that she uses the water stairs after her bath.','oil'],
 '14':['Seven years of oil','The arrears came in eight barrels. Two had to be lowered down the outside of the house. Ebb took her fee in kind. She has enough for the rest of her working life.','oil',3],
 '15':['Who owns the shell','A second oyster seller has filed an objection to the new lamp. “He says the colour makes his oysters look dead,” says Fara. “They are dead,” says Bina.','coreFlake'],
 '16':['A cold swim','The children liked the swimming queen so much that Gil has had to give her a bathing costume. Bina sewed it. There are scarlet ribbons on the knees.','cloth'],
 '17':['Boots in the chimney','The sweep brought them down this morning. One has a family of wrens in it. You let them tell the story twice and they agree on everything except who kissed whom first.','coreCurl'],
 '23':['The next wedding','Cor’s mother has read the ending. She wants to know who wrote it. “That’s how I got my start,” says Dulcie. There are eleven more novels under the bathtub.','corePaper',2],
 '24':['A printer’s apology','Cor brings you a corrected bill. “Read the little bit at the bottom.” In type scarcely large enough to see, he apologises to all the kings in the wrong order.','ink'],
 '25':['The first day’s takings','Fara put up her last poster at the entrance to the fish hall. Cor sold the first dozen oysters himself while she stood on the ladder, watching her new stall open for business.','salt',2],
 '26':['A second printing','Gil takes the creased bill from his pocket. Beside his own name there is now a new one in equally large type. COR, who printed this.','corePaper'],
 '27':['The tide mugs','Hedd made a hundred. Cor painted every number on each by hand. After the firing they discovered that the dates run backwards if you drink with your left hand.','coin',5],
 '34':['The soap case','The company has agreed to repay the women one bar at a time. Dulcie keeps the first one wrapped in a towel to show people. “That’s the smell of victory.”','herb',2],
 '35':['An appointment','Every week Fara comes round with some small excuse. At last she has found a proper one. She’s learning the work and she needs somebody to practise on. Dulcie turns her palms up, very pink.','oil'],
 '36':['The verse about the bishop','They have remembered the second verse. The bishop has a bicycle. Neither can tell you what a bicycle might be.','coin',2],
 '37':['A sitting bath','They sold the first three. The fourth is in Dulcie’s room. She can walk right into it and sit with the water exactly up to the first button on her cap.','coreSheet'],
 '45':['The ditch','A letter from home. The council has filled it in to build a public hall. Fara has put down their names to plant a tree in front of the door.','wood',2],
 '46':['The princes','The queen takes the barge. The princes have Sundays with their father. Ebb has been appointed to hear the appeal of the river, which would like the barge off its back.','coreWax'],
 '47':['A clause in the will','Hedd has made out a lease for the kitchen in your name. One clause entitles her to come in at odd hours and knock on the walls.','corePaper'],
 '56':['The monster’s wages','Someone has left a little purse for the crab at the stage door. Since no one can tell which crab it was, they have agreed to give it to the cook.','coin',6],
 '57':['A new shade','The lavender sank in the glaze. On the next pot it came up black with a purple light under the rim. Hedd wants another twenty tubs of shell by morning.','coreDye'],
 '67':['A palace burning','The army melted in the teapot. One brave little soldier stuck to the inside of the spout. Hedd brings him in, still holding his spear, to be presented for a medal.','coreWax']
}
export function news(c,add,k,a,b){
 const f=c.f,t=f.meal
 if(f.news.includes(k)||t.fresh?.includes(k))return
 const [title,story,id,n=1]=reports[k]
 add('news'+k,title,{hours:0,group:'Catch up',disabled:[a,b].every(i=>t.happy.includes(i))?'':'Delight both '+name(a)+' and '+name(b)+' at this meal.',hint:name(a)+' and '+name(b)+' · '+n+' × '+c.item(id).name},()=>{
  f.news.push(k);c.give(id,n);c.log(story)
  for(const i of [a,b])if(!f.invited.includes(i)){f.invited.push(i);c.log(name(i)+' invites you back for a meal.')}
  t.chat=[];t.dish='';t.round++
  if(f.news.length===8){c.mark('stair','Heard the news of eight households');c.give('supperAlbum');c.log('Cor has printed a little book of the life of the stair. The dedication is all yours.')}
 })
}

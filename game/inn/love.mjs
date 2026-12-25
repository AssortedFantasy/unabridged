// One household at a time. Intimacy is elective. Friendship shares all
// the outings, the house project and the mechanical rewards.
import {list,names,trust,knows,holds} from './common.mjs'
import {far} from './ache.mjs'
const dates={
  lin:{
    pair:'bell',plan:'Take the new bell out for a trial',ask:'“Come up to the old keep with me. I want to try her in a place with a bit of air round it. Bring a rag, would you? Or some way of getting above the wall.”',
    first:'ruin',trial:'The little bell in Linnet’s hand is making the stone knights turn their heads. “One clear note is all I need. I can’t have the lot joining in.”',
    methods:[
      ['Muffle the clapper',{cloth:1},null,'A soft tap with a moment of perfect clarity at the centre. Linnet nods and turns to you. “Is that how it sounds to you when I speak?”'],
      ['Hoist the bell above the parapet',{},c=>c.has('rope')||holds(c,'knFold'),'Above the wall the sound spreads out so quickly that you feel it as a drop in the air. Linnet catches your wrist before you can step back into space.'],
      ['Ask the little trumpeters to answer',{},c=>c.done('key:house'),'The mouse cavalry ride out in half sections to place the trumpeters at equal intervals. The note comes round the wall at a gallop. The pigeons follow it.']
    ],
    fork:'“One day I’d like to hang a bell where the river took Mam. It could sound for the boats, or it could ring for the dead.”',
    choices:[['For the boats','“I think so too. Warn the next one off.” You go down to the quay measuring the distance between each pair of lampposts.'],['For the dead','“For the ones that never got a funeral.” You spend the walk down to the quay thinking of names.']],
    effects:['Learn the shortcut into the customs hold.','Recruit the dead singers for the customs raid.'],
    second:'quay',meet:['Rig a signal buoy','Call the names at the water'],
    together:['You brace the chain while she splices it. A boatman whistles from the other bank and raises his lamp twice.','She starts with her mother. You put in Pim. A man in the passing boat calls out three names so quickly you barely catch them. For hours the bell goes on ringing.'],
    love:'It is raining very gently. She lifts her palm against the rain and asks if she can kiss you. Her silver tooth is cold and the point of her nose is wet. For the rest of the day you are profoundly aware of your mouth.',
    plain:'“I don’t have many friends I haven’t made bells for,” she says. You walk home under one coat.',
    feast:'Jaw has to put his head in through the window to hear the words. Linnet has forgotten hers. She takes a little hammer out of her sleeve and rings them on the buckles of your belt.',
    room:'A bell hangs over the door, full of old socks. Linnet says she gets quite enough of the things at work.',
    work:'Cast buckles with Linnet',cost:{ore:1},pays:{iron:1,coin:2},skill:'craft',
    letter:'I went down to the water again. Eleven children were watching a boat with a white sail, hoping it would hit something and they could ring the bell. I showed them how to test the chain instead.'
  },
  reed:{
    pair:'twins',plan:'Take a half day on the tide',ask:'“Will you come to Shingle Bay? They’ve taken down all my marks. I have to prove that the sea came up to the top of the chapel. Bring ink or a sharp eye.”',
    first:'coast',trial:'The chapel is full of wrack. Someone has been along the wall with a scraper and a considerable grievance.',
    methods:[
      ['Wash the stone with ink',{ink:1},null,'It catches in the little grooves of an old drawing. Two stick figures in a boat, one reaching for the cross on the roof. Reed laughs till they have to sit down.'],
      ['Read the barnacles',{},c=>c.rank('wild')>=2||holds(c,'atPass'),'A dead barnacle comes off the weathercock when you whistle. “Well,” says Reed, “he’s gone and scratched off the wrong marks.”'],
      ['Build the wall back in sand',{salt:1},null,'You sprinkle salt over the sand model. Where it draws moisture from the stones it vanishes. Reed comes to stand beside you and traces the line down your arm.']
    ],
    fork:'“They want to move the village. The people in it want to stay. I could doctor the chart. Or I could go up to Lorn with it and ask them to pay for a bank.”',
    choices:[['Draw the village uphill','“The sea will still come in. If we do this we’re building the bank ourselves.” Meet in Lorn for tools.'],['Petition the city','“Good. I’ve never seen a proper office. Do you think they’ll make us take our boots off?” Meet in Lorn.']],
    effects:['Use the false chart to hide the boat once a day without cloth.','Reed’s petition will get a seized boat released for free.'],
    second:'free',meet:['Buy up the condemned shovels','Show the chart to the water board'],
    together:['You have to carry the whole bundle between you with a cloth tied over the blades. By the time you get home the villagers have already made a start.','They do make you take your boots off. The board votes to pay for half a bank. A muddy little woman in the gallery offers to give the village half a hill.'],
    love:'“It would be a bad idea to fall in love with someone in my line of work,” Reed says, holding your hand very tightly. “You’d have to get up in the middle of the night to see me off.” You arrange to meet at three.',
    plain:'You offer to go in together on a pair of high boots. Reed wants the left. You come all the way home hopping.',
    feast:'Reed comes down to the ceremony in full uniform. The badge on the hat is a full moon. It stays full for the best part of a week.',
    room:'A line of salt at ankle height records the flood that came in when Reed forgot to leave the badge at work.',
    work:'Copy the soundings with Reed',cost:{ink:1},pays:{coin:9},skill:'lore',
    letter:'We’ve got a bit of the sea of our own now, behind the bank. I have a feeling something went in there with the last tide. At night you can hear it counting the houses.'
  },
  war:{
    pair:'oar',plan:'Ask Warril to go dancing',ask:'“All right. But it’ll have to be Stillwater where the dead get their weight back. I’ll need a sole for each boot. Wood would do. Have you got anything cleverer?”',
    first:'still',trial:'From the east bank a tune like a door swinging on one hinge. The soles of Warril’s boots are so thin you can see his pale feet.',
    methods:[
      ['Clog the boots',{wood:1},null,'The clatter brings three dead carpenters out of their houses. They stand watching on the bank, nodding at every step.'],
      ['Offer the seven-league boots',{},c=>holds(c,'knStep'),'Before you let him wear them you tie the heels together with a length of string. His first step takes you halfway across the room. His second leaves both your stomachs behind.'],
      ['Patch them with ferry tickets',{coin:3},null,'Each sole takes a passenger fare to the opposite bank. The third is for a very tiny ghost who comes down out of his pocket. “Oh,” says Warril. “That’s my mouse.”']
    ],
    fork:'“When I’m on this side I think I should stay. Then I think of my widow. No, it’s all over there, we’ve had our talk. But she’s got a new lad and she wants me to see him. How do you introduce a dead husband?”',
    choices:[['As an old friend','“He and I were friends once. Mind you, I had all my parts in those days.” Meet on the green.'],['In your own name','“You’re right. If she says it’s all right I ought to believe her.” Meet on the green.']],
    effects:['His old friend can bring him to the inn without a runner.','Open a way to Stillwater from the green.'],
    second:'green',meet:['Look up an old friend','Introduce Warril at the gate'],
    together:['The new lad turns out to be fifty with a white beard. “I know who you are,” he says, folding Warril into his arms. “I still have your best shirt.”','She comes to the gate herself. “You’ll have to stand by the window,” she says. “He’s never seen a ghost by daylight.” When you leave she presses the key to the back door into Warril’s palm.'],
    love:'The first time you try to kiss him you go right through him. For an instant you know the whole of his life. You feel a blush under your own skin. “Try it again,” he says.',
    plain:'He tells you he is glad you are there, and glad too that you don’t mind him walking through you from time to time.',
    feast:'At the precise instant the vows are spoken, Warril’s weight comes back. You feel him lean against you. The floorboards give their first creak under him in years.',
    room:'The mirror is hung at a very odd angle. In it, if you stoop, you can see Warril shaving.',
    work:'Pack fish for the east bank',cost:{fish:1},pays:{salt:2,coin:5},skill:'wild',
    letter:'Went out with the salt men. You should see how fast they row when they’ve got a ghost in the stern. The mouse sends love. He sits under my hat most days.'
  }
}
const act=list('Out together')
// An outing matters even if you never set up house together. Linnet can
// supply a lead before the raid. Reed's chart and petition work in caper.
function afterwards(c,id){
  const f=c.f,i=f.branch[id]
  if(id==='lin'){
    const place=i?'still':'quay'
    if(f.scout[place])return 'Linnet looks over your preparations for the lighter. “You know that part already. Just as well.”'
    f.scout[place]=true
    c.xp('guile')
    return i?'At the last name a whole choir answers from the water. They’ll sing again to cover your movements aboard the customs lighter.':'From the buoy you can see a gap under the bows of the customs lighter, right up into the cold hold. Linnet marks it on your palm.'
  }
  if(id==='reed')return i?'The public works order comes with a seal allowing the use of any impounded boat. “They never said how many trips.”':'On the new chart a whole stretch of navigable water is tucked away under the post office. An excellent place to hide a boat.'
  return i?'“Open it from the garden,” she tells you. “You can let yourself straight through to Stillwater.”':'The white-haired man has kept his old whistle. He offers to call Warril to the Firkin for you, whenever you like.'
}
export const beloved=(c,id)=>{
  const f=c.f,d=dates[id]
  if(!d)return ''
  if(f.vow===id)return '\n\n'+d.room
  if(f.path[id]===3)return '\n\n'+(f.sweet===id?'Sweethearts.':'Close friends.')+' You could set up house at the inn.'
  return '\n\nGo out together at trust 2. Courtship and sharing a room are optional.'
}
export function courtship(c,add,id){
  const f=c.f,d=dates[id]
  if(!d)return
  const stage=f.path[id]
  if(!stage&&trust(c,id)>=2)act(add,'date',d.plan,'An outing as friends. Decide about courtship later.',()=>{
    f.path[id]=1;c.log(d.ask)
  })
  if(stage===1||stage===2)act(add,'remind','Confirm your plans','Meet at '+c.place(stage===1?d.first:d.second).name+'.',()=>c.log(stage===1?d.ask:d.choices[f.branch[id]][1]))
  if(stage!==3)return
  const settled=c.state.flags.village?.spouse||c.state.flags.village?.walking
  if(!f.sweet&&!f.vow&&!settled)act(add,'love','Speak of love','Court '+names[id]+'. One sweetheart at a time.',()=>{
    f.sweet=id;c.log(d.love)
  })
  if(f.sweet===id&&!f.vow)act(add,'part','Go back to friendship','Ends courtship amicably.',()=>{
    f.sweet='';c.log('The first cup is a little awkward. The second is much easier. By the third you are deep in an argument about the bill.')
  })
  if(!f.vow&&(!f.sweet||f.sweet===id&&!settled)){
    const ready=knows(c,d.pair)||trust(c,id)>=4
    act(add,'home',f.sweet?'Hold a wedding supper':'Take rooms as friends','Permanent household. Share work and letters. '+(f.sweet?'Marry ':'Live as friends with ')+names[id]+'.',()=>{
      f.vow=id;f.together=!!f.sweet
      c.mark(f.together?'wedding':'flat','Made a home with '+names[id]);c.mark('home'+id,'Shared the room above the stables with '+names[id])
      c.xp('heart',3);c.give('innLatch')
      c.log((f.together?d.feast:'You shake hands, agree on a division of the washing and carry two separate beds up the stairs.')+'\n\nNettle brings you a latchstring tied in a loop. “You pull it when you’re tired of wandering. It’ll fetch you as far as your own doorstep.” '+d.room)
    },{hours:4,cost:{bread:2,cloth:1},disabled:ready?'':'Learn both sides of their confidence or reach trust 4.'})
  }
}
export function loveJournal(c){
  const f=c.f
  return Object.entries(dates).map(([id,d])=>f.path[id]===1?names[id]+' waits at '+c.place(d.first).name+'. '+d.ask:
    f.path[id]===2?names[id]+' at '+c.place(d.second).name+' · '+d.meet[f.branch[id]]+'.':'').filter(Boolean)
}
export function outside(c,add){
  const f=c.f
  for(const [id,d] of Object.entries(dates)){
    if(f.path[id]===1&&c.at===d.first){
      if(!f.first[id])for(const [label,cost,req,text] of d.methods){
        if(req&&!req(c))continue
        act(add,'try'+id+d.methods.findIndex(row=>row[0]===label),label,d.trial,()=>{
          f.first[id]=true;c.log(text+'\n\n'+d.fork)
        },{hours:1,cost})
      }
      else d.choices.forEach(([title,line],i)=>act(add,'choose'+id+i,title,d.fork+' '+d.effects[i],()=>{
        f.path[id]=2;f.branch[id]=i;c.log(line)
      }))
    }
    if(f.path[id]===2&&c.at===d.second)act(add,'meet'+id,d.meet[f.branch[id]],'Meet '+names[id]+'.',()=>{
      f.path[id]=3;c.xp('heart',2);f.trust[id]=Math.min(6,trust(c,id)+1)
      c.log(d.together[f.branch[id]]+' '+afterwards(c,id)+'\n\n'+d.plain+' Return to the long bench at the Firkin to speak of love or take rooms together.')
    },{hours:2})
  }
  if(f.path.war===3&&f.branch.war===1&&c.at==='green')act(add,'garden','Take the garden door to Stillwater','Through the house where Warril lived.',()=>{
    c.move('still')
    c.log('You wipe your boots for the width of a little passage in a house in Brackenford. On the far side the dead are waiting their turn at the mat.')
  },{hours:1,group:'Travel'})
  if(f.song&&c.at==='quay'&&f.sung!==c.day)act(add,'sing','Sing Jaw’s road song','Draw two fish to shore, once a day.',()=>{
    f.sung=c.day;c.give('fish',2);c.log('Two grey heads rise to listen. You lift them out before they can ask for another verse.')
  },{hours:1})
  if(f.vow&&f.pull!==c.day&&['green','woods','fen','market','quay','pass','ruin','mine','coast','free','court','still','vine','high','under'].includes(c.at))act(add,'pull','Pull the latchstring','To the Firkin taproom. Once a day.',()=>{
    f.pull=c.day;c.move('innTap');f.mode='house';c.log('At the end of the string a door opens. You let yourself in very quietly.')
  },{hours:1,group:'Travel'})
}
export const houseScene=c=>dates[c.f.vow].room+'\n\nYou share the room with '+names[c.f.vow]+'. Work together once a day or leave a letter under the pillow.'
export function houseActions(c,add){
  const f=c.f,d=dates[f.vow]
  const shared=f.accused===f.vow?f.practice:''
  act(add,'domestic',d.work,Object.entries(d.pays).map(([k,v])=>v+' '+k).join(', ')+(shared==='near'?' and 3 extra coin':'')+'.',()=>{
    f.job=c.day;for(const [k,v] of Object.entries(d.pays))c.give(k,v);c.xp(d.skill,2)
    if(shared==='near')c.give('coin',3)
    c.log('By the time you finish you have heard precisely what the neighbours think of the king, of each other and of the noise that comes from your room.')
  },{hours:shared==='far'?4:2,cost:d.cost,disabled:far(c)&&f.accused===f.vow?'Away for '+(f.returning-c.hour)+' hours':f.job===c.day?'Done today':''})
  if(!f.letter)act(add,'letter','Write a letter before leaving','A reply will be waiting in a day.',()=>{
    f.letter=c.hour+24;c.log('The pillow gives a little sigh under your hand. A corner of the paper peeps out like a white ear.')
  })
  else act(add,'read','Read the reply','A letter and a little money for your travels.',()=>{
    const texts=[d.letter,'There’s a bird in the chimney again. We’re taking it in turns to sing to it. I said you’d take a turn when you got back.','I’ve just caught myself setting a place for you at breakfast. I hope you ate well today. There’s a little something in the toe of the stocking.']
    c.log(texts[f.letters++%texts.length]+'\n\nYou find 2 coin.');c.give('coin',2);f.letter=0
  },{disabled:f.letter>c.hour?'Another '+(f.letter-c.hour)+' hours':''})
}

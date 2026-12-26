// The four travellers turn up in overlapping pairs. Guests sit for two days
// out of four. A paid invitation works immediately for a full 48 hours.
import {here,ids,guests,names,list,bond,trust,knows,tap,away} from './common.mjs'
import {courtship,beloved} from './love.mjs'
const people={
  net:['Nettle Vale, keeper','A stout little woman with a fortnight’s accounts on her apron in blue chalk. She can add a column by touch.','salt',
    '“The first night I had the house to myself I put the fire out, blew out the lamps and went to bed very proud. Six feet of snow by morning. Four men wandering lost in the lane. I leave a light in each arrow slit now.”',
    '“You’ve seen the fox on the sign. Count the legs. Six. There used to be two of them till that old fraud Oates painted one over. He’s my husband. We’re separated by about the width of this bar and have been for eleven years.”',
    'the good salt that falls in little pyramids','herb',[
      'Nettle arrives with a bristle brush and a cake of yellow soap. By morning your shirts are stiff enough to stand watch.',
      '“Third night in a row I’ve been dreaming I hung the wrong sign out.” You describe a stag made of beer foam. She draws it on your boot.',
      'She sits by the coals mending the long purse she wears under her skirts. “They think it’s heavy with takings. It’s got my tools in.”'
    ]],
  oat:['Oates, carver of monsters','An elderly man who can make a manticore out of a parsnip. A very old pack of hunting dogs is asleep across his feet.','wood',
    '“Make a beast for a lord to catch and you eat for a week. Make it so he nearly catches it and you eat for life. See the groove? That’s for the little wheel.”',
    '“Nettle still keeps my foxes above her door. She lent me a year’s takings to go hunting for a real one, white all over, grew antlers in the spring. I came home without the money. There’s a chair by that fire I’ve no right to sit in.”',
    'a knot that looks like an eye','wood',[
      'Oates has left a line of carved tracks in the dust. At one end, a lion. At the other, a woman’s bare feet.',
      'The old man strips an arrow for the feathers. When you look again the shaft is a very sleek otter.',
      'He claims he once made a dappled mare so beautiful that the king’s stallion fell sick of love. There is no way to check.'
    ]],
  lin:['Linnet, bell founder','A tall woman of thirty, one tusk capped in silver. There are white splashes on both forearms where the bronze caught her.','ore',
    '“It takes six people to get a bell out of the earth. In the pit you can hear them talking very loud about you. Up above they think the bell’s making up its mind whose voice to keep.”',
    '“You know Jaw, the big fellow by the wall? He used to sit under the bridge with a club. My mother went over in spate and he held her up till she had me. Then she was gone. He raised me under there, under all the feet. I’ve made a bell in her voice, I think. He won’t hear the thing.”',
    'the kind that stains your fingers red','ore',[
      'Linnet has hung a row of little bells on the guy rope. At midnight they ring in order of size. “Hedgehog,” she says with conviction.',
      'A moth gets into the lantern. You hold it steady while Linnet fishes the creature out with a thread of saliva.',
      'Someone is dropping pebbles into the pot to see how far the pitch will rise. You go back to sleep smiling.'
    ]],
  jaw:['Jaw of the West Span','A river troll with a neatly darned waistcoat and a little garden of rue on his back. He is old enough to have seen the river dug.','fish',
    '“First they shovel. Then they stamp down the sides. Then they put a bridge over and get one of us in. Then they turn on the water. Last come the poets. Think it’s all natural.”',
    '“I paid for my girl’s apprenticeship with a thousand shoes. Never took the two off any man. Now Linnet wants me to listen to that bell. If it’s her mother, I’ll have to tell her how I come to know the voice so well.”',
    'the eyes, saved till last','fish',[
      'Through the dark you hear Jaw turning back travellers who haven’t the fare. You look. The travellers are mice and the fare is one seed.',
      'A round wet boulder against your back snores with a soft bubbling sound.',
      'Jaw has put stones in the fire to take to bed. In the morning they are arranged like eggs in a nest.'
    ]],
  ros:['Rosamund, wax merchant','A brown woman in a violet coat. Little gold chains run from each ear to a clasp in the shape of a dove.','oil',
    '“In the capital we made candles four feet round. The first burned the length of a reign. Now the kings go so quick we just put a knot in the wick.”',
    '“I was the midwife when the Duchess of Tern delivered. She had twins. One went into the cradle with a crown sewn on the cover. One went downriver with my sister. The second has grown tall and rather good at dice. You’ll know them by the little gap in their teeth.”',
    'a drop for her cuffs to keep the wax off','oil',[
      'Rosamund has made a mask of your face in sleep. You try it on and she shakes with laughter. “I swear you look a stranger.”',
      'A thin wick lies curled up like a black hair in the soup. Rosamund pulls at it and brings up a tiny chandelier.',
      'The wax merchant shows you how to catch the mark on a penny without leaving a trace.'
    ]],
  reed:['Reed Teal, tide clerk','A young adult in a blue uniform, a gap between their front teeth. Their hat bears a brass badge of the moon in all her phases.','ink',
    '“It pays well enough if you can row. The sea comes up the Orr twice a day. I put a line round a post where it stops. They call it a royal appointment because we get the king’s old clothes.”',
    '“There’s a portrait of me on the stairs at Tern House. It’s a portrait of the heir. They were born the same day as me. Aunt Ros keeps telling me to let it be. Easy for her. She’s got her own face.”',
    'a smear of black for the underside of the brim','ink',[
      'Reed has sent a little paper boat out in search of the sea. In the morning it is back with a passenger, a beetle with red velvet sleeves.',
      'They have taken off their hat. You see the pale line it has left across their forehead, like the line round the tide post.',
      'The clerk insists on reading out the forecast before sleep. “Moderate becoming filthy. Little chance of clearing before breakfast.”'
    ]],
  war:['Warril, late of the salt boats','A man of forty or thereabouts. You can see the pale glimmer of the dartboard through his chest. His boots are quite solid.','herb',
    '“The river froze on us two summers ago. Well, you know how it is. We’d got her loaded too deep. I came up under my own boat, in the end.” He asks if you’ll do him up at the back where he’s coming apart.',
    '“I had a partner on the boats. He’s been paying my widow all this time. He thinks I drowned because he left the steering oar loose. Dear heart. I cut it myself. The king wanted us to run a load I couldn’t stomach.”',
    'a bruised leaf to smell','salt',[
      'Two boots arrive at a run. Warril, who has stopped for a chat on the way, joins them a good while later.',
      'A voice comes up out of the cold ashes. “I’m here, I’m here. Got the wind behind me and went right through the tent.”',
      'He teaches you the tune they used to sing to keep the rocks off the keel. You feel it in the back of your knees.'
    ]],
  pet:['Petrich of Nine Arches','A goblin in a mouse-grey travelling suit. The buttons are little silver skulls with holes where the eyes ought to be.','bread',
    '“The first bridge I put up I forgot about boats. A most expensive lesson. Now I set my hat down in the middle of the drawing before I begin. See the little mast?”',
    '“Warril comes in here clear as day, twice a week. We used to share a bunk, one in it and one at the helm. I can’t speak to him. What could I say? Sorry I didn’t check the pin? Sorry you’re dead?”',
    'the soft white bit under the crust','rope',[
      'You find Petrich at first light making a bridge between two twigs with a dead fly halfway across it.',
      'The goblin sits with his feet in the pan, cleaning the eyes of his buttons with a matchstick. Each one blinks as he finishes.',
      'Petrich has sent the king a bill for this camp, down to the last pea. He gives you half the change.'
    ]]
}
const reunions=[
  ['net','oat','foxes','Paint back the second fox','The carver digs a little horn from his bag. “Found a whole herd in the snow. I gave them your money, love. They were trying to buy their way out of the hunt.”\n\nNettle holds the horn up to the sun. It branches as you watch. “You could have told me that eleven years ago.” She puts another chair by the fire. For the first time in years you can see the second fox, following at a respectful distance.','The two keep a savings box for you. Claim 4 coin after each new perfect shift.'],
  ['lin','jaw','bell','Hang Linnet’s bell under the bridge','The note goes downstream, sounding all the shallows. Jaw sits up so suddenly he nearly has the bridge off its piers.\n\n“Your mam,” he tells Linnet, “was my best customer. She sang to me every morning in place of the toll. I kept one back.”\n\nHe opens his rocky mouth. The voice that comes out is a woman’s. A high, rather thin voice singing about her husband’s feet. Linnet puts her hand on the bell to stop it. “Again, Dad.”','The bridge folk can lend their strength on a job. Jaw can teach you a road song.'],
  ['ros','reed','twins','Arrange a private sitting','Rosamund draws the curtains. Into the room by the back stairs comes a second tide clerk. They stand with their noses almost touching. You see how different the mouths are, how the heir’s hands have never done a stroke.\n\n“Can you swim?” asks Reed at last. “I can teach you.”\n\nThey go down to the river in each other’s clothes. Rosamund snips one of the gold chains from her ear and gives it to you.','The heir will vouch for you. Collect a gem from the chain.'],
  ['war','pet','oar','Bring the steering oar to supper','Warril lays his hands on the table, flat. Petrich’s hands go over them till he has them pinned. “What were we carrying that summer?”\n\n“Sealed jars. I heard one cry.”\n\nThey fall to talking about the fishing, the freight rates, who married who. At the end of the evening the goblin gets up to go. He is halfway out the door when he turns, comes back and gathers up an armful of cold air.','They put their old boat at your disposal on the river job.']
]
const talk=list('Long bench')
export const intro=(c,id)=>people[id][0]+'. '+people[id][1]+'\n\nTrust '+trust(c,id)+'/6 · A good drink, a favourite gift ('+people[id][2]+'), a first game or a house custom will bring you closer.'+(trust(c,id)<2?' At two, ask for a confidence.':'')
export function benchScene(c){
  const f=c.f
  if(f.friend)return intro(c,f.friend)+(beloved(c,f.friend)||'')+(here(c).includes(f.friend)?'':'\n\nGone for now. Send a runner or check the rounds.')
  return 'The bench is worn to a shine by the window. A broad black line across the middle once divided the rival sides in a suit about a goose.\n\n'+[0,1,2,3].map(n=>(n?'Day '+(c.day+n):'Today')+' · '+guests(c.day+n).map(id=>names[id]).join(' & ')).join('\n')+'\nThe keeper, carver, bell founder and troll are always in. Hear both sides of a confidence to bring two people together.'
}
export function benchActions(c,add){
  const f=c.f,id=f.friend
  if(!id){
    const visitors=here(c)
    for(const k of ids)talk(add,'sit'+k,names[k]+' · '+trust(c,k)+'/6',(visitors.includes(k)?'':'Away · ')+people[k][0],()=>{
      f.friend=k;c.log(visitors.includes(k)?people[k][1]:'The place is empty. You find a visiting card between the boards.')
    },{group:visitors.includes(k)?'At the bench':'Calling cards'})
    for(const [a,b,key,title,text,hint] of reunions)if(f.secrets.includes(a)&&f.secrets.includes(b)&&!knows(c,key)){
      talk(add,key,title,hint,()=>{
        c.mark(key,title);bond(c,a,2);bond(c,b,2);c.xp('heart',3);c.log(text)
        if(key==='twins')c.give('gem')
        if(key==='foxes')f.dividend=f.rounds
      },{hours:3,group:'Private suppers'})
    }
    if(knows(c,'foxes')&&f.rounds>f.dividend)talk(add,'box','Open the savings box','Take '+(f.rounds-f.dividend)*4+' coin.',()=>{
      const n=(f.rounds-f.dividend)*4;c.give('coin',n);f.dividend=f.rounds
      c.log('Four silver pennies for every perfect shift since the foxes came together. '+n+' coin.')
    },{group:'Private suppers'})
    if(knows(c,'bell')&&!f.song)talk(add,'song','Learn Jaw’s road song','Sing at a ferry to call up river fish.',()=>{
      f.song=true;c.log('It goes up by a fifth at the end of the line, the way a child’s voice does at a question. You can try it at Orr Ferry.')
    },{group:'Private suppers'})
    return
  }
  const [title,,gift,line,secret,detail]=people[id]
  talk(add,'rise','See the whole bench','Invite others or arrange a private supper.',()=>{f.friend='';c.log('You edge along the seat.')})
  if(!here(c).includes(id)){
    if(away(c,id))return
    const friend=id==='war'&&f.path.war===3&&f.branch.war===0
    const free=friend||c.job==='wolf'
    const invitation=talk(add,'invite',friend?'Ask his old friend to whistle':'Send a runner','Bring '+names[id]+' back for two days.',()=>{
      f.invite[id]=c.hour+invitation.hours+48
      c.log(friend?'The whistle is hardly louder than the kettle. Two wet boots walk in and Warril steps into them.':'The runner comes back with '+names[id]+' close behind.')
    },{cost:free?{}:{coin:1},hours:free?0:1})
    return
  }
  if(!f.met.includes(id))talk(add,'hello','Ask about their trade',title,()=>{
    f.met.push(id);bond(c,id);c.log(line)
  },{hours:1})
  if(trust(c,id)<6&&f.gifts[id]!==c.day)talk(add,'gift','Share '+gift,'Once a day. Earn trust.',()=>{
    f.gifts[id]=c.day;bond(c,id);c.log(names[id]+' makes much of your gift. Just as you hoped, '+detail+'.')
  },{cost:{[gift]:1}})
  talk(add,'secret',f.secrets.includes(id)?'Recall the confidence':'Ask for a confidence','Hear both sides, then see the whole bench.',()=>{
    if(!f.secrets.includes(id)){f.secrets.push(id);c.xp('heart')}
    c.log(secret)
  },{disabled:trust(c,id)<2?'Needs trust 2':''})
  courtship(c,add,id)
}
export function visit(c,a){
  const f=c.f
  if(!f.guestBook||a.id!=='rest'||c.at===tap||c.at==='inn'||f.visited===c.day)return
  const available=ids.filter(id=>trust(c,id)>=2&&!away(c,id))
  if(!available.length)return
  const guest=available[f.visits%available.length]
  const [,,,,,,gift,lines]=people[guest]
  const n=f.calls[guest]||0
  if(n>=lines.length&&c.day-f.visited<4)return
  f.visited=c.day;f.visits++;f.calls[guest]=n+1
  c.give(gift)
  const partner=f.vow===guest&&f.together
  c.log('A visitor from the Fox and Firkin. '+lines[n%lines.length]+(partner?' When the visitor goes, you find half a love letter tucked into your boot. You know the other half by heart.':'')+' A gift of '+gift+' beside your pack.')
}

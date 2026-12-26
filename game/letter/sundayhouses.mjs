// Six island stories happen between pages of Orla’s glass. Decisions at
// the houses are retained on the back of the picture put into the real post.
// A finished picture survives retirement, unfinished stage props do not.
import {people} from './lines.mjs'
export const titles=['Launch day','Two lights','The print in the window','Saturday buns','A very old joke','The slow race']
export const requests=[
  'Collect the skiff at Netloft. At Shore, launch on a bell divisible by four.',
  'Set Don’s lantern at Cape. Match its quarter at Rook on the Ridge, in either order. Quarters repeat every four bells.',
  'Collect a printing frame at Whites. Roll it through Slip and Fenlock to print LARK, then take it back to Whites.',
  'Take the buns from Mill to Whites within five bells. A stove at Fenlock helps.',
  'Start a joke at Rook. Find a punchline at Dike or Ascent and bring it home to Rook.',
  'Collect a snail at Dike. Follow its racing colour at Ascent and Moss.'
]
export const replies=[
  ['You should see them all at the fence now the one boat is going round in turns. Even old fellas who could knock up a boat in a day. They want a turn in THAT boat.','I have a new light under the floor at night. Mother says it looks like a woman going through the house with a candle. It’s the reflection off Nell’s new boat.'],
  ['The birds have been trying the new route too. A little white one tried to get in through the front room where Uncle had the lamp on.','Last night the ridge sent us a drawing of their tallest tree. We sent a reply the size of the tree itself. I wonder what else can be said in light.'],
  ['There’s a shop at the end of the pier now where you can post the word LARK to anyone who looks as if they might need one.','We ran it until we were out of paper. I put one on the inside of my cuff. It comes out to sing every time I answer a letter.'],
  ['The children called them little beds. They put the raisins to sleep in them before they ate them.','Mr Corr has ordered fifty more. He sent along the paper they were wrapped in, all covered in little greasy kisses where he tested it for flavour.'],
  ['I used your version on a whole boatload on Monday. The man in the waistcoat went straight in the water. We had to go and bring him up before we could finish.','We played it dead straight as you said. In the interval the lady who sells the oranges asked me if there was anything she could do.'],
  ['The winner has retired to a lettuce leaf in the front window. A slow procession of small boys goes by to see him.','The stewards had to change the rules. There is precedent now for a tie between a snail and a hat.']
]
export const morning=()=>({skiff:false,light:-1,tower:0,frame:'',inked:false,bread:-1,toast:false,setup:0,joke:'',snail:'',race:false})
export function pockets(v){
  const a=[]
  if(v.skiff)a.push('Skiff → Shore on quarter 0')
  if(v.light>=0)a.push('Lantern → '+(v.tower===4?'Rook':'Cape')+' on quarter '+v.light)
  if(v.inked)a.push('Frame '+(v.frame||'empty')+' → LARK at Whites')
  if(v.bread>=0)a.push('Buns → Whites by bell '+v.bread)
  if(v.setup)a.push(v.joke?'Return the line to Rook':'Joke → Dike or Ascent')
  if(v.snail)a.push(v.snail+' snail → '+(v.race?'Moss':'Ascent')+' on '+(v.snail==='red'?'even':'odd')+' bell')
  return a.join('. ')
}
const told=(f,i)=>f.answers.some(row=>row[i])
const where=['left in the yard','in the lighthouse','in the bindery','in the oven','upstairs at the inn','in the peat house']
function finish(c,i,version,text) {
  const f=c.f
  f.sundayPics[i]=version+1
  c.log(text)
  c.log(people[i]+' has '+(told(f,i)?'recognised your hand on the envelope. “I know you,” says a voice from '+where[i]+'.':'kept you a picture for the Sunday post.')+' Take “'+titles[i]+'” to the Sunday album at the office desk. You can continue riding.')
  c.xp(i%2?'heart':'wild',2)
}
export function houseCalls(c,add){
  const f=c.f,v=f.sunday,j=v.at,q=v.bell%4
  const done=i=>!!f.sundayPics[i]
  const act=(k,name,hint,run,disabled='')=>add('sun'+k,name,{group:'Sunday calls',hours:0,hint,disabled},run)
  if(!done(0)){
    if(j===2&&!v.skiff)act('skiff','Carry Sal’s last boat','Take it back to Shore on quarter 0.',()=>{
      v.skiff=true
      c.log('It’s a foot long and hauls a good inch of sail. On the thwart a little sailor is holding on to his hat. “I told you I’d finish one,” says Sal. “Two hours getting him to sit down.”')
    })
    if(j===1&&v.skiff)for(const b of [0,1])act('launch'+b,b?'Turn her to the cottage':'Start a boating pool','Launch at high water.',()=>{
      v.skiff=false
      finish(c,0,b,b?'She sails straight under a cottage door and is heard knocking about among the pots and pans. A hand emerges to draw the string of her bell.':'A whole row of children set off at a run along the bank. For an hour the tide is the busiest little road in the world.')
    },q?'Wait for quarter 0.':'')
  }
  if(!done(1)&&(j===4||j===10)){
    if(v.light<0||v.tower===j)act('light','Set the lantern here','Match quarter '+q+' at '+(j===4?'Rook.':'Cape.'),()=>{
      v.light=q;v.tower=j
      c.log(j===4?'Don puts a tin of buttered glass in the watch room. Through it you can just make out a window at Rook. “They turn the lamp every quarter hour. I’ve got a brother there. We used to see one another quite often.”':'You set a lantern in a window at Rook. From here, a speck of fire on the coast where the sea used to be quite dark.')
    })
    else for(const b of [0,1])act('match'+b,b?'Spell out a greeting':'Show the road between','Finish Two lights.',()=>{
      v.light=-1
      finish(c,1,b,b?'An alphabet in little flashes. WELL? WELL. GOOD. GOOD. Then so much light going to and fro you can’t read it.':'Back and forth the beam goes, slowly, until the men can see every gate and stile that lies between them. You could almost walk it blind.')
    },q===v.light?'':'Match quarter '+v.light+'.')
  }
  if(!done(2)){
    if(j===6&&!v.inked)act('frame','Borrow Leva’s empty frame','Print LARK. Slip adds AL or KR to the right. Fenlock reverses the whole strip or adds KR to the left.',()=>{
      v.inked=true
      c.log('“A lark, please. It’s a thing we need badly at this end of the island.” Leva shows you two little railings in a wooden frame. The type runs along them like a train.')
    })
    if(v.inked&&(j===5||j===7)){
      const opts=j===5?[['la','Append AL',v.frame+'AL'],['ar','Append KR',v.frame+'KR']]:[['flip','Turn the whole strip',[...v.frame].reverse().join('')],['rk','Put KR on the left','KR'+v.frame]]
      for(const [k,label,s] of opts)if(s!==v.frame&&s.length<=4)act(k,label,'Print · '+s,()=>{
        v.frame=s;c.log('On the frame · '+s+'.')
      })
      if(v.frame)act('blank','Wash off the type','Start with a blank frame.',()=>{v.frame='';c.log('Ink rolls away in little curls.')})
    }
    if(v.inked&&j===6&&v.frame==='LARK')for(const b of [0,1])act('print'+b,b?'Print on a sleeve':'Print a stamp','Give Leva her lark.',()=>{
      v.inked=false
      finish(c,2,b,b?'The little bird flies round the circumference of Leva’s wrist and out of sight up her sleeve.':'The little bird pecks out a round hole through which you can see the bright yellow sky. It’s very difficult to get it to stay on the paper.')
    })
  }
  if(!done(3)){
    if(j===8)act('buns','Take a tray of buns','To Whites in five bells. Stop at Fenlock to reheat.',()=>{
      v.bread=v.bell+5;v.toast=false
      c.log('“Tell them at Whites,” says Mere, “if they will insist on the new fashion for butter inside, they must have the plates ready.” Each bun has a little cross cut in the crown. A smell of warm fruit rises.')
    })
    if(v.bread>=0&&j===7&&!v.toast)act('stove','Borrow the lockkeeper’s stove','Reset the five bells of heat.',()=>{
      v.bread=v.bell+5;v.toast=true
      c.log('The lockkeeper warms one foot at a time under the tray. “Good weather for pastry,” he says.')
    })
    if(j===6&&v.bread>=0)for(const b of [0,1])act('share'+b,b?'Knock at the bindery':'Feed the schoolroom','Serve by bell '+v.bread+'.',()=>{
      v.bread=-1
      finish(c,3,b,b?'The whole shop comes to the door smelling of size and damp paper. Nobody has washed their hands. They leave little black fingerprints on the buns.':'Twenty small faces on the other side of a steamy window. A lone sultana makes a daring break for the floor.')
    },v.bell>v.bread?'Cold. Get another tray at Mill.':'')
  }
  if(!done(4)){
    if(j===10&&!v.setup)for(const b of [1,2])act('begin'+b,b===1?'Tell Han about the dog':'Tell Han about the bishop','Get the last line from Dike or Ascent.',()=>{
      v.setup=b
      c.log(b===1?'A dog goes to a wedding in a pair of white kid gloves. The verger says, “I’m terribly sorry. We can’t have you in here dressed like that.”':'A bishop comes into a hat shop carrying a live salmon. “The funeral is in the morning,” he says. “I want something with a veil.”')
      c.log('“Now I forget the end,” says Han. “My auntie at Dike will know it. Or try my old man on the hill.”')
    })
    if(v.setup&&(j===9||j===11))act('tag','Learn the last line','Bring this version to Rook.',()=>{
      v.joke=(v.setup===1?
        ['“It was either these or come in my bare feet.”','“Well, you might have said before I married the organist.”']:
        ['“For the salmon?” “Good heavens, no. That’s the widower.”','“I’m sorry, my lord. We have nothing to go with pink.”'])[j===9?0:1]
      c.log(v.joke)
    })
    if(j===10&&v.joke)for(const b of [0,1])act('end'+b,b?'Tell it dead straight':'Put on the gloves',v.joke,()=>{
      const joke=v.joke;v.setup=0;v.joke=''
      finish(c,4,b,joke+' '+(b?'The audience wait for the rest of it. Han waits too. A fearful silence develops. At last, from under the stage, a single snort.':'Han gives it everything, right down to a little bow at the waist. Three people ask for the name of the tailor.'))
    })
  }
  if(!done(5)){
    if(j===9&&!v.race)for(const colour of ['red','blue'])act(colour,'Enter the '+colour+' snail','At Ascent and Moss, check in on '+(colour==='red'?'even':'odd')+' bells.',()=>{
      v.snail=colour
      c.log('Neri has sent instructions in a tiny hand. ONE MERELY ACCOMPANIES THE ATHLETE. She’s tied a slip of coloured thread round the snail. It appears to have noticed.')
    })
    const reason=(v.snail==='red')===!(v.bell%2)?'':'Wait one bell for your colour.'
    if(j===11&&v.snail&&!v.race)act('race','Check in at Ascent','One leg to go.',()=>{
      v.race=true
      c.log('The snail enters the uphill stretch. A very old man, late for the start, is still comfortably in time to see all the action.')
    },reason)
    if(j===12&&v.race)for(const b of [0,1])act('snail'+b,b?'Lower a hat to mark the line':'Hold out the finishing ribbon','Complete the slow race.',()=>{
      v.snail='';v.race=false
      finish(c,5,b,b?'The wind lifts the hat, the snail holds on and the two cross the finish in a dead heat. Neri takes a casting of the moment in wet peat.':'With a beautiful economy of effort the snail eats the ribbon. Even the spectators on the far side of the district claim to have heard the cheer.')
    },reason)
  }
}


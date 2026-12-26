// Callings are remembered at the foot of the ascent. No job is required.
// All eighteen are live moves, not conditional adjectives. The same move
// constructor is used for the preview and for damage. The fighter may
// climb again to bring a different calling into the fight.
const all=[0,1,2,3]
export const techniques={
  ward:['Stand between','I was paid to stand at a particular piece of the world and let nothing through. I take the shield by the edges. Today the particular piece is all Amar.',s=>({parry:'*',mend:4,heal:6,power:2})],
  wolf:['Ride up the arm','I whistle down into my own saddle. A cloud of red mane, the sound of a buckle striking a stirrup, my heels up under the ribs of a horse taller than the weather. Run him down!',s=>({parry:'*',hits:[[s.to,5]],echo:1})],
  edge:['Pay me in blood','At the end of the first war I asked the captain for my share. He said I could take it off the body of the last man I killed. He didn’t know how long I would wait.',s=>({hits:[[s.to,9]],power:1})],
  folio:['Double the stroke','I spent half my life learning how to make a mark twice. Look at my hand now, Doru. Look at the second hand behind the first. There will be two of every wound!',s=>({hits:[[s.to,2]],echo:2,power:1})],
  oracle:['Throw his own bones','It is time to throw the bones. I have a good supply here in this head. I see by the fall of a little white hammer that he will have no luck at all.',s=>({hits:[[s.to,2]],freeze:3})],
  glass:['Give him the whole sun','Into my smallest lens I take all the light of him. I have always wondered what a god would do if you held his face up to the light of his own face. He screams.',s=>({hits:[[s.hp[0]?0:s.to,7],[s.to,2]],parry:'breath'})],
  waste:['Take up the castoffs','All the things he has flung off on his way up through the smoke. Worn crowns and broken teeth and the hooks out of a woman’s bodice. I gather them in the fold of my coat and I GIVE THEM BACK.',s=>({hits:[[s.to,3+3*s.hp.slice(0,3).filter(x=>!x).length]],power:3,mend:1})],
  join:['Put a lever through him','A grain runs lengthwise through the great vessel of his head. I drive my shoulder into the lever. I hear the wood in him begin to split and I shout the old word that meant the tree was coming down.',s=>({hits:all.map(i=>[i,i===3?7:4]),parry:'iron'})],
  clock:['Arrest the little hour','I lay the little finger of my left hand under the spring. In the hollow between two beats of the great world I have all the time in the world to kill the maker of time.',s=>({freeze:2,power:5,echo:1})],
  palm:['Steal the next blow','He will turn his pockets inside out looking for it. It is a very big blow. I can scarcely keep it under my tongue. I spit it back.',s=>({hits:[[s.to,4]],parry:'*',freeze:1,heal:3})],
  barter:['Give a kingdom for a tooth','Name the price! A world for one tooth of his! The whole world comes down like a descending weight. The other pan kicks up into the jaw of the god.',s=>({hits:[[s.to,Math.min(10,4+Math.floor(s.gold/6))]],power:3})],
  salt:['Drive a knife under the plate','Somewhere on the great length of this wall will be a place where a little man has made a path across. I lie on my belly and go through it with my knife between my teeth.',s=>({hits:[[s.hp[2]?2:s.to,6]],power:1,echo:1})],
  field:['Bind him up in sheaves','The fingers know how much to take at a time. The wrist knows the arc of the iron. I follow close behind the reaper with my arms out to gather the falling gold.',s=>({hits:all.map(i=>[i,s.hp[i]<=5?5:3]),mend:2,parry:'salt'})],
  bear:['Sleep in the wound','I go into the slit under his arm and lie down. All the winter of the world comes with me. His blood slows. My heart beats once, twice. Out of the warmth I come like a bull out of a stall.',s=>({heal:18,freeze:2,power:3})],
  ford:['Reach for the bottom','The bed of every river. First the smooth stones, then the gravel, then the soft deep stuff that rises up in ribbons between the toes. My foot goes right through the bottom of his heart.',s=>({hits:[[s.to,5]],mend:3,parry:'salt',power:2})],
  hand:['Open the great vessel','Between thumb and crooked forefinger I take up a little fold of his skin. So small a place to go in. So much room inside him to swing a knife!',s=>({hits:[[s.to,7]],heal:7,parry:'iron'})],
  house:['Hold my door open','One by one I call in the people from the street. The old man with the striped apron. The little girl in the broken shoe. The whole family of the world on the warm side of my door.',s=>({mend:6,parry:'*',power:4,heal:5})],
  oath:['Bring a witness against him','I have a witness inside my shirt who was there at the beginning and will be there at the end. I put my hand on the witness and take a great oath. It is my own breast I am striking!',s=>({hits:[[s.to,4]],parry:'*',echo:1,power:2})]
}
export const birth={
  siege:['The last sortie','Through the burnt gate! Out through the burnt gate! My boots are half off my feet and I am still running. I have the whole garrison at my heels.',s=>({hits:all.map(i=>[i,3]),mend:2,parry:'iron'})],
  cell:['Bite through the lash','He cannot do anything to me that has not been done. I CATCH THE LASH IN MY TEETH. I can feel him straining against the other end.',s=>({hits:[[s.to,3]],parry:'*',echo:1})],
  court:['The two voices','My wedding voice tears itself free of my mouth. Up through the head of Doru a song like a great barbed spear. Now, beloved, while he is pinned to heaven, sing the other part!',s=>({freeze:2,heal:5,power:3})],
  field:['A harvest without end','I reap the same acre twice. Round the same tree a third time. All the black grain is up and running with me now and the stalks are as stiff as iron.',s=>({hits:[[s.to,2]],echo:2})],
  chart:['Take down the horizon','Lift the line right off the edge of the earth! I have my two hands on the horizon and I am pulling on it with all the strength of a shop boy lifting the shutter at dawn.',s=>({hits:[[s.hp[1]?1:s.to,6]],parry:'breath',power:2})],
  mill:['Clap the two stones together','With one hand I take hold of the fixed stone and with one I take hold of the runner and into the eye I pour my enemy. I turn him to white flour.',s=>({hits:[[s.to,6]],mend:1,power:2})],
  open:['Drive the key home','My inheritance! I have carried this little key to the lock of the world. Turn, you little bite of brass. Open the dark place where the blood goes in.',s=>({parry:'*',hits:[[s.to,4]],power:2})]
}
// Memories of other epics. Only one may be brought on the last ascent.
export const hosts=[
  ['Sun over the prison','gaol:lead gaol:reform pilgrim:panel','All the years I saw them carry through the gate I call by their right names. Spring of the apple frost! Winter of ashes! I get back a century of fighting strength in the time he takes to blink.',s=>({freeze:3,hits:[[s.to,3]]})],
  ['The country with teeth','pack:hart pack:spare form:fang hunt:crownFold','Under us the whole fell rises on its hind legs. It shoulders the god aside. The mouth of the country opens and the stars go pouring into it.',s=>({hits:[[s.to,10]],parry:'iron'})],
  ['The first light of the fleet','winter:backpay wheel:gold sail:full sail:charted','There they come grinding through the ice. I see our first old splinter of a boat leading them, the door on which I came to Amar. I see the oars of my fleet combing out the hair of the king.',s=>({hits:all.map(i=>[i,4]),power:3})],
  ['Bring down the walking sky','engineer:sow void:contact tower:stars wyrm:ancient','Let the world roll over. Let the big black beast that carries us take the air for once. I give the old whistle. A heel the size of a harvest moon sticks out of the sky and stamps on his head.',s=>({hits:[[s.to,7]],parry:'*',mend:2})],
  ['Dead coming over the water','after:raised after:crew library:founder shrine:walk shrine:sleep shrine:stir','They do not come quietly. They are ringing bells and rattling great sticks on the rail of the boat. HELLO MY BELOVED. DID YOU THINK I WOULD START THE LAST WAR WITHOUT YOU?',s=>({heal:12,power:3,echo:2})],
  ['The town is on its feet','core:home core:post silk:union arena:champion deeds:shelter pilgrim:lodgers','Throw open the door of the old wood. Empty the mill! A hundred thousand hands come up under the falling sky. I know some of these hands. I know them by the old burns and the shape of the nails.',s=>({mend:5,freeze:2,power:2})],
  ['Masters of the last blade','monk:dark lists:master path:master form:flame','In the yard my master turns his head. Now, says my master, and I discover that I have been holding this stroke in the crook of my arm all my life.',s=>({hits:[[s.to,8]],echo:1})],
  ['Six houses in one flame','shrine:church shrine:heretic shrine:saint pilgrim:all','I see the little gods riding down to the river for water. I hear my own prayers in the mouths of other people. I stand at the head of a great company of the faithful and tear the light off my enemy like a cloak.',s=>({hits:all.map(i=>[i,3]),parry:'*',power:2})]
]
export const summoned=c=>hosts.flatMap(([,marks],i)=>marks.split(' ').some(k=>c.done(k))?[i]:[])

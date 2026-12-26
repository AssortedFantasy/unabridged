// The High River is a ring of nine bearings. The vessel may only put in
// where height and bearing both agree. Coordinates are public in the pilot.
export const piers=[
 ['Dust Falls',0,'A river pouring over the wall, landing on a sheet of air. Wax has put a kitchen chair on a raft and is trying to decide which one to tie the rope to.'],
 ['Barley Island',0,'A summer field lying on its side. Little blue shadows run west through the grain as you approach.'],
 ['Strings',1,'A girls’ school built between the strings of a harp. One of the larger girls is up a ladder trying to tune the schoolroom.'],
 ['The Horns',2,'A cold pile of bells. Sometimes one of them sounds and a voice answers from a great distance.'],
 ['Summer Bridge',1,'Between the cities of successive years runs a covered bridge lined with shops. You could buy a cherry here in any season.'],
 ['False Sun',0,'A ball of pure white fire that burns a long way below the surface of the river. At night a man pulls it up on a chain and covers it.'],
 ['Moth Fair',2,'Half a million little tents, transparent until a lamp lights up inside. In one of the bigger ones a moth is selling second-hand coats.'],
 ['The Reeds',1,'A drowned city. You can see the boats at the bottom, opening and shutting their sails in a wind of their own.'],
 ['Last Post',2,'In the distance a ridge of black rock divides two enormous fires. A single postman comes round the ridge on horseback. It takes him all morning.'],
]
export const band=['low','middle','high']
export const point=(x,h=piers[x][1])=>x+' '+band[h]+(piers[x][1]===h?' · '+piers[x][0]:'')
export const voyages=[
 {
  name:'The bridle',from:0,turns:5,rule:'A heavy load. Winds +1, −1, +2.',
  intro:'Wax has bound the old bridle in a pallet of green wood. At each buckle, a swarm of blue flies rests in perfect formation. “The mother who wore this never came back,” he says. “The people at the Horns call for her. The people at the market would melt it into dinner bells.”',
  ends:[
    [3,'Call the missing cow','water','In the place made for a tongue they hang up the bridle. A deep sound. The clouds separate and a whole mountain of horns comes up the slope. In the folds behind one ear a lake cradles a few acres of shore.'],
    [6,'Cast a thousand dinner bells','food','The bronze comes out alive. The little bells start ringing in the moulds and at the first stroke all over the fair people begin to turn their chairs towards one another.']]
 },{
  name:'School under glass',from:2,turns:6,rule:'The school swings. Wind direction reverses on the second stroke and every other stroke after.',
  intro:'One high note too many. The school has come off between the strings in one piece and is swinging on its last hook. You look through the glass at a roomful of faces. The girls have taken a vote on where they want to go. It came out even.',
  ends:[
    [7,'Launch the school as a submarine','beds','The last hook bends open. The girls pass you each a small sealed note to be opened if it all goes wrong. Then little ballast tanks fill and the ship sinks very neatly between the towers. One by one lamps come on in all the windows.'],
    [8,'Make a school for the post','roads','You watch twenty-eight little figures struggle into mail coats made for men two feet taller. A rider gets off his horse to show them how to pin up the sleeves. The school opens again on Monday in twenty-eight different places.']]
 },{
  name:'Two dawns',from:5,turns:6,rule:'Heat makes you rise. Low wind +2, middle −1, high +4. No two strokes in the same band.',
  intro:'The lamplighter has turned the winch one time too many. The sun has come up in two smaller pieces. He wraps one in his wet coat and begs you to get it away from here before the two of them start looking for one another.',
  ends:[
    [1,'Give the farmers a second summer','food','You cut the knot and a ball of light falls straight into the wheat. Over the top of the green crop a second crop begins to grow, tall and golden. The harvesters go out on stilts.'],
    [4,'Warm the winter side of the bridge','heat','People from the shadow side stand in the little patch of light for a long time. They turn their hands over. Then they go indoors and come out again with their chairs.']]
 },{
  name:'The drowned choir',from:7,turns:6,rule:'A tow against the current. Winds −1, +2, −3. Touch low water before putting in.',
  intro:'You lower a cord into the water. One after another the drowned sailors tie on. Halfway through the operation one begins to sing a song of home and the rest join in, one deep voice after another. The tow is very strong now.',
  ends:[
    [3,'Join the bell ringers','voice','Forty lengths of cord vanish into the mouths of forty dark bells. A sailor ties each one to his ankle. On a signal they leap out together. The tide falls six feet under the great cry that goes up.'],
    [2,'Teach the children the names of the deep','beds','The crew can’t come all the way out. You string a row of buckets along the quay. At every bucket a student kneels down to listen, slate propped on one thigh. The first word to come up is a girl’s name.']]
 }
]
export const origin=x=>voyages.findIndex(v=>v.from===x)
export const docked=r=>r.h===piers[r.x][1]
export const wet=r=>r.job!==3||r.low
export const wind=(r,h)=>r.job===0?[1,-1,2][h]:r.job===2?[2,-1,4][h]:[1,-2,3][h]*(r.job===3||r.job===1&&r.turn%2?-1:1)
export const start=x=>({x,h:piers[x][1],turn:0,job:-1,low:false})
export const advance=(r,h,brake=false)=>{
  const x=(r.x+(brake?0:wind(r,h))+9)%9
  return {...r,x,h,turn:r.turn+1,low:r.low||h===0}
}
export const legal=(r,h)=>Math.abs(r.h-h)<=1&&!(r.job===2&&r.h===h)

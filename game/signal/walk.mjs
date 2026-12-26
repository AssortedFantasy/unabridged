import {calls} from './calls.mjs'

// Optional river exchanges from the relief barge. Nobody has to stay
// behind to run a service. The wireless carries a little of each street.
const ways={
  pool:['Build a diving board','The first dive is agony to watch. For a moment Gannet simply lies on the surface of the hard, bright ice. Then the tips of his fingers go through. You can see him underneath it all the way to the edge of the world.','coast','Follow the swimming hole to Shingle Bay.'],
  crater:['Mark the way home from school','Moss puts a stone on the corner. A little farther on he puts another. When the last one is in place he walks back to the beginning and waits for the bell.','high','Follow the stones to the Windward Steps.'],
  post:['Put up the first letter box','Pim leans over with his ear to the slot, listening to people thinking about other people. “Now then. I suppose I could try writing one myself.”','ink','Ride in the mail van to the Lettered Coast.'],
  cells:['Take down the prison door','Quince takes the brass numbers off one at a time, putting each one into a cloth bag. “I called people these things for twenty years.” The door becomes a bridge over the gutter.','court','Cross the bridge to the Last Court.'],
  film:['Put the screen on wheels','Lo tucks the audience in first. When the first reel is over, the whole row of seats goes forward into a valley full of trees. “Mind the low branches.”','glass','Catch the moving picture to the Glass Marches.'],
  station:['Set the clock by hand','The minute hand has been stuck at the hour of the flash. Ivo takes it between the finger and thumb of his good hand and pulls it forward. Around every house a little circle of snow melts.','clock','Walk the long minute to the Meridian.'],
  tank:['Climb the tower ladder','Sen puts her new foot on the first rung. It catches. She puts it down again. From the top of the ladder comes a little cough of encouragement. Longleg is waiting.','spire','Climb across to Twelve Towers.'],
  box:['Carry the pie across the street','Aunt Bell crosses the street as slowly as she can, stopping several times to adjust the cover over the dish. “I’m trying to remember,” she says, “when I was last this warm all the way through.”','brass','Take the supper trolley to the Ninth Borough.']
}
export function walks(c,add){
  const f=c.f,p=f.negative,group='Walking nights'
  for(const k of f.saved)if(c.done('orbit:walk'+k)){
    const [name,line,stop,hint]=ways[k]
    if(!p.walks?.includes(k))add('steps'+k,calls[k].person+' · '+name,{group,hint:'Open a permanent road. '+hint},()=>{
      c.log(line)
      ;(p.walks??=[]).push(k);c.xp('heart')
      if(p.walks.length===4)c.mark('paths','Laid out the first four roads on Vanishing Street')
      if(p.walks.length===8){
        c.give('signalShoes');c.mark('feet','Walked with every voice on Vanishing Street')
        c.log('There is a pair of shoes on the step. Eight small signatures on the soles. They are exactly your size.')
      }
    })
    else if(!(stop==='brass'&&p.final==='an airship'))add('road'+k,'To '+c.place(stop).name,{group,hint},()=>{
      c.move(stop);c.log(hint)
    })
  }
}

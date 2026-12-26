// Public interchanges. Each is a meeting point for multiple campaigns.
// Keep outward journeys short. Link back across the continent too.
import {story} from '../story.mjs'
// atlas:finish unlocks the chain. line records a walk between two old poles.
// midpoint is a movable extra stop, never a pole for measuring a new line.
const readings={
  free:'A courier holds the foot of your pole steady with her boot. The upper town is nine inches farther away on paydays.',
  vine:'You beat the stake in with a stone. A voice beneath the vines asks you in the old tongue to move it a foot to the left.',
  high:'You have to lie on the ice to read the scale. A length of white sewing cotton is all that separates the day’s two weathers.',
  sun:'The birds rise. For three breaths the shadow of the arch lies clean on the sand. You drive a peg through its tip.',
  fell:'You put a nick in the wall. By the time you pack up you can fit your little finger between the nick and your mark on the turf.',
  under:'Your chalk floats off the rock and settles on the water. Across the lake another surveyor lifts a lamp in answer.',
  court:'The court has grown one pillar since the last survey. Behind it somebody has put out a clean chair.',
  sky:'Your plumb line points straight up. You wind it in quickly before the swifts can start building on it.',
  still:'A woman on the east bank sets down her basket and lines her thumb up with your pole. You used to know her.',
  clock:'Your own shadow arrives late. You mark the spot where it should have been. It steps neatly into place.'
}
const sites=Object.keys(readings)
const marked=(f,k)=>sites.includes(k)&&f[k]
const trapped=(c,k,line)=>!sites.includes(k)&&c.place(k).links.every(road=>line.includes(road))
function lineNote(c){
  const line=c.f.line, n=line.length-1
  const middle=n%2===0&&n?line[n/2]:null
  const next=!n?'Walk an even number of roads to a different marked station.':
    trapped(c,c.at,line)?'Every road back crosses the wire. Reel it in and try another way.':
    !middle?'One more road for an even length.':
    sites.includes(middle)?'Middle falls on an old pole. Extend the line.':
    c.f.midpoint===middle?'Halfway at your current stop. Extend the line.':
    'Halfway at '+c.place(middle).name+'. '+(marked(c.f,c.at)?'Fold here or keep walking.':'Finish at a marked station.')
  return 'Line from '+c.place(line[0]).name+' · '+n+' roads. '+next+' No repeats or shortcuts.'
}
function breakLine(c){
  c.f.line=null
  c.log('The survey line goes slack. Start again at any marked pole. Your chain is intact.')
}
export default story('atlas','The King’s Survey',`
>free quay|Free City of Lorn|Couriers take the seven stairways two steps at a time. The whale-oil lamps burn all day under the arcades. In a tobacconist’s window a little model of the city is smoking.
>vine free green|The Red Cantons|A footpath among the vines. At each wall the accent changes a little and you have to put your hat on a different way round. By the last field people are speaking the language of the dead.
>high pass|The Windward Steps|Steps cut in the ice take you up onto the back of the weather. Snow on one side and blazing sunshine on the other. A line of tents stands with one peg in each.
>sun high coast|Ibis Gate|You walk down a dune into the shadow of a thousand red birds. Under the arch a woman holds her stall cloth over her head until the flock passes. Beyond her lies the desert.
>fell woods|Houndfell|A stone wall runs through miles of heather, without beginning or end. On the far side of it, slow as the hour hand of a clock, the hills are on the move.
>under mine fen|The Lantern Sea|From a black beach you can see a blacker tide slapping against the roots of the mountains. Ships trail wet lamps on fishing lines. A lake this deep has weather of its own.
>court ruin free|The Last Court|A stone colonnade, half a mile long, where the king holds court. Somewhere along its length his ancestors have begun to turn up for work again.
>sky high fell|The Blue Stair|A ladder of nesting swifts hangs from the lip of the moon. Directly overhead a pair of hauliers carry a piano across it, arguing in quite ordinary voices.
>still court under|Stillwater|Here, on the west bank, all the mourners wear green and carry fruit. Over on the east bank you can see their dead borrowing bowls from one another.
>clock sky sun|The Meridian|A day’s light all at once, from dawn to dusk along the platform. The guards have tied their watches in handkerchiefs. Time comes and goes on the rails here.
>rim coast|Rimhaven|The land ends here in a low shelf covered in oyster shells. An entire fleet has hauled itself up out of the water to spend the winter on wheels.
>jade rim sun|The Jade Estuary|A hundred little streams weave in and out of the mangroves. The old sea wall runs like a red thread through the canopy. You can hear the saluting guns of a homecoming.
>steppe sun vine|The Sorrel Sea|Grass right up to the horizon. A long procession of riders comes into view, each carrying a single piece of a house. The young man with the chimney has a stork nesting in his hat.
>frost high|The Pale Reach|A chain of frozen waterfalls ticks in the weak sunlight. On the horizon a tower swings a beam of warm light across the ice. Where it passes, green things rise and open their mouths.
>red fell frost|Kettle Country|Steam rising from the bracken. The ground has a soft crust with fire underneath. The village smiths hammer out candles of hot iron which give enough light to walk by.
>glass ruin red|The Glass Marches|The fields are full of reflections of a great forest. A line of barefoot children is picking its way across the sky between the roots. They look down and dare you to follow.
>spire free|Twelve Towers|In the upper town, all the windows open into the same square mile of air. Below, the streets are tight with porters hauling water up in baskets lined with beeswax.
>ink spire still|The Lettered Coast|A fine grey sand that remembers footsteps. At low water the names of the first sailors can still be read on the underside of the pier.
>bone under jade|The Rib Roads|Beyond the mangroves, a succession of white arches sinking into the earth. Old hunters boil the dust here for soup. A cook picks a tooth the size of a lemon out of your bowl.
>orchard vine glass|The Yearwood|The trees hold their seasons separately. You pass between a blackthorn in flower and an oak letting go of its last leaf. Under the oak a young buck has fallen asleep in mid-stride.
>veil clock ink|The Velvet Border|A curtain runs down the middle of the street. At intervals someone draws it back, asks you to describe the room you slept in as a child and lets you pass.
>brass clock spire|The Ninth Borough|All that remains of the mountains here is a black grit that gets in your teeth. The foundries have moved underground. Their office workers still come up at noon to eat in the sun.
+atPass|Surveyor’s chain|Measure a road and you can walk its length again in a step. Use at any survey station.
@quay
sign 0h|Take the surveyor’s oath|“And if the map and the country differ?” asks the clerk. “I will correct the map.” He tears a strip of blue paper in half, gives you one piece and eats the other.|Mark any six survey stations for a travel shortcut.
? finish|Use the chain between any two surveyed stations.
finish sites:6 +atPass +coin:15 ~lore:4|Turn in the survey|The clerk lays the links of your chain on one another. “A mile out there, barely a hair in here. Mind you don’t get your finger caught.”\\n\\nHe leaves one link open. “For a stop of your own. Run a line between two marked poles and fold it in half. The bend will always remember where it was.”||Six stations for the Survey
%finish @green @market @quay sign @free mapfree @vine mapvine @free @court mapcourt @still mapstill @under mapunder @mine @pass @high maphigh @sky mapsky @fell mapfell @sky @clock mapclock @sun mapsun @coast @quay finish @free leapvine|First chain|+atPass @vine sites:10
%fold @green @market @quay sign @free mapfree @vine mapvine @steppe @sun mapsun @high maphigh @sky mapsky @clock mapclock @sun @coast @quay finish @free leapvine line @steppe wait @sun fold leapsteppe leaphigh leapsteppe|Fold the Sorrel Sea into the chain|@steppe #atlas:fold sites:6
%lost @green @market @quay sign @free mapfree @vine mapvine @steppe @sun mapsun @high maphigh @sky mapsky @clock mapclock @sun @coast @quay finish @free line @vine @free line leapvine|A retraced step or chain jump parts the line|@vine !line !#atlas:fold
`,{
  guide:{at:'quay',text:'Survey the far roads for a chain that folds miles into a single step.'},
  modify(c){
    const line=c.f.line
    if(!line)return
    return a=>{
      if(!a.id.startsWith('go:'))return
      const next=a.id.slice(3)
      const warning=line.includes(next)?'Retracing this road breaks the survey line.':
        trapped(c,next,line)?'Dead end for this survey line.':''
      if(warning)a.hint=(a.hint?a.hint+' ':'')+warning
    }
  },
  actions(c,add) {
    const f=c.f
    if (!f.sign) return
    if(f.line)add('coil','Reel in the survey line',{hours:0,group:'Survey',hint:'Abandon this measurement. Keep your current stops.'},()=>{
      f.line=null;c.log('You coil up the wire.')
    })
    if (!sites.includes(c.at)&&f.midpoint!==c.at) return
    if (sites.includes(c.at)&&!f[c.at]) add('map'+c.at,'Mark the station ('+(f.sites||0)+'/'+(f.sites>=6?10:6)+')',{group:'Survey',hint:'Earn 2 coin.'},()=>{
      f[c.at]=true; f.sites=(f.sites||0)+1; c.give('coin',2)
      c.log(readings[c.at]+(f.sites===6?' Time to report at Orr Ferry.':f.sites===10?' Every pole on the roll is accounted for.':''))
    })
    else if(f.finish){
      if(!f.line&&marked(f,c.at))add('line','Run a survey line',{group:'Survey',hours:0,
        hint:'Add a private chain stop halfway between marked poles. Walk an even number of roads without repeating a place.'},()=>{
        f.line=[c.at];c.log('You hook the open link over the foot of the pole and walk out a yard of fine wire.')
      })
      if(f.line?.length>=3&&f.line.length%2&&marked(f,c.at)){
        const k=f.line[(f.line.length-1)/2]
        if(!sites.includes(k)&&k!==f.midpoint)add('fold','Fold the line at '+c.place(k).name,{group:'Survey',hours:0,
          hint:f.midpoint?'Replace your private stop at '+c.place(f.midpoint).name+'.':'Add this stop to the chain.'},()=>{
          f.midpoint=k; f.line=null
          c.mark('fold','Added a stop to the King’s Survey')
          c.log('The wire doubles back on itself. Where the halves meet you can hear the sounds of '+c.place(k).name+'. You close the link.')
        })
      }
      const stops=sites.filter(k=>f[k])
      if(f.midpoint)stops.push(f.midpoint)
      for(const k of stops) if(k!==c.at) add('leap'+k,'Step to '+c.place(k).name,{group:'Surveyor’s chain', hours:0,hint:f.line?'Breaks your survey line.':''},()=>{
        c.move(k); c.log('You take a single step. For the briefest instant your legs are miles long.')
      })
    }
  },
  after(c,a,prev){
    const line=c.f.line
    if(!line||c.at===prev.at)return
    if(a.id!=='go:'+c.at||line.includes(c.at))breakLine(c)
    else line.push(c.at)
  },
  defeat(c){if(c.f.line)breakLine(c)},
  scene(c){if(c.f.line)return lineNote(c)},
  journal(c){
    const f=c.f
    if(f.line)return lineNote(c)
    if(!f.sign)return
    const remaining=sites.filter(k=>!f[k]).map(k=>c.place(k).name).join(', ')
    if(f.finish)return 'Step between marked stations.'+(f.midpoint?' Private stop · '+c.place(f.midpoint).name+'.':' Run a survey line to add a private stop.')+(remaining?' Unmarked · '+remaining+'.':'')
    if(f.sites>=6)return f.sites+' stations marked. Report at Orr Ferry for your chain.'
    return (f.sites||0)+' of 6 marked. Unmarked poles · '+remaining+'.'
  }
})

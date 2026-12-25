// Public interchanges. Each is a meeting point for multiple campaigns.
// Keep outward journeys short. Link back across the continent too.
import {story} from '../story.mjs'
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
+atPass|Surveyor’s chain|Measure a road and you can walk its length again in a step. Use at any survey station.
@quay
sign 0h|Take the surveyor’s oath|“And if the map and the country differ?” asks the clerk. “I will correct the map.” He tears a strip of blue paper in half, gives you one piece and eats the other.|Mark any six survey stations for a travel shortcut.
? finish|Use the chain between any two surveyed stations.
? sign|Mark six stations, then report at Orr Ferry. Look in Lorn, the Red Cantons, the Windward Steps, Ibis Gate, Houndfell, the Lantern Sea, the Last Court, the Blue Stair, Stillwater and the Meridian.
finish sites:6 +atPass +coin:15 ~lore:4|Turn in the survey|The clerk lays the links of your chain on one another. “A mile out there, barely a hair in here. Mind you don’t get your finger caught.”||Six stations for the Survey
%finish @green @market @quay sign @free mapfree @vine mapvine @free @court mapcourt @still mapstill @under mapunder @mine @pass @high maphigh @sky mapsky @fell mapfell @sky @clock mapclock @sun mapsun @coast @quay finish @free leapvine|First chain|+atPass @vine sites:10
`,{
  actions(c,add) {
    const sites=['free','vine','high','sun','fell','under','court','sky','still','clock']
    const f=c.f
    if (!f.sign || !sites.includes(c.at)) return
    if (!f[c.at]) add('map'+c.at,'Mark the station ('+(f.sites||0)+'/6)',{group:'Survey'},()=>{
      f[c.at]=true; f.sites=(f.sites||0)+1; c.give('coin',2)
      c.log('You measure the shadow of the pole and hammer two silver pennies out of the notch at its foot.'+(f.sites===6?' Time to report at Orr Ferry.':''))
    })
    else if(f.finish) for(const k of sites) if(f[k]&&k!==c.at) add('leap'+k,c.place(k).name,{group:'Surveyor’s chain', hours:0},()=>{
      c.move(k); c.log('You take a single step. For the briefest instant your legs are miles long.')
    })
  },
  journal(c){if(c.f.sign&&!c.f.finish)return (c.f.sites||0)+' of 6 stations. '+((c.f.sites||0)>=6?'Report at Orr Ferry.':'Mark the survey poles on the far roads. Start in Lorn beyond Orr Ferry, then try the Red Cantons and the Last Court.')}
})

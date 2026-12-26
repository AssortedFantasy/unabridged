// A page of your actual history serves as the precedent. Deliberately read
// public deeds, never private progress. Authors can add their id to a lineage.
export const voices={
 way:['The long road','Exchange the next two cuts.', 'core key atlas path profile guild'],
 blood:['The red precedent','Pass three printed streets in one stride. Spend a meal.', 'arena banner bastion blade crown curse host hero hostages lists march monk siege steel wrath wright'],
 life:['What lives will live','Reach across one street to bring somebody aboard.', 'affairs bond cradle cousins deeds feast grief hearth inn kin legacy pair port supper tenement village vow'],
 beast:['Open country','Lay a track. Ride over the next street without paying for the landing.', 'angle colony derby familiars flora forest hunt mimic pack plot ranch rat ratking summer taiga wilds'],
 glass:['A world reflected','Turn the whole remaining sequence of cuts backwards.', 'after bare bonfire confession dream fairy gospel hall mirror mirrorland moth necro river shrine waking'],
 ink:['The black letter','Cancel a cut. That street will stand to the end.', 'archive bar books history letter library mask pilgrim press royal school speech study truce words'],
 shore:['Water finds a way','Slip to the first unvisited ford, water traveller or inn ahead. Ignore its hazards.', 'below canal caravanserai fleet giant glacier kite monsoon regatta road sail seaside tide weather wheelhouse winter'],
 tool:['The iron hand','Fit a spare bench and mend a broken spoke.', 'aqueduct blast clockworks cloth engineer fire foundry furnaces logic loom miller quarry silk stone tower'],
 rogue:['Everything has a price','Turn the next obstacle into a supper house.', 'brew cards chrome disgrace exchange gaol heist messenger ruinous spy treasure vault wanted'],
 edge:['Over the horizon','Put the next street at the end of the road, close to the exit.', 'crag crypt deep descent fossil frontier gryphon hunger hungerpit lantern maze mud nomad plateau reef reliquary wyrm'],
 star:['An empty sky','Bring back a vanished street immediately ahead of you.', 'continuum djinn far loop machine marrow orbit outside parasite planet signal singular void'],
 song:['Hold the note','Walk to the next street without a cut.', 'ball coven doubles draughts form masters playhouse song stage wheel']
}
const school=Object.fromEntries(Object.entries(voices).flatMap(([id,[,,keys]])=>keys.split(' ').map(k=>[k,id])))
// Reunited neighbours tell you their own story once you visit their street.
export const localStories={reed:'blood',lock:'tool',veil:'song',saw:'shore',bear:'ink',aunt:'beast',blue:'glass',tub:'edge',wit:'rogue',page:'life',south:'star',bones:'way'}
export function precedents(c){
 const out={way:{title:'The key in your pocket',n:0}}
 for(const [k,title] of Object.entries(c.f.visit||{})){
   const v=localStories[k]
   if(v)out[v]={title,n:(out[v]?.n||0)+1}
 }
 for(const [id,d] of Object.entries(c.state.marks)){
   const [prefix]=id.split(':')
   if(prefix==='last')continue
   const voice=school[prefix]||'way'
   out[voice]={title:d.title,n:1+(out[voice]?.n||0)}
 }
 return out
}
export function voiceMenu(c,add){
 const f=c.f
 for(const [i,{title,n}] of Object.entries(precedents(c))){
   const [verb,hint]=voices[i]
   add('voice'+i,verb,{group:'A page to keep',hours:0,hint:title+' · '+hint+' '+(n>=3?'Three uses.':'Two uses.')},()=>{
     f.voice=i;f.menu=''
     c.log('You use a page from your own life. “'+title+'.” On the back, in the hand of a man now dead, a little note.\n\n'+hint)
   })
 }
 add('back','Close your book',{hours:0},()=>{f.menu=''})
}

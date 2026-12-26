// Real steps. Each group starts in the Office unless a previous group moves.
const play=seq=>seq.trim().split(/\s+/).map(x=>x.startsWith('@')?'go:'+x.slice(1):x.includes(':')?x:'engineer:'+x)
const start=play('@green @market @quay @free @spire @brass @oxYard brief')
const milk='span0 pier2 pier4 load cross spans'
const dye='span1 pier2 pier5 deck2 beamchain cross load pier2 pier5 deck2 beamplate cross spans'
const comb='span2 pier1 pier3 pier4 pier4 pier6 cross fresh load pier1 pier3 pier3 pier6 deck3 beamchain cross spans'
const buckle='span3 pier4 pier7 deck0 beamchain deck4 beamchain cross fresh load pier1 pier1 pier4 pier4 pier7 pier7 pier8 deck1 beamplate deck4 beamplate cross spans'
const span=play('@oxRift '+[milk,dye,comb,buckle].join(' '))
const ram='drive0 delay2 delay2 spin drives'
const elevator='drive1 delay2 fork2 spin drives'
const heel='drive2 delay1 fork1 spin drives'
const season='bank bank west0down west0down west0down west2up west2up crop'
const barge=[
 'ship0 fill pour0 sail0 pour1 sail1 fill high',
 'ship1 pour1 sail1 pour0 sail0 drain low',
 'ship2 pour0 drain sail0 pour1 pour0 pour1 bay sail1 sail0 drain bay sail1 fill fill low high',
 'ship3 pour0 sail0 drain pour1 bay sail1 fill pour0 sail0 drain pour1 bay sail1 fill low high',
 'ship4 fill pour1 bay sail1 fill raft pour0 sail0 drain pour1 sail1 fill bay pour0 sail0 drain low high pour1 bay sail1 fill high',
 'ship5 pour0 bay sail0 drain raft pour1 sail1 fill pour0 sail0 drain bay pour1 sail1 fill low pour0 bay sail0 drain low high'
]
const relief='envoy watch cable bow tow0 swap13 haul tow1 swap02 swap12 right haul'
const route=[ 'BM BM MJ','BM BM MJ KJ RJ','JC CH JH RC CH','UK KR RS SY YT SY YT UK KR RS','BF FK KR RC CH MJ JC BM RS SY YT FU BM MJ']
const rails=route.map((r,i)=>{
  let s='table'+i
  if(i)s+=' '+route[i-1].split(' ').map(e=>'pageselect choose'+e[0]+' lift'+e).join(' ')
  s+=' '+r.split(' ').map(e=>'pageselect choose'+e[0]+' line'+e).join(' ')
  return play(s+' run pageoffice')
})
export default [
 {name:'Singling the shift line, then calling it back from the platform',
  steps:[start,play('@oxLine pagetrack lineBM lineBF followBM lineMJ lineFM pagetimes first1 retime1 divert0 run pageoffice liftAll @oxYard @oxRift tickets relay0 trainM @oxLine pagetimes divert0 pageoffice pattern run')],
  check:c=>c.done('engineer:relay')&&c.f.tracks.BM===1&&c.f.dispatch[0][0]==='BFM'&&c.f.order[0][0]===1&&c.f.offsets[0][1]===1},
 {name:'Only the east bank sells its first harvest',steps:[start,play('@oxFens crop west1up')],check:c=>[null,1,null,3,null,5].every((k,i)=>k===c.f.lastSale[i])&&c.count('coin')===17},
 {name:'Full stores still feed the towns',steps:[start,play('@oxFens '+season+' crop crop')],check:c=>c.count('coin')===24&&c.count('cloth')===3&&c.f.food},
 {name:'Rotate Quill and rest a field at Mutton',steps:[start,play('@oxFens '+season+' plot0 plant1 plot1 plant7 crop plot0 plant0 plot1 plant1 crop')],check:c=>c.count('coin')===28&&c.f.lastSale[0]===0&&c.f.lastSale[1]===1},
 {name:'Keep Long Petal at the rolling shop',steps:['key:up','key:hush','wear:knSteel','key:down',start,play('@oxRift '+milk+' '+dye+' @oxYard quarry')],check:c=>c.f.quarry&&c.wears('knSteel')&&!c.has('iron')},
 {name:'Four economical roads and heavy trains',steps:[start,span,play('wear:oxRule')],check:c=>c.f.bridges.every(n=>n===2)&&c.done('engineer:economy')&&c.trait('focus')>=1},
 {name:'Steam trials and hot wax',steps:[start,play('@oxMill '+ram+' '+elevator+' '+heel+' drive3 delay1 delay1 delay1 fork1 delay3 fork3 spin drives drive4 delay2 delay2 delay3 fork3 spin drives @oxYard @oxRift '+milk+' @oxYard @oxCouncil read0 clause1 read1 clause1 read2 clause1 seal '+relief+' bodies truth walk')],check:c=>c.has('oxSpoke')&&c.done('engineer:drive')&&c.done('engineer:walk')},
 {name:'Melt, drought, six medals and flood relief',steps:[start,play('@oxMill '+elevator+' @oxYard @oxFens '+season+' sow climate bank bank bank bank bank pump west0up west2down crop climate pump bank bank west0up west2up cut0 cut1 plot2 plant0 crop @oxStep ship0 fill undo berth '+barge.join(' ')+' @oxYard chart')],check:c=>c.done('engineer:stairs')&&c.f.dust&&c.f.melt&&c.f.chart&&c.has('oxWrit')},
 {name:'Seven votes and a city in ice',steps:[start,play('@oxRift span0 cross spans '+milk+' @oxMill '+ram+' @oxYard @oxStep '+barge[0]+' @oxYard @oxCouncil lobby member5 hear hear hear return seal '+relief+' bodies truth winter post tow2 swap02 swap12 left haul tow3 swap01 right haul bodies reunion post back @oxCouncil @oxYard birch')],check:c=>c.f.reunion&&c.f.testimony&&c.done('engineer:winter')&&c.f.birch},
 {name:'Trust road and wax flotilla',steps:[start,play('@oxRift '+milk+' '+dye+' @oxStep '+barge[0]+' '+barge[1]+' @oxYard @oxCouncil chair member1 read0 clause2 read1 clause2 read2 clause2 seal rights trust '+relief+' bodies truth launch')],check:c=>c.done('engineer:loose')&&c.done('engineer:shore')&&c.done('engineer:launch')},
 {name:'All five rail contracts and a ride home',steps:[start,span,play('@oxMill '+heel+' @oxYard @oxFens '+season+' @oxStep '+barge.slice(0,3).join(' ')+' @oxLine fund'),rails,play('tickets trainB')],check:c=>c.done('engineer:marshal')&&c.at==='brass'}
]

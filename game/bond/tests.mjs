const test=(name,path,check)=>({name,steps:path.trim().split(/\s+/).flatMap(x=>x.startsWith('@')?'go:'+x.slice(1):x.startsWith('!')?x.slice(1):x.includes(':')?x:x==='s'?['bond:with','bond:story']:'bond:'+x),check})
const family='meet takehester bowl @green @market s haggle @quay @free @spire @brass s door visitor kiln @spire @free s retail @quay s bundle'
const gate='@green meet takesen @woods s doll notes @fen @under s penitent @still s believer @ink s painter @spire @free @vine @steppe @sun s show twin'
const court='@green @market @pass @ruin @glass @miStair mirror:look mirror:cover mirror:oath mirror:honest @miFruit mirror:lace mirror:tithe mirror:vote mirror:walkFighand mirror:kissFig @miBar mirror:otter mirror:string mirror:sink @miStair mirror:invite mirror:danceFig mirror:wearHound mirror:dancePike mirror:wearSun mirror:danceVeil mirror:danceReed mirror:draw @miFruit mirror:trystFig @miStair mirror:hands @miFruit mirror:loveFig mirror:vowFig @miBar mirror:riskReed @miLodge mirror:savePike @miStair mirror:down mirror:below mirror:rowbird mirror:rowalone mirror:rowdog mirror:rowbird mirror:rowbell mirror:rowalone mirror:rowbird mirror:friday mirror:cry mirror:turn mirror:returned mirror:up mirror:call mirror:movecitizen mirror:switch mirror:judge'
const wedding='@green @vine @pairHall pair:door pair:work pair:jo pair:sober @pairKitchen pair:mo pair:stand pair:fat @pairLoft pair:se pair:act pair:petal @pairHall pair:ready pair:plan pair:seatM pair:seatF pair:seatJ pair:seatS pair:seatP pair:serve pair:divide'
const oldMarriage=(lover)=>{
 const early=court.split(' @miFruit mirror:lace')[0]
 const finish=court.slice(court.indexOf(' @miStair mirror:down'))
 return early+(lover==='Pike'?
 ' @miLodge mirror:salute mirror:call mirror:sal mirror:switch mirror:cut mirror:switch mirror:cut mirror:walkPikehand mirror:kissPike @miBar mirror:otter mirror:string mirror:sink @miStair mirror:invite mirror:dancePike mirror:danceFig mirror:danceReed mirror:danceVeil mirror:loose @miLodge mirror:trystPike @miStair mirror:swords @miLodge mirror:lovePike mirror:vowPike @miBar mirror:riskReed @miFruit mirror:saveFig':
 ' @miBank mirror:bank mirror:numbers mirror:blamePike mirror:burn mirror:walkVeilhand mirror:kissVeil @miFruit mirror:lace mirror:tithe mirror:vote @miStair mirror:invite mirror:danceVeil mirror:dancePike mirror:danceReed mirror:danceFig mirror:loose @miBank mirror:trystVeil @miStair mirror:swords @miBank mirror:loveVeil mirror:vowVeil @miLodge mirror:riskPike @miStair @miFruit mirror:saveFig')+finish
}
const meal='meet takehester bowl @green @market with talk owe'
const keep=meal+' guilty @green @inn with talk returnTime'
const breakWord=meal+' guilty buy:cloth @quay with talk smile view menu help meal work'
const school='bea turn cut amos heave cut dart dart rest heave butt heave kit cut dart dart butt rest dart butt cup cut cut cut rest heave butt cut back butt dart back dart dart commons teachcut run run erase teachdart run erase teachheave teachbutt run erase teachcut run erase erase teachbutt run erase teachturn run shade heave cut heave'.split(' ').map(k=>'lists:'+k).join(' ')
const lies='@green @market @pass meet takenico @ruin s stone hero @pass @mine s deputy @pass @market @green @woods @fen s low measure @woods @green @market @pass @ruin s old deaf menu talk'
const twoRows=lies.replace('s deputy','with talk owe refuse menu story deputy')
const frame='path:past path:pastcell path:trainguile path:takepalm path:use disgrace:openhere disgrace:flick @green disgrace:openhere disgrace:openplant disgrace:plantinn @market @quay meet takelua @market @green @inn disgrace:openhere disgrace:report'
export const tests=[
 test('Lua hears a name',frame,c=>c.f.roster.lua.disagree==='disgrace:accuse'),
 test('In every language',frame+' with talk listen @green disgrace:openhere disgrace:translate',c=>!c.f.roster.lua.disagree&&c.f.roster.lua.memory['disgrace:recant']&&c.state.flags.disgrace.swaps[0].cleared==='lua'&&c.has('disXgreen')),
 test('Two things wrong at Six Boards','@green @listsYard '+school+' @green @market @quay @free @court @hostYard host:accept host:roster host:hirepupils @court @ruin @pass meet takenico menu talk bond:pasthost:pupils bond:pastlists:alone listen listen',c=>!c.f.roster.nico.disagree&&c.f.roster.nico.trust>=2),
 test('A fine distinction','path:past path:pastcell path:trainguile path:takebarter '+meal+' refuse',c=>c.f.roster.hester.broke&&c.f.roster.hester.question===2),
 test('A dry year','path:past path:pastfield '+meal+' guilty',c=>!c.f.roster.hester.broke&&c.f.roster.hester.insight>=2&&c.has('bread',3)),
 test('Tea while it is hot',keep+' look',c=>c.f.roster.hester.returnDue==='kept'&&c.f.roster.hester.trust===4),
 test('Last job on credit',breakWord,c=>c.f.roster.hester.returnDue==='late'&&c.f.roster.hester.trust===5&&c.trait('haul')===0&&c.has('oil',2)),
 test('A debt survives parting',breakWord+' menu meet alone @market @green @inn meet takehester menu talk returnTime look',c=>c.f.roster.hester.returnDue==='mended'&&c.f.roster.hester.trust===5&&c.trait('haul')===2),
 test('Not a hearing problem','path:past path:pastsiege '+lies+' undo',c=>c.f.roster.nico.recognised&&!c.f.roster.nico.broke),
 test('Two separate apologies',twoRows+' undo look',c=>c.f.roster.nico.broke&&c.f.roster.nico.hearing&&!c.f.roster.nico.sorry),
 test('At the mess',twoRows.replace('old deaf','old @court s law @ruin s deaf')+' statement undo look @pass s eileen @market @quay s span first',c=>c.done('bond:statement')&&!c.f.roster.nico.broke&&c.has('wood',4)),
 test('The key alone buys no wood',lies.replace('old deaf','old @court s law @ruin s deaf')+' undo @pass s eileen @market @quay s span first',c=>c.count('wood')===2),
 test('The new favour rules',wedding+' @pairKitchen pair:moth meet takemoth @pairHall @vine @green @market buy:herb pair:help with help work work',c=>c.state.flags.pair.unpaid&&c.f.active==='moth'),
 test('The old guard',oldMarriage('Pike')+' meet takelinn @glass @ruin s terms @court s gate @ruin @pass @mine s guard @pass @ruin @court s sponsor @ruin @glass @miStair @miLodge s order',c=>c.has('boCuff')),
 test('Five estimates',oldMarriage('Veil')+' meet takeviol book @glass @ruin @pass @mine s bar @pass @market s wool @quay s fare @free s bid @court s seal @free @spire s offer penny @free @court @ruin @glass @miStair @miBank s share',c=>c.has('boWatch')),
 test('Winter off',family+' @free @spire @brass s divide @spire s apology @brass s dividend pane wear:boApron s visitCely',c=>c.done('bond:dividend')&&c.trait('fire')>=4),
 test('Mother and daughter',family.replace('visitor','shout')+' @free @spire @brass s divide @spire s apology @brass s mother @clock @sun @steppe @vine @green s pane',c=>c.done('bond:mother')&&c.has('boApron')),
 test('Ferry span','@green @market @pass meet takenico @ruin s stone hero @pass @mine s deputy @pass @market @green @woods @fen s low measure @woods @green @market @pass @ruin s old chain @pass s eileen @market @quay s span first cross wear:boRule',c=>c.at==='pass'&&c.trait('dig')>=4),
 test('Velvet wedding','@green @market @quay meet takelua vows @free s match wife race read menu supplies fetchbread menu story paint dash @spire @ink @veil s front child @ink @spire @free @quay @market @green @inn s widow @green @market @quay s husband @free @spire @ink @veil s shelter cheers wear:boRings',c=>c.done('bond:shelter')&&c.rank('guile')>=2),
 test('Anatomy',gate+' @steppe @vine @free s school @vine @green @inn s showme @green @vine @steppe @sun s teach perform wear:boPick @steppe @vine @green s returned',c=>c.done('bond:perform')&&c.trait('speed')>=2),
 test('The road book','meet takehester key:turn @green !helm !bake !bake @market buy:rope buy:cloth @green !spin !spin with make makeboBed wear:boBed @inn !rest with help meal planheart menu lessons teachheart menu meet alone @green meet takesen @woods s doll notes @green @inn with meet takehester menu lessons studysen',c=>c.f.lesson.from==='sen'&&c.trait('vigor')>=4),
 test('A shared history','@green !helm @woods !cut:2 !cut:1 !wait !wait !wait !window @green !tell @market buy:rope @green @woods !home @green @inn meet takehester menu talk bond:pastcore:home @green @market @quay with talk smile view look',c=>c.f.roster.hester.insight>0),
 test('A picture for the guild',wedding+' @pairKitchen pair:moth meet takemoth folio @pairHall @vine @green s root @market @quay s eel @market s hang @green @vine @pairHall @pairKitchen s dish kitchen @pairHall pair:stay',c=>c.done('bond:kitchen')&&c.has('boPlate')&&!c.f.active),
 test('The dog boat',wedding+' pair:walk pair:joa meet takejoa dog @vine @free @quay @coast s writ @rim s mate @coast s majority @rim @jade s rescue shipcoast',c=>c.at==='coast'&&c.has('boCollar')),
 test('Two players',wedding+' @pairLoft pair:stage pair:shoes pair:sella meet takesella trunk @pairHall @vine @free s twin @court s drawing @free s play @vine @pairHall @pairLoft s doubling',c=>c.done('bond:doubling')),
 test('A holiday for Lace',court+' meet takelace feet @glass @orchard @vine @steppe s cousin @sun s hot @steppe @vine s couple @orchard @glass @miStair @miFruit s old',c=>c.done('bond:old')&&c.trait('heart')>=1),
 test('Tuesday’s birthday',court+' meet taketuesday @glass @ruin @pass @mine !ore @pass @market @green @inn s room @green @woods s oak @green @vine @free s round @vine @green s present @woods @fell @sky @clock s stamp negative',c=>c.done('bond:stamp')&&c.has('boPhoto'))
]

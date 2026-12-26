const cstep=s=>s.split(' ').map(id=>id.startsWith('@')?'go:'+id.slice(1):'cradle:'+id)
export const door=cstep('@green @vine @orchard @cradleRow stay baby')
export const childhood=(answers,visits='')=>[...answers].map((i,k)=>cstep('say'+i+' '+(visits?visits+' ':'')+'quilt sew0'))
export const tests=[
  {name:'Leave home',steps:[door,childhood('000000000','n say0 p say0 pair say0')],check:c=>c.done('cradle:family')&&c.f.pair===8&&c.has('cradleQuilt')},
  {name:'Bena keeps drawing',steps:[door,childhood('111111111','b say0 rota givepay')],check:c=>c.f.b>=8&&c.done('cradle:pGrown')},
  {name:'Visitors at the college',steps:[door,cstep('say2 trip visitscHall @orchard @vine @scHall picnic @vine @orchard @cradleRow quilt sew1')],check:c=>c.f.quilt[0].t==='Silver thread'},
  {name:'A pigeon loft',steps:[door,cstep('say0 trip visitfree @orchard @vine @free picnic @vine @orchard @cradleRow house fitr rota given quilt'),{id:'cradle:caption',answer:'For the distant child'},'cradle:sew1'],check:c=>c.f.nr===4&&c.f.quilt[0].m==='For the distant child'}
]


const route=[
  '@orchard @vine @free @quay',
  '@market @pass @mine',
  '@pass @market @quay @free',
  '@vine',
  '@free @court @still',
  '@court @free @vine @orchard'
]
const perfect=[
 'wash00 wash11 heat0 heat1 wash2 wash31',
 'heat1 wash11 wash31 pour1 wash0 heat1 wash21',
 'wash20 draw1 wash31 wash1 wash00',
 'heat0 pour0 wash00 wash11 pour1 wash2 draw0 wash30',
 'heat0 wash00 heat0 heat1 wash1 wash31 pour0 wash20',
 'wash11 pour0 wash00 wash2 heat0 heat0 wash31'
]
tests.push({name:'Everyone gets a bath',steps:[door,childhood('000000000','b say1 rota givepay'),'cradle:start',route.map((s,i)=>cstep(s+' cart open '+perfect[i]+' close meal1')),cstep('@cradleRow homecoming supper')],check:c=>c.done('cradle:perfect')&&c.has('cradleAlbum')&&c.has('cradleCopper')})
const office=['go:green','go:vine','go:orchard','go:kinPost','kin:bag','go:kinNight']
const returnRow=['go:kinPost','go:orchard','go:cradleRow']
tests.push({name:'An extra Sunday',steps:[office,'kin:dream0','kin:step3','kin:nightRecord','kin:step4','kin:step1','kin:step4','kin:step0','kin:wake1',returnRow,cstep('stay baby say0 visitors invite0')],check:c=>c.f.left===4&&c.f.b===2})
tests.push({name:'The extra square',steps:[door,childhood('000000000'),cstep('@orchard @kinPost'),'kin:bag','go:kinNight','kin:dream6',...[...'36..3/47..4/51.20'].map(k=>'kin:'+({'.':'nightWait','/':'nightRecord'}[k]||'step'+k)),'kin:wake0',returnRow,Array.from({length:9},(_,i)=>cstep('square then'+i+' withn remember0'))],check:c=>c.f.redone.length===9&&c.has('cradleButton')&&c.f.n===8})
tests.push({name:'Six at the fair',steps:[tests.find(t=>t.name==='Everyone gets a bath').steps,cstep('fair grownn stallgoat stalltail stallharness stalltoss stallcall stallsky stallact stallrain carry fair grownp stallrill stallsweet stallmeet stallladder stallfly stallletter dusk walk fair grownn stallact stallrain stalltoss stallcoin stallstorm dusk carry')],check:c=>c.has('cradleGold')&&c.f.badges.length===4})
const jobs=[
  ['000000000','n','@orchard @vine @green @woods','whistle0 whistle1 whistle3 whistle5','rv'],
  ['000000000','p','@orchard @vine @green @market @pass','carry01 carry0 carry23 carry1 carry01','hr'],
  ['111111111','n','@orchard @vine','play2 play1 play1','vh'],
  ['111111111','p','@orchard @vine @free','glaze0 glaze1 glaze1 glaze3','hv'],
  ['100021122','n','@orchard @vine @free @court','ask2 ask3 swear0 correct swear1 swear2 swear0','vr'],
  ['211200202','p','@orchard @vine @free @quay','valve01 valve12 valve20 valve12 valve01 valve12 valve20','rh']
]
for(const [years,k,road,job,key] of jobs)tests.push({name:'Work with the children · '+key,steps:[door,childhood(years),cstep('letters appoint'+k+' '+road+' door'+k+' '+job+' outcome1 help row letters key'+k+' street')],check:c=>c.done('cradle:trade'+key)})
tests.push({name:'The little country',steps:[door,cstep('say0 promise pledge b say0 quilt sew0 say0 promise pledge quilt sew0'),childhood('0000000'),'cradle:country',...[...'47458963258741'].map(i=>'cradle:visit'+i),'cradle:banquet'],check:c=>c.f.words[0]===2&&c.f.words[1]===0&&c.has('cradleSpoon')})
tests.push({name:'Nel holds the school bell and the screen gives a free bath',steps:[door,childhood('111111111'),cstep('@orchard @kinPost'),'kin:bag','go:kinNight','kin:dream0','kin:step3','kin:nightPin','kin:step4','kin:step1','kin:step4','kin:step0','kin:wake0',returnRow,cstep('start @orchard @vine @free @quay cart open giftn00 wash11 close meal1')],check:c=>c.done('kin:dream0')&&c.f.lists[0].length===2})

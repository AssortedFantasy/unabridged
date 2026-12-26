const path=s=>s.split(' ').map(i=>i.startsWith('@')?'go:'+i.slice(1):'seaside:'+i)
const steps=s=>[...s].map(i=>'seaside:step'+i)
const moves=s=>[...s].map(i=>'seaside:swim'+i)
const start=path('@green @market @quay @coast @rim @seasideSand withc')
const intro=[start,path('history ride0'),steps('DLL'),path('coast lobby room0'),moves('UUR')]
const fight=(n,s)=>['seaside:ride'+n,steps(s)]
const dive=(n,s,k)=>[path('ribbons ride0'),steps(s.padEnd(6,'H')),path('finish room'+n),moves(k)]
const cake=dive(1,'LLUUU','UUDUU')
const masks=dive(2,'LUUUR','RUUUL')
const wedding=dive(3,'UULURR','UURULL')
const guests=[intro,cake,masks,wedding]
const cook=(n,s)=>['seaside:order'+n,s.match(/../g).map(k=>'seaside:pan'+k)]
const seat=(n,s)=>['seaside:commission'+n,[...s].map(k=>'seaside:sit'+k),'seaside:pose']
const holiday=[guests,path('bottle surface @rim turn1 @jade turn3 @rim @coast turn3 @rim @seasideSand lobby')]
const post=s=>s.split(' ').map(i=>'letter:'+i)
const inland=path('@rim @coast @quay @free @spire @ink')
const home=path('@spire @free @quay @coast @rim @seasideSand')
const pictureRide=[post('lease sunday coach toSun1 toSun2 sunskiff toSun1 sunWait sunWait sunlaunch1 sunEnd'),
  post('coach toSun9 sunred toSun10 toSun11 sunWait sunrace toSun12 sunsnail0 sunEnd'),
  post('coach toSun5 toSun6 toSun7 toSun8 sunbuns toSun7 toSun6 sunshare0 sunEnd pictures mailSun0 mailSun3 mailSun5 sort sail wait out')]
export const replays=[
  {name:'splice a fresh end onto a ribbon',steps:[intro,path('room1 retie ride0 trace unpick unpick stepU splice retry')],
    check:c=>c.f.dive.n===1&&c.f.dive.s==='DLLUHH'&&c.f.book[0]==='DLLHHH'},
  {name:'a different ending to the letter',steps:[start,fight(1,'RLHUDU'),path('dunes saya kiss winter choosehome'),
    {id:'seaside:farewell',answer:'See you at closing.'},path('backSand @rim @jade @rim @coast @rim @seasideSand dunes discuss part reread'),
    {id:'seaside:returning',answer:'The last order'}],check:c=>!c.f.love&&c.f.letters.c.dear&&c.done('seaside:homec')},
  {name:'two pictures at the same stop',steps:[guests,path('bottle surface @rim turn1 @jade turn1 @rim @coast turn1 @rim @seasideSand lobby spare surface @rim turn3 @seasideSand lobby partypool bottle surface @rim @jade turn3 @rim @coast turn3')],
    check:c=>c.f.album.length===6&&c.f.festival==='pool'&&!c.has('seasideAlbum')},
  {name:'three postmarks in a cake',steps:[start,fight(1,'RLHUDU'),path('dunes saya kiss winter choosehome'),
    {id:'seaside:farewell',answer:'Come see the boats.'},path('backSand @rim @jade @rim @coast @rim @seasideSand dunes reread'),
    {id:'seaside:returning',answer:'Blue Orr cake'}],check:c=>c.f.souvenir.c==='Blue Orr cake'&&c.f.letters.c.text.includes('Come see the boats.')&&c.done('seaside:homec')},
  {name:'ask for a different ribbon',steps:[intro,path('room1 concierge retie ride0'),steps('LLUUU'),path('coast retry concierge'),moves('UUDUU')],
    check:c=>c.has('seasideSponge')&&c.at==='seasideKiss'},
  {name:'Gaby calls the first beat',steps:[start,path('ride1 coach'),steps('RLHUDU')],check:c=>c.done('seaside:cup1')},
  {name:'the oysters saw the catch',steps:[start,fight(1,'RLHUDU'),fight(2,'LRLDUD'),fight(3,'UDHRLR'),path('ride4 brace coach bail')],
    check:c=>c.f.ribbon==='UDHRLR'&&c.state.log.some(l=>l.text.includes('The oysters saw it'))},
  {name:'Sal and Mere travel by poster',steps:[intro,path('surface'),inland,pictureRide,
    post('enter sunday coach toSun1 toSun2 guestpick sunSalt toSun7 toSun8 guestpick guesthop toSun0 guestreturn sunEnd desk out'),
    home,path('bill show0'),steps('RLHUDU'),path('pier'),post('enter beach')],
    check:c=>c.at==='seasideSand'&&c.done('seaside:poster')&&c.done('letter:guests')},
  {name:'edit the first ribbon into an empty slot',steps:[intro,path('ribbons editopposite write1 read0 finish')],
    check:c=>c.f.book.length===2&&c.f.ribbon==='DLLHHH'&&c.f.book[1]==='URRHHH'},
  {name:'a Sunday ticket underwater',steps:[intro,path('surface'),inland,pictureRide,home,path('lobby room1 swimU ticket desk')],
    check:c=>c.has('letterSun')&&c.at==='seasideKiss'&&c.done('letter:sundayAlbum')},
  {name:'carry Nip and Lolo across the page',steps:[guests,path('bottle surface ride0 stepD stepD coast'),inland,
    post('lease sunday coach toSun1 sunSalt sunSalt sunEnd out'),home,path('ride1 standIn bail')],
    check:c=>c.done('letter:sundayTrip')&&c.at==='seasideSand'},
  {name:'trip in a bottle',steps:[holiday,path('partyboat surface'),'wear:seasideStove',path('@rim @coast @quay @market @green @inn')],check:c=>c.has('seasideSlice')},
  {name:'Clary in winter',steps:[intro,cake,path('surface dunes sayb kiss private'),
    cook(0,'021103132123'),cook(1,'01222330120313'),cook(2,'02302103122313'),path('winter chooseroad picnic')],
    check:c=>c.has('seasideApron')&&c.done('seaside:oven')&&c.f.love==='c'},
  {name:'Tonio in winter',steps:[intro,masks,path('surface witht ride0 coast dunes saya friend'),
    seat(0,'12034'),seat(1,'031452'),seat(2,'321045'),path('winter choosehome kiss private discuss part')],
    check:c=>c.has('seasideSun')&&c.done('seaside:studio')&&!c.f.love},
  {name:'seventh step',steps:guests,check:c=>c.has('seasideBell')&&c.f.rooms.length===4},
  {name:'three titles',steps:[start,fight(1,'RLHUDU'),fight(2,'LRLDUD'),fight(3,'UDHRLR'),'wear:seasideSash'],check:c=>c.trait('sail')>=2&&c.f.cups.length===3},
  {name:'hotel extras',steps:[intro,dive(4,'LDR','RUL'),dive(5,'LUURLL','DDUURD'),dive(6,'LLUU','UUUR')],check:c=>c.f.bath&&c.has('seasideSnow')&&c.has('seasideParasol')}
]




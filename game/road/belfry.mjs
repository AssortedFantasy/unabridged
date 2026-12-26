import {home,lead,edgeName,roadKeys,tab,reset,edgeKey} from './signals.mjs'
import {desk,watch,watchText} from './watch.mjs'
import {postText,live} from './post.mjs'
import {watches} from './watches.mjs'

export const prizes={
  roadBlueComb:{name:'Clinic comb',desc:'Blue glass teeth, cool as running water. Fitted with a little thermometer.',slot:'tool',traits:{focus:2,heart:1},tags:'glass tool'},
  roadSash:{name:'Finish sash',desc:'A length of black silk too short for a bow. Take it to Zet at the Blue Pans.',slot:'body',traits:{speed:2,guile:1},tags:'cloth silk'},
  roadComb:{name:'Long comb',desc:'The teeth spread almost the width of your hand. Use the far tooth as a horn on the Salt Sound.',slot:'tool',traits:{sight:1,wild:2},tags:'tool bone'},
  roadHalter:{name:'Island halter',desc:'A loop big enough to lead a mountain. Fix a sixth station on the Salt Sound.',slot:'mount',traits:{speed:2,haul:3},tags:'rope leather'},
  roadPlait:{name:'Six-strand plait',desc:'Knotted by the five passengers. Make a ferry stop on the Salt Sound.',slot:'charm',traits:{heart:2,focus:1},tags:'textile'}
}
export function protectedBy(f,a,b){
  if(!f.belfry?.length)return false
  const key=edgeKey(a,b)
  return !!(f.pickets?.includes(key)||f.belfry?.includes('queen')&&key.includes('4')||f.belfry?.includes('canal')&&key.includes('2'))
}
const stations=f=>Number(f.belfry.includes('lesson'))+Number(f.belfry.includes('census'))+Number(f.belfry.includes('islands'))
const book=f=>f.belfry.includes('lesson')
const oversight=f=>f.pickets.map(edgeName).join(', ')||'none'

function assign(c,add){
  const f=c.f
  for(const key of roadKeys){
    const used=f.pickets.includes(key)
    add('guard'+key,(used?'Withdraw from ':'Post on ')+edgeName(key),{group:'Mounted patrols',hours:1,
      disabled:!used&&f.pickets.length>=stations(f)?'Withdraw a patrol first':'',
      hint:'Both directions. Prevent a roadside delay and save one hour. Does not stack with the spring guards.'},()=>{
      if(used)f.pickets.splice(f.pickets.indexOf(key),1)
      else f.pickets.push(key)
      c.log((used?'The road falls silent. ':'A saw-toothed line of hats moves off against the sky. ')+'Patrols · '+oversight(f)+'.')
    })
  }
  tab(c,add,'loftHome','Return to the belfry','home','The corporal salutes with one neat forefoot.')
}
function equip(c,add){
  const f=c.f
  for(const k of home)if(k!==f.windKit)
    add('saddle'+k,'Fit the pad to '+lead[k],{group:'Tack',hours:1,hint:'One extra wind. Move the pad freely between watches.'},()=>{
      if(f.windKit!==-1)f.pace[f.windKit]=Math.max(0,f.pace[f.windKit]-1)
      f.windKit=k;f.pace[k]++
      f.loft='home';c.log(lead[k]+' gives an experimental roll in the mud. It stays on.')
    })
  tab(c,add,'loftHome','Leave the saddles','home','The tack goes back in the locker.')
}
function base(c,add){
  const f=c.f
  if(f.patrol)tab(c,add,'resumeWire','Resume '+watches[f.patrol.id].name,'watch','Take the sand board back out of the cupboard.')
  else tab(c,add,'watchbook','Take a watch','watches','Use the five teeth on the board to rehearse the night patrol. Successful calls go out across the plain.')
  if(book(f)){
    tab(c,add,'post','Work the common post','post','Operate the real saddles. Buy and sell at a distance or send a passenger across the plain.')
    tab(c,add,'pickets','Place mounted patrols','guards','Prevent delays on '+stations(f)+' wagon roads and take an hour off each crossing.')
    const saddle=c.state.bag.caravanseraiSaddle
    if(!f.patrol&&(f.pad||saddle))tab(c,add,'pad','Fit a wind pad','pad','Move the spare pad to any one of the five horses.')
    if(!saddle&&!f.pad)add('makePad','Weave a wind pad',{group:'Belfry',cost:{cloth:1,rope:1},hours:2,hint:'Give one horse an extra wind. Pepper’s pack saddle also fits.'},()=>{
      f.pad=true;c.log('A strand from each of the girls and a pound of old hemp. The little pad is much lighter than a saddle.')
    })
  }
}
export function belfry(c,add,quote){
  const f=c.f
  if(!f.loft){
    if(c.at==='roadHair'||c.at==='roadFold'||f.callers)
      add('loft',f.callers?'Climb to the mane telegraph':'Take the reins of the backward patrol',{hours:0,group:'Travelling company',
        hint:'Direct five horses from the belfry. Earn escorts and open a post service.'},()=>{
        f.loft='home'
        if(!f.callers)c.log('The corporal takes off her human and sends him away for coffee. “I’m Nan. This is my little line.” She stamps. From a hole in the roof of the stable emerges one long braided strand of hair. A moment later someone a hundred miles away tugs it twice.\n\n“Every road has a plait. When you pull, the horse at each end runs to take the other’s place. The girls will teach you the rest.”')
        else c.log('The girl on duty dusts a place for you on the bench.')
        f.callers=true
      })
    if(c.at==='roadPool'){
      if((c.done('caravanserai:home3')||c.done('caravanserai:guestmare'))&&c.state.flags.caravanserai)add('longDrop','Ride the animal road to Tin Beach',{group:'Horse roads',hours:c.done('caravanserai:guestmare')?2:4,hint:'Travel to the lower inn. The wagon waits here.'},()=>{
        c.move('caravanserai10');c.log('You follow the hoofprints until they give way to larger prints, and larger ones still. A roof made of stone slides over the sun.')
      })
      if(f.belfry.includes('lake')&&!f.veil){
        add('secondLap','Ask Zet who held the sash',{group:'Travelling company',disabled:f.hand==='zet'?'':'Hire Zet at Longhair',hours:1},()=>{
          f.veil=true
          c.log(f.lover?'“Me,” says Zet. “The trick was to braid the hair back to the canopy before the start. Then I could watch her win every year.” She cuts a last loop off her comb. “You stopped the race.” She has the expression of someone hearing birds at the end of a very long night.':
            '“I did,” says Zet. “I do. The wet half of me, I suppose. I ought to cut her loose. There’s a helmet in the royal box. Will you take me down?”')
          c.mark('wet','Met the second Zet in the grandstand');c.give('gem')
        })
      }
    }
    return false
  }
  switch(f.loft){
    case 'home':base(c,add);break
    case 'watches':desk(c,add);break
    case 'watch':watch(c,add);break
    case 'guards':assign(c,add);break
    case 'pad':equip(c,add);break
    default:live(c,add,quote)
  }
  add('stairs','Back to the wagon yard',{hours:0,group:'Belfry',hint:'Keep the board and all live saddles. Timed work continues.'},()=>{
    f.loft='';f.dispatching=-1;reset(c);c.log('Nan bends a knee to let you down.')
  })
  return true
}
export function loftScene(c,quote){
  const f=c.f
  if(f.loft==='watch')return watchText(c)
  if(['books','trunk','commands','post'].includes(f.loft))return postText(c,quote)
  if(f.loft==='guards')return 'Mounted patrols · '+f.pickets.length+'/'+stations(f)+' · '+oversight(f)+'.'+(f.belfry.includes('queen')?' The veterans already guard every road into the Cup.':f.belfry.includes('canal')?' The keepers already guard all roads to the Pans.':'')
  if(f.loft==='pad')return 'Pad · '+(f.windKit===-1?'in the locker':lead[f.windKit])+'. Moving it takes one wind off the previous wearer.'
  return (book(f)?'Watches complete · '+f.belfry.map(id=>watches[id].name).join(', ')+'.\nPatrols · '+oversight(f)+'. Live post takings '+f.remit+' coins.'+
    (!f.rule?'\nThe succession changes the duties of the patrol.':'')+(!f.bit&&!f.ring?' Dive for the bit or the judge’s seal to hear about a missing rider.':'')+
    (f.belfry.includes('moulting')&&!c.state.bag.caravanseraiBell?' Senna at the Long Drop is listening for a walking bell.':''):
    'Five stations, one horse at each. The table shows remaining wind. Pull a plait to exchange the two horses at its ends. An exchange costs each one wind. Everyone else recovers one, up to three for most horses and four for Nan and Soap.\n\nFirst take a watch. You can undo a step on the sand board. The live post opens after the first watch.')+
    (f.windKit===-1?'':'\nWind pad · '+lead[f.windKit]+'.')
}

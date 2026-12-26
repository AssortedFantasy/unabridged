// A receipt is a permanent invitation for mirrorland to copy the sending
// house. Other adventures can use mirror:stampPike/Fig/Veil/Reed or :route.
import {atHouse,houses,keys,gain,actor} from './shared.mjs'

const letters={
  Pike:{
    to:'Reed',parcel:'an envelope full of teeth',title:'The bit',
    offer:'Linn’s handwriting gets smaller towards the bottom. She has gone into considerable detail about the horses. The young men who rode them get a single line. They have been missing for some time.',
    sealed:'Mother Otter opens the letter in front of a row of women on the wharf. The teeth turn out to be horses’ teeth, for identifying the bodies below. There is a little appalled silence. Then the women collect their coats.',
    act:'Write the names of the riders',cost:{ink:1},reward:'rope',send:'Linn will never know you added them. The first boat comes back with a youngster in the bows and a small wet dog hanging off his collar. “When a body hears its name in the water,” says Otter, “it wants to come up.”',
    small:'Every available boat in the little country comes out. By dawn there’s a net under the river fine enough to hold a single hair. A few of the soldiers turn out to have grown gills. They help with the search.'
  },
  Fig:{
    to:'Veil',parcel:'a long felt sausage',title:'The price of the orchard',
    offer:'Lady Lace is proposing a marriage between two very old people. They have done everything together except own the land they live on. A little more and the tax man will get both halves of it.',
    sealed:'Viol shakes two carved rings out onto the desk. He fits them neatly over the ends of his thumbs. “There we are. I am now married to myself. Tell the old folks their land is in trust.”',
    act:'Stand surety for the wedding',cost:{coin:3},reward:'ink',send:'The old folks come in by different doors, catch sight of one another in their best clothes and fall about laughing. Viol has to stop the service twice.',
    small:'The land fits neatly between two fields of the little country. Most of their mornings now are spent sitting on the stile, deciding which jurisdiction to have lunch in.'
  },
  Reed:{
    to:'Pike',parcel:'a cold, dripping glove',title:'Guns in the water',
    offer:'Mother Otter pins a thumb to the outside of the glove. It keeps trying to crawl back into the river. “Tell her to stop scaring the fish. Some of them still owe me.”',
    sealed:'Linn reads the glove like a newspaper. She has three of the men out digging for the cannon before you can get your breath back.',
    act:'Put a weight in the thumb',cost:{ore:1},reward:'iron',send:'The thumb swings round and points to a gap in the armoury wall. Behind it a soldier is holding a little boy up to look through the sights. Linn sends them both out for cakes and takes the gun to bits herself.',
    small:'An admiral the size of a split pea steps into the barrel of the gun. When the next shot goes off there are forty little sails behind it. Downriver, the post comes early.'
  },
  Veil:{
    to:'Fig',parcel:'a deed to a piece of sky',title:'The lower branches',
    offer:'Viol signs with a blue quill. “You know, there used to be a whole village above the orchard. You could see the wash hanging out. Then the bank bought the view.”',
    sealed:'Lace folds the deed into a little white bird. All day it flutters over the gap in the trees where the village used to be, calling and calling.',
    act:'Make a landing sheet',cost:{cloth:1},reward:'herb',send:'The first stile hits the sheet at about noon. Then a run of cabbages. Then a very startled man on a bicycle. Lady Lace stands all afternoon calling out names and ticking them off on the deed.',
    small:'A little girl on the other side of the glass takes hold of the blue quill. One stroke, with a bit of a wobble in it, and the sky has a door. The village comes down by the stairs.'
  }
}
export const dispatchInit=()=>({mail:'',stamps:{},postDay:0})
const active=c=>c.wears('mirrorGown')||c.wears('mirrorNight')
const station=at=>at==='miStair'||!!atHouse(at)
export function postScene(c){
  const f=c.f
  if(!f.sentence||!station(c.at)||f.ball)return
  if(f.mail)return letters[f.mail].title+' · Carry '+letters[f.mail].parcel+' to '+c.place(houses[letters[f.mail].to].seat).name+'.'
  if(active(c)&&Object.keys(f.stamps).length<4)return 'Gown’s post · Letters waiting at '+keys.filter(k=>!f.stamps[k]).join(', ')+'.'
}
function deliver(c,k,how){
  const f=c.f,d=letters[k]
  f.mail=''
  f.stamps[k]=how
  c.mark('stamp'+k,'Carried the post for '+k)
  gain(c,d.to,1)
  if(how!=='sealed'){
    gain(c,k,1)
    c.give(d.reward,2)
  }else c.give('coin',4)
  c.log(d[how]+'\n\nOn the envelope, a fine ink drawing of '+c.place(houses[k].seat).name+'. Keep the stamp. The handglass can now take an impression there.')
  if(Object.keys(f.stamps).length===4){
    c.mark('route','Opened the first post in the wood')
    c.log('Once round the wood. The post has a proper name now and a stamp at each end of every road. Collect the day’s freight from any house, once a day.')
  }
}
export function postal(c,add){
  const f=c.f
  if(!f.sentence||!station(c.at)||f.ball)return
  const group='Gown’s post',k=atHouse(c.at)
  if(active(c)){
    for(const id of keys){
      const at=houses[id].seat
      if(c.at===at)continue
      add('express'+id,'Ride to '+c.place(at).name,{hours:0,group,hint:'Take the post road through the glass.'},()=>{
        c.move(at)
        c.log(c.wears('mirrorGown')?'The mare knows every shortcut in the wood. At the far end she waits for you to get your hat on straight.':'The shadow goes in under a gate. You come out through a puddle at the other end of the forest.')
      })
    }
    if(k&&f.postDay!==c.day&&c.done('mirror:route')){
      const reward=letters[k].reward
      add('freight','Unload today’s '+c.item(reward).name,{group,hint:'Two for your own use. One freight payment each day across all four houses.'},()=>{
        c.give(reward,2)
        f.postDay=c.day
        c.log('Out come the parcels and the visiting cards and the occasional live duck. Your share of the freight is tied up very nicely in a little brown bow.')
      })
    }
  }
  if(!k)return
  if(!f.mail&&!f.stamps[k]){
    const d=letters[k]
    add('collectPost','Carry '+d.parcel,{group,hours:0,hint:'Take it to '+c.place(houses[d.to].seat).name+'. You can change riders.'},()=>{
      f.mail=k
      c.log(d.offer+(actor(f)==='tue'?' I tuck it into my coat. Feels odd to be entrusted with something.':''))
    })
  }
  if(f.mail===k)add('leavePost','Leave the letter here',{hours:0,group,hint:'Pick it up again later.'},()=>{
    f.mail=''
    c.log('The letter goes back in the rack.')
  })
  const origin=f.mail,d=letters[origin]
  if(d?.to!==k)return
  add('deliver','Hand over the envelope untouched',{group,hours:0,hint:'4 coin, 1 standing with '+k+' and a landscape stamp.'},()=>deliver(c,origin,'sealed'))
  const hint='Both houses gain 1 standing. Receive 2 '+c.item(d.reward).name+' and a landscape stamp.'
  add('amend',d.act,{group,cost:d.cost,hint},()=>deliver(c,origin,'send'))
  const land=c.state.flags.mirrorland
  if(land?.council?.length&&c.state.bag.mirrorlandLens)add('sendGlass','Ask '+land.country+' to intervene',
    {group,hint:'Send the letter through a town in the handglass. '+hint},()=>deliver(c,origin,'small'))
}

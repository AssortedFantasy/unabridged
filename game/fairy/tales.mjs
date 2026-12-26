import {chases} from './chases.mjs'
import {beasts,signs} from './ring.mjs'
import {colours,mastered} from './bridle.mjs'

export const aid=[
  {name:'Alone',hint:'Keep just your pins and any familiar.'},
  {name:'River rope',hint:'Swap two riders’ badges and mounts together.',
    line:'“The deep end?” Wat ruminates. “He does. Same as always. The rope goes round your middle. If he slips I get the deep end too.” He gives you a length to practise with. Behind him Tam is taking the weight of the river on his back.'},
  {name:'Page’s wax',hint:'Free one rider outright and shield them from Briar for the stroke.',
    line:'Knit comes back from the Keep, hair cropped very close, with a hole through one ear. “The song lasted all night. They’ve asked for pencils. There’s an awful lot of letters home to write.” She shows you how to seal an order of release.'},
  {name:'Looking pip',hint:'Reflect one position through zero before moving, e.g. 1 becomes 6.',
    line:'Ash sits all day in the exact centre of his orchard, cutting apples through the waist. He keeps one half to plant. The other he gives away to people like you who know what it is to stand staring into the mirror some mornings.'},
  {name:'Small tide',hint:'Shift all riders +1, then take the normal stroke.',
    line:'The third woman shows you her wash book. On every page, in her own neat hand, the date and the name she went by. “You can remember the linen without remembering the maid,” she says. You turn back to the beginning. “Good morning, Ede.”'},
  {name:'Stable door',hint:'Replace one mount with the one you chose at the bridle before riding.',
    line:'Bay is trying to put a pair of boots on. “You know the thing I miss? On the moon, if you want a pair of boots you whistle.” He whistles. Out of the sky, docile and absurd, comes a small brown pony.'}
]
export const laws=[
  {name:'Milk law',hint:'The bridle holds 10 dew.',
    text:'The first seven years of any promise belong to the children of the house. The Queen is beset at once by little creditors, pressing tight handfuls of biscuit crumbs and bits of coloured string in settlement of the debts of their parents.'},
  {name:'Key law',hint:'Call Stag even uncaught. Leap between all six crossings you have visited, even before a rescue.',
    text:'Whoever promises to come back must be given the means. Before the Queen can get her breath a dozen green doors burst open along the wall. The last to emerge is a dog, its muzzle coarse and white with age.'},
  {name:'Briar law',hint:'Call Hound even uncaught. A save from death costs just 2 dew.',
    text:'The person who asks for a life owes that life their protection. The Queen puts her ear to the ground and listens to several hundred frail hearts. Then she rolls up her sleeves.'},
  {name:'Veil law',hint:'Call Cat even uncaught. While its spell lasts, all learned skills count as at least 4 before other bonuses.',
    text:'No one shall know in advance the day appointed for them. Every little black line on the face of every bride runs down her dress like ink in the rain. Alis looks for a long time at her hands.'},
  {name:'Spur law',hint:'Armed Hare takes ordinary roads in no time for free.',
    text:'No guest shall lose a day to the Hunt without their leave. The Queen turns out her pockets. Thursday comes first, running on its hind legs. Then the rest of a long, wet week in March.'},
  {name:'Bell law',hint:'Call Seal even uncaught. Sleep in a bubble costs just 1 dew.',
    text:'A sleeper cannot promise anything. The sound of a thousand undertakings coming apart at once is a high, pure note, like the lip of a bowl under a wet thumb. For the first time in her life the Queen yawns.'}
]
export const count=f=>f.won.slice(1,6).filter(Boolean).length
export const due=f=>f.won[0]&&f.writ&&count(f)>=3
export function docket(c){
  const f=c.f
  if(!f.begun)return 'An old woman called Jude stands waist deep in the water, holding a paper high above her head. “That’s her on the white hare. Could you catch her for me? I’ll need three witnesses. Will you put your mark here?”'
  if(!f.won[0])return 'The white hare comes round again every time Jude says the bride’s name.'
  if(!f.writ)return 'Alis sits with her feet in a tub. Jude has caught hold of her sleeve. Before anyone signs, read what the pair promised.'
  if(f.book==='silk')return f.pairs.length+'/36 pairs · '+(f.lining>=0?signs[f.lining]+' lining':'No lining')+'. Catch one badge on all six mounts and Jude can sew it into your bridle to earn a second way.\n\n'+signs.map((name,i)=>{
    const need=beasts.filter((_,k)=>!f.pairs.includes(k*6+i))
    return name+' · '+(need.length?'missing '+need.join(', '):'complete')
  }).join('\n')+'\n\nAny FREE rider at landing counts. All six mounts and badges ride together with the Queen at the signing.'
  if(f.book==='laws')return 'The law can change with the next ride. You may also restore any law the Queen has already carried over the ford.'
  if(f.book==='aid')return 'Choose one friend per ride. At their own crossing, talk to the people you have brought home to learn their trick. It works once each ride, and undo gives it back.'
  if(f.book==='map')return chases.slice(1,6).map((d,i)=>c.place(d.at).name+' · '+(f.won[i+1]?'Landed. ':'')+d.hook+' '+aid[i+1].hint).join('\n')
  if(f.won[6])return laws[f.law].name+' · '+laws[f.law].hint+' '+(f.vow?terms[f.vow-1].then:'The witnesses are ready. Decide the fate of the marriage in private with the two women.')
  return count(f)+'/3 witnesses · '+(due(f)?'The Queen has come to drink. Catch her at the ford.':'Free any three other companies to make the Queen attend the signing. See the crossings in Jude’s writ.')
}
const terms=[
  {name:'Seal the separation',hint:'One permanent extra pin on every ride.',
    then:'Jude runs a little school for prospective brides. Half an hour on names, half an hour on sums and the whole afternoon on what exactly you are prepared to do for love.',
    text:'“I was dying, Alis. I wanted to sleep. You told me to hold on. And I did.”\n\nAlis goes very quiet, then signs her whole name, including the middle part that she hates. Jude kisses her once on each cheek. They take separate roads up out of the water. In the gravel you find a long white pin, the last thing keeping them together.'},
  {name:'Give them the year they missed',hint:'Each landing pays a permanent household wage of 4 coin.',
    then:'There is a half-built house up on the moor, scaffolding to the chin and two beds in the one finished room. Every night Jude and Alis go out and turn one more stone.',
    text:'The order asks for twelve mortal months, with no promise at the end of them. Alis puts down a little heap of dowry money. “You ought to get paid too.”\n\nThe women walk off together, arguing about the most convenient place to put a kitchen. Jude will die in her own time.'},
  {name:'Make them the next two Queens',hint:'Requires all five witnesses. Keep two extra dew on each badge trigger.',
    then:'On either side of the ford, two women in their good coats sit very comfortably with their knitting. When a petitioner comes, one hears the wish and the other asks what will happen after.',
    text:'“Ask me again,” says Jude. This time Alis asks in full, right down to the beaks of the baby birds, the old scars opening in winter, the names of all the horses and when the powers can be laid down.\n\n“Yes,” says Jude. “While the pair of us still want to.” The crown breaks cleanly across the middle.'}
]
export function visit(c,add,id){
  const f=c.f
  if(id>0&&id<6){
    const a=aid[id]
    if(f.won[id]&&!f.learned[id])add('lesson'+id,'Visit '+chases[id].riders[0][0]+' after the ride',{hours:0,hint:'Learn and select '+a.name+'. '+a.hint},()=>{
      f.learned[id]=true;f.aid=id;c.log(a.line+'\n\n'+a.name+' · '+a.hint+' It will be ready on the next ride.')
    })
    return
  }
  if(id!==0)return
  const btn=(k,label,fn,hint='',group='Jude’s writ',disabled='')=>add(k,label,{group,hours:0,hint,disabled},fn)
  if(!f.begun){
    btn('ask','Ask Jude what the paper says',()=>{
      f.begun=true;c.log('“Petition for the dissolution of marriage. I’m the surviving widow, except as you can see she isn’t dead.” Jude points. Seven stones make a ring in the river. “You can change what they’re riding. You can change what they’re carrying. They can’t see your hand.”')
    },'Learn to break into a fairy procession.')
    return
  }
  if(!f.won[0])return
  if(!f.writ){
    btn('writ','Read the marriage lines',()=>{
      f.writ=true
      c.log('AS LONG AS WE BOTH SHALL LIVE. It is written in a neat commercial hand. Underneath, in different ink, the Queen has added AND YE BOTH SHALL LIVE.\n\n“I was seventeen,” Alis says. “You were down with the fever. I took her saddle and she gave me this.”\n\nJude dips her hand in the water to cool the nest. “I’ve seen six generations of wrens through a hard winter. I’m ready now. Fetch me three witnesses who’ve had dealings with her majesty.”')
    },'Open five other crossings. No deadline.')
    return
  }
  if(f.book){
    if(f.book==='silk'){
      signs.forEach((name,i)=>{
        if(mastered(f,i)&&f.lining!==i)btn('line'+i,'Line the bridle with '+name,()=>{
          f.lining=i;f.book=''
          c.log('Jude bites through the silk and tugs each little knot tight with her teeth. “You used to do your own clothes,” she says to Alis. “Yes,” says Alis, “I used to do my own everything.”')
        },'Earn one extra dew, even on the same badge. '+colours[i])
      })
      if(f.lining>=0)btn('unline','Unpick the lining',()=>{f.lining=-1;c.log('The thread comes out in one long, skittish run.')})
    }
    if(f.book==='aid')aid.forEach((a,i)=>{
      if(!i||f.learned[i])btn('aid'+i,a.name,()=>{f.aid=i;f.book='';c.log(a.name+' · '+a.hint)},a.hint)
    })
    if(f.book==='laws')laws.forEach((law,i)=>{
      if(f.laws[i])btn('law'+i,law.name,()=>{
        f.law=i;f.dew=Math.min(i?7:10,f.dew);f.book='';c.log(law.text+'\n\n'+law.hint)
      },law.hint)
    })
    if(f.book==='terms')terms.forEach((t,i)=>btn('term'+i,t.name,()=>{
      f.vow=i+1;f.book='';c.log(t.text);c.mark('term'+i,t.name)
    },'Permanent. '+t.hint,'The signing',i===2&&count(f)<5?'All five witnesses needed':''))
    btn('close','Fold the writ',()=>{f.book='';c.log('Jude dries the corners on her sleeve.')})
    return
  }
  const show=(id,label,line)=>btn(id,label,()=>{f.book=id;c.log(line)})
  show('map','Read the list of crossings','Each company can be found on the ordinary roads. Three bring out the Queen. All five earn a further say in the signing.')
  show('silk','Inspect captured pairs · '+f.pairs.length+'/36','Jude unfolds the lining of the bridle. A tiny hunting scene has been worked around every eyelet.')
  if(f.learned.some(Boolean))show('aid','Choose help · '+aid[f.aid].name,'Jude reads out the names of the people who owe you a favour.')
  if(f.won[6]){
    show('laws','Recall a law of the Hunt','The Queen produces a bound volume of precedents.')
    if(!f.vow)show('terms','Discuss the marriage in private','The women have settled on a few things they could both live with. You have been asked to draw up an instrument that will hold even after a change of law.')
  }
  btn('hide',f.hidden?'Show crossings on the roads':'Hide crossings on the roads',()=>{
    f.hidden=!f.hidden;c.log(f.hidden?'You put a drop of river water on each name. The Ford stays visible.':'The salt washes out. Names spring up at the crossings.')
  },'Toggle the five distant rides. Does not affect the bridle.')
}

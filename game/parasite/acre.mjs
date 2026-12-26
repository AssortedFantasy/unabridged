// Opened in any order after Doss. All seven teeth belong to the escapement
// of the clock. No other adventure advances a run, even while resting.
import {rescues} from './rescues.mjs'
import {begin} from './play.mjs'
import {word,score} from './motion.mjs'
export const stock={
  parasiteOx:{name:'Ox the lapdog',desc:'A dog with white wedding gloves on his feet. Never forgets a scent.',slot:'mount',traits:{sight:2,luck:1},tags:'dog animal companion'},
  parasiteSail:{name:'River sheet',desc:'Fasten the corners to your shoulders. Careful turning into the wind.',slot:'back',traits:{sail:2,rain:2},tags:'cloth canvas waterproof'},
  parasiteClock:{name:'Little wind-up father',desc:'A man with a key in his back. Counts pauses with his hand.',slot:'charm',traits:{focus:2},tags:'metal tool brass'},
  parasiteLace:{name:'Sunday lace',desc:'The spaces between the stitches contain whole afternoons.',value:9,tags:'cloth silk textile thread luxury'},
  parasiteFlake:{name:'Tooth of the old clock',desc:'One side shines with use. The other has never been touched.',value:9,tags:'metal brass tool'},
}
export const starting=()=>({run:null,kept:{},songs:{},donor:'lawn',panel:'',boat:'',picnic:'',named:false,shift:0,needle:false})
export const awake=f=>Object.keys(f.kept).filter(k=>rescues[k]).length
export const songText=(f,k)=>rescues[k].name+' · '+word(f.songs[k].jaw)+' · '+score(f.songs[k].tape)
export const newSong=(r,b)=>({jaw:b.jaw,tape:[...r.tape]})
export function crossing(c,add,r,b,s){
  const f=c.f,k=r.key
  if(f.kept[k]){
    add('teach','Teach this version to the daughter',{hours:0,hint:'Replace her starting movement and tune. The real rescue stands.'},()=>{
      f.songs[k]=newSong(r,b);f.donor=k;f.changed=null;f.timbre=''
      c.log('She sings it once, eats the paper and goes to sleep. '+songText(f,k)+'.')
      finish(c)
    })
    return
  }
  const outcome=s.keep(b.p)
  add('save','Wind the clock · make this rescue permanent',{hint:'Keep the results above. You can rehearse another tune but cannot change who came through.'},()=>{
    f.kept[k]=outcome;f.songs[k]=newSong(r,b)
    c.log(s.after(outcome))
    c.mark(k,s.name+' · returned from Sunday')
    if(k==='lawn')c.log('Something wet falls from your ear into the palm of your hand. A little white egg. It is tapping out the order of your bites. “Oh,” says Mardy. “You’re a mother.”')
    if(outcome.dog)c.give('parasiteOx')
    if(outcome.shirt)c.give('parasiteClock')
    if(outcome.shore===3)c.give('parasiteSail')
    if(outcome.cake){c.give('bread',3);c.give('herb')}
    if(k==='wake'){
      const gift=c.items.deepShell?'deepShell':'parasiteFlake'
      c.give(gift)
      c.log('Low fishes a '+c.item(gift).name.toLowerCase()+' from the potatoes. “Here. Best leave your offering on the plate next time.”')
    }
    if(awake(f)===3){
      c.mark('brood','Raised a litter of Sundays')
      c.log('The daughters hatch. All at once you can see the whole device, the size of the sky. It is still collecting every seventh day from a thousand other towns. Follow your daughters into the works.')
    }
    c.xp(k==='wash'?'craft':k==='vows'?'heart':'lore',2)
    finish(c)
  })
}
export function finish(c){
  c.f.panel='';c.f.run=null;c.move('parasiteAcre')
}
export function house(c,add){
  const f=c.f,{lawn,wash,vows,wake,ferry}=f.kept
  const group='Picnic cloth'
  if(f.panel==='residents'){
    const back=()=>{f.panel='';c.log('Mardy puts a stone on each corner of the cloth.') }
    if(!f.picnic){
      for(const [k,label,hint,text] of [
        ['wives','Lay two places together','Ask about the marriage. Earn a length of Sunday lace.',
          '“There was a second wife,” says Mardy. “Do you still have the furniture?” asks Doss. Mardy nods. They walk to the house and look at it together, the bed with its clever boards to keep a person’s feet warm, the cupboards exactly right for a person with a long reach. They go back to the lawn and bring in a chair.'],
        ['strangers','Pass Mardy the address book','Let Doss find a place of her own. She leaves you a tooth of the old clock.',
          'Half the women have crossed out their maiden names. Beside the other half are tiny drawings of gates. Doss draws herself a gate and beside it a path leading to the old terraced street and the room she used to have in her girlhood. “Come on Tuesday,” she says. “I’ll have found the best grocer by then.”']
      ])add(k,label,{group,hint},()=>{
        f.picnic=k;c.give(k==='wives'?'parasiteLace':'parasiteFlake')
        c.log(text);c.xp('heart',2);f.panel=''
      })
    }
    if(ferry?.paint&&!f.boat)add('name','Letter the sick boat',{group,input:{label:'Name on the stern',initial:'Always Like This',limit:32},hint:'Enters permanent service. The boat will carry you from here to the Lantern Sea.'},name=>{
      f.boat=name||'Always Like This';c.log('They pull the cloth away. On the far side of the lake the other boatmen sound their horns one by one for '+f.boat+'.')
    })
    if(wake&&!f.named)add('sexton','Ask after the missing days',{group,hours:0,hint:'Learn to still or redirect a daughter once per scene.'},()=>{
      f.named=true
      c.log({
        man:'Nellum draws a long tunnel on the cloth. “Keep a child from biting for one beat and you can get through the far wall.” He shows you where to pinch. “Or leave a trail.” Once per scene, instead of stilling her, send her to the body you bit on the previous beat.',
        bell:'A low hum. Your teeth vibrate, then the eyes of the knife, then the mouths of your daughters. For an instant they are too startled to bite. A higher note and they rush ahead. Once per scene, instead of stilling her, have her bite her next target early. She’ll bite it again on time.',
        shadow:'The shadow puts a dark finger on the dark side of your daughter’s jaw. The little thing forgets to bite for one instant. Then she turns round and bites her own shadow. Once per scene, instead of stilling her, count her target from the other end of the list.'
      }[wake.sexton])
    })
    if(vows&&!f.needle)add('needle',vows.hot?'Borrow the brides’ voice':'Ask Bay to mark a pause',{group,hint:vows.hot?'Teach a daughter Hiss.':'Teach a daughter Root.'},()=>{
      f.needle=true
      c.log(vows.hot?'They each sing a different half of the sound of a fire dying in water. Your daughter lifts her head.':'Bay opens her mouth and does nothing. “Best word I know,” she says at last.')
    })
    if(wash&&f.shift!==c.day){
      const [job,id,n,line]={
        3:['Stitch with Una','parasiteLace',1,'The work is so fine that you feel like a spider at it. Una tells you her most scandalous secret, that once she was so tired she just signed her initials on the cloth in ink.'],
        4:['Turn the dye wheel','coin',8,'At the end of a shift there is blue across your lips and one glorious blue tear in Una’s left eye.'],
        5:['Crew Una’s flatboat','fish',3,'A pike falls asleep standing up as the boat goes by. The kitchen boys wade out and pick it up very gently.']
      }[wash.shore]
      add('shift',job,{group,hours:3,hint:n+' × '+c.item(id).name+' once each day.'},()=>{
        c.give(id,n);f.shift=c.day;c.log(line)
      })
    }
    add('back','Fold the picnic cloth',{group,hours:0},back)
    return true
  }
  if(f.panel==='rehearse'||f.panel==='donor'){
    const record=f.panel==='rehearse'
    for(const k of Object.keys(f.songs)){
      add((record?'sing':'tune')+k,songText(f,k),{group:record?'Rehearse a rescue':'Choose a daughter',hours:0,
        hint:record?'Change her tune without changing history. Starts a fresh scene.':'Use this tune and first movement in the works.'},()=>{
        f.panel=''
        if(record)begin(c,k,rescues[k])
        else {f.donor=k;f.changed=null;f.timbre='';c.log('This daughter will go ahead of you. '+songText(f,k)+'.')}
      })
    }
    add('back','Leave the eggs alone',{hours:0},()=>{f.panel='';c.log('They settle down with a sound of eggs boiling.')})
    return true
  }
  if(f.run)add('resume','Resume the paused scene',{hours:0,hint:'Starting a different scene instead will discard this attempt.'},()=>{
    c.move('parasiteTeeth');c.log('The swallows stop in the air.')
  })
  for(const [k,s] of Object.entries(rescues)){
    if(f.kept[k]||(!lawn&&k!=='lawn')||f.run?.key===k)continue
    add('enter'+k,k==='lawn'?'Let Mardy put a widow’s louse in your ear':s.name,{group:'Lost Sundays',hours:0,hint:k==='lawn'?'Borrow its jaws to trade movements in a stopped clock. No injury.':'A rescue in '+s.beats+' beats.'},()=>begin(c,k,s))
  }
  if(lawn){
    add('residents','Sit down with the returnees',{group,hours:0,hint:'Doss and Mardy'+[wash&&'Una',wake&&'the sexton',vows&&'the brides',ferry?.paint&&'the boat'].filter(Boolean).map(n=>', '+n).join('')+'.'},()=>{
      f.panel='residents';c.log('It is difficult keeping the ants off the butter.')
    })
    if(f.boat)add('cross','Sail to the Lantern Sea aboard '+f.boat,{hint:'One way. Take the Rib Roads back.'},()=>{
      c.move('under');c.log('Your boat goes down through the black water. On the other side the moon pops up like a cork.')
    })
  }
  return false
}

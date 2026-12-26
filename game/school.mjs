// Access from vine. school:graduate earns scPin. Classmate, club and
// conspiracy milestones are listed in the corresponding school/ files.
import {terms,subjects,staff,home,enrolled,passes,sheet,score,pupils,rankOf} from './school/common.mjs'
import {gaol} from './school/gaol.mjs'
import {bellDefaults,bellScene,bellItems,bell,court,bellNote} from './school/bell.mjs'

import {soup} from './school/soup.mjs'
import {wake} from './school/wake.mjs'
import {socialDefaults,friendItems,socialScene,social,away,settle,errands} from './school/social.mjs'
import {clubDefaults,clubScene,clubs,bowls} from './school/clubs.mjs'
import {tests} from './school/tests.mjs'
import {nightPlaces,nightDefaults,nightItems} from './school/night.mjs'
import {yardScene,yardActions,yardNote} from './school/yard.mjs'
import {oldItems} from './school/after.mjs'
import {receiptDefaults,receiptItems,receipt,receiptScene,receiptNote} from './school/receipt.mjs'

const papers={gaol,soup,wake}
const rooms={hall:'Lower hall',class:'Practical rooms',board:'The honours board',common:'Common room',clubs:'Clubs and pranks',bell:'The kitchen bell'}
function init() {
  return {...receiptDefaults(),...nightDefaults(),...bellDefaults(),...clubDefaults(),...socialDefaults(),term:0,house:'',room:'hall',focus:'',game:null,grades:{gaol:0,soup:0,wake:0},extra:0,history:[],qualified:[],
    bonus:[0,0,0,0],bond:[0,0,0,0],leads:[],cups:0}
}
const front='St Virga’s College for the Less Esteemed Trades occupies a convent, a stable and six feet of the neighbouring canton. Over the gate a saint in travelling clothes has slipped one wrist out of her chains.'
const offer='A man with a clean apron and a pair of duelling scars takes your particulars. “We train the men and women who get you out of gaol, feed you in captivity and cry over you if all else fails. You’ll board with us. Fees in labour. Which stairs would you like?”'
function board(f) {
  return [sheet(f)+(f.vow!==-1?' • Challenge outstanding against '+pupils[f.vow]+'.':''),'You have '+score(f)+' points including '+f.extra+' from outside class. Provisional scores • '+pupils.map((p,i)=>p+' '+rankOf(f,i)).join(', ')+'. Tie for first or better to keep the silver thimble.',...f.history].join('\n\n')
}
function advance(c) {
  const f=c.f,won=pupils.every((_,i)=>score(f)>=rankOf(f,i))
  for(const [k,n] of Object.entries(f.grades))if(n&&!f.qualified.includes(k))f.qualified.push(k)
  f.history.push(terms[f.term]+' • '+sheet(f)+' • '+score(f)+' points'+(won?' • Thimble':''))
  settle(c);f.decoy=false;f.cut=[]
  if(won){f.cups++;c.give('scCup');c.xp('heart',2)}
  c.log((won?'You drink to your health out of a silver thimble. It takes several refills.':'The winner lets you hold the thimble at arm’s length and look at the world upside down in it.')+'\n\n'+[
    '', 'The last wasp dies in the marmalade. Ice forms on the insides of the windows. At night you hear the bargemen on the Orr splitting their boats up for fuel.',
    'At four one morning a whole winter’s worth of lost hats floats out of the culvert. A water rat goes by on one of them, hanging onto the feather with both paws.',
    'On her feast day the saint is taken down and given a bath in wine. Under the dirt her travelling coat is blue. The man with the scars pins a tiny silver manacle through your lapel. “You can leave whenever you like. You could always leave.”'
  ][f.term])
  f.term++;home(f)
  if(!enrolled(f)){
    c.give('scPin');c.mark('graduate','Graduated from St Virga’s')
    c.log('There is a street address on the envelope. Pear Court in Lorn. A lease for a night school is attached.')
    if(f.cups===3)c.mark('treble','Won the silver thimble three terms running')
  } else {
    f.grades={gaol:0,soup:0,wake:0};f.extra=0;f.bonus=[0,0,0,0]
  }
}
function status(f) {
  return enrolled(f)?'Term '+f.term+' • '+terms[f.term]+' • '+passes(f)+'/2 passes'+(passes(f)>=2?' • Finish term at the honours board.':' • Sit any two practicals to advance.'):'Old Virgan • '+f.cups+' thimbles.'
}
export default {
  id:'school',title:'St Virga’s College',init,tests,needs:['path'],
  guide:{at:'vine',text:'Board at a school for disreputable trades, follow your classmates onto the old roads and teach a night class in Lorn.'},
  places:{...nightPlaces,scHall:{name:'St Virga’s College',links:['vine'],desc:c=>!c.f.term?front:c.f.game?(subjects[c.f.game.kind]||'Tower bowls'):(rooms[c.f.room]||'After hours')+' • '+c.f.house+' stair'}},
  items:{...receiptItems,...oldItems,...nightItems,...bellItems,...friendItems,
    scType:{name:'Iron alphabet',desc:'A case of type from The Gimlet. Print handbills at Cloth Market.',slot:'tool',traits:{lore:1,focus:1},tags:'metal tool'},
    scBell:{name:'The roof captain’s bell',desc:'Awarded for three victories at tower bowls. Once a day, call the Red Cantons team to the college for a collection.',slot:'offhand',traits:{luck:1,speech:2},tags:'brass'},
    scCup:{name:'Silver thimble',desc:'A very small loving cup. The underside is engraved with the names of every winner in a script as delicate as flea tracks.',slot:'tool',traits:{craft:1},tags:'silver luxury',value:11},
    scPin:{name:'Virgan lapel pin',desc:'Two silver cuffs on a chain. Show it at the Orr Ferry for work in any trade you passed.',slot:'charm',traits:{guile:1,speech:1}}
  },
  scene(c) {
    const f=c.f
    if(c.at!=='scHall')return [receiptScene(c),yardScene(c)].filter(Boolean).join('\n\n')||undefined
    if(!f.term)return offer
    if(f.game?.kind==='bowls')return bowls.scene(f,f.game)
    if(f.game)return papers[f.game.kind].scene(f,f.game)
    if(f.room==='common')return socialScene(c)
    const club=clubScene(c)||bellScene(c);if(club)return club
    const text={
      hall:'A cord runs from the kitchen bell through every room in the building. Beneath it are little framed photographs of people expelled for touching it.',
      class:sheet(f)+'\n\nEach practical takes two hours to start. Keep your best mark in each trade. A single star is a pass. Three earn a prize.',
      board:enrolled(f)?board(f):f.history.join('\n\n')
    }
    return status(f)+'\n\n'+text[f.room]
  },
  actions(c,add) {
    const f=c.f
    away(c,add);court(c,add)
    yardActions(c,add);receipt(c,add)
    if(c.at==='market'&&c.has('scType'))add('bills','Print a run of handbills',{cost:{ink:1},hours:3,group:'The Gimlet',hint:'Sell them for 8 coin.'},()=>{
      c.give('coin',8);c.log('Nobody is quite sure what the meeting is about. Everyone would like a copy.')
    })
    if(c.at==='scHall'&&!f.game&&c.has('scBell')&&f.collection!==c.day)add('collect','Ring the roof bell',{hours:2,hint:'Receive 4 coin in team dues.'},()=>{
      f.collection=c.day;c.give('coin',4);c.log('The coins arrive in four little rolls down the roof.')
    })
    if(c.at==='quay'&&c.has('scPin')) {
      for(const [k,label,pay,line] of [
        ['gaol','Smuggle a debtor aboard',5,'The spare anchor sneezes just once on the crossing.'],
        ['soup','Cook the bonded crew’s supper',4,'By the fourth helping even the captain has heard the terms. The paymaster comes up with the arrears.'],
        ['wake','See off a lonely sailor',4,'You shake three hundred hands. On the far bank the sailor stands up in the coffin to wave goodbye.']
      ])if(f.qualified.includes(k))add('job'+k,label,{hours:5,group:'Virgan appointments',hint:'Earn '+pay+' coin.'},()=>{c.give('coin',pay);c.log(line)})
    }
    if(c.at!=='scHall')return
    if(!f.term) {
      for(const [i,name,hint] of [[0,'Dry','Share a washstand with Kit and Sedge.'],[2,'Wet','Share a towel with Malva and Odo.']])add('enter'+i,'Take the '+name+' stair',{hint},()=>{
        f.house=name;f.term=1;f.bond[i]++;f.bond[i+1]++
        c.log('They give you two sheets, a sixpence split lengthwise for the school shop and a map of the building with the exits erased. On your pillow is a book of regulations. Someone has cut out the middle to make a home for a very small toad.')
      })
      return
    }
    if(f.game) {
      if(f.game.kind==='bowls'){
        bowls.actions(c,add,f.game)
        add('concede','Concede the match',{hours:0},()=>{f.game=null;c.log('You collect the bowls out of the drainpipe.')})
        return
      }
      papers[f.game.kind].actions(c,add,f.game)
      add('quit','Abandon this paper',{hours:0,group:'Examiner',hint:'Keep any previous result.'},()=>{f.game=null;c.log('You lay your pencil across the top of the book. No one asks you why.')})
      return
    }
    if(f.room!=='hall')add('hall','Back to lower hall',{hours:0,group:'College'},()=>{home(f);c.log('Down the worn stone stairs.')})
    else {
      for(const [k,label] of Object.entries(rooms))if(k!=='hall'&&(k!=='class'||enrolled(f)))
        add(k,label,{hours:0,group:'College'},()=>{f.room=k;c.log(label+'.')})
      add('sleep','Sleep in the dormitory',{hours:(30-c.time)%24||24,scheduled:true,hint:'Rise at 6 with full health.'},()=>{
        c.heal(c.maxHp);c.log(c.pick(['You wake clutching a boot. This happens to everyone at least once.','Someone on the other stair is piping the sun up, very badly.','Pigeons snooze on the windowsill, their toes tucked up in the soft warm part of the neck.']))
      })
    }
    clubs(c,add);bell(c,add)
    if(f.room==='common')social(c,add)
    if(f.room==='class')for(const [k,p] of Object.entries(papers))add(k,subjects[k]+' • '+staff[k],{hours:2,hint:p.notes,group:'Practicals'},()=>{f.game=p.start(c)})
    if(f.room==='board'&&enrolled(f))add('end',f.term===3?'Graduate':'Finish term '+f.term,{disabled:passes(f)<2?'Pass any two trades.':'',hours:8,hint:'Close the papers, clubs and pranks for this term. Your friends go up with you.'},()=>advance(c))
  },
  journal(c){const f=c.f;if(f.term&&(enrolled(f)||bellNote(f)||errands(f).length||yardNote(f)||receiptNote(c)))return ['St Virga’s in the Red Cantons. '+status(f),enrolled(f)?sheet(f):'',bellNote(f),...errands(f),yardNote(f),receiptNote(c)].filter(Boolean).join(' ')}
}

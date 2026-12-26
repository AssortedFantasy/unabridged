// A pair crosses at the middle wheel. Crossings are resolved before either load lands.
import {name} from './cliff.mjs'
export const up={
  empty:{label:'Empty cage',w:0},
  letters:{label:'Nine winters of post',w:1,fee:4,note:'Letters ahead of the children find them kin. Also brings old surveys of the lake.'},
  cradle:{label:'The school hammock',w:2,fee:6,note:'Keep the children out of hot vapour. Send their letters ahead or meet the teachers halfway.',avoid:6},
  palm:{label:'Orchard of seventeen trees',w:4,fee:10,via:6,note:'Steam the roots in the Sweat to kill the red scale. New fruit at the inn.'},
  mare:{label:'Pepper, last of the post mares',w:5,fee:12,via:4,note:'Quiet at Black Fig, or show her a Felt epic from the Sorrel Sea. Gives a pack saddle.'},
  ark:{label:'The fold of boats',w:6,fee:15,via:3,also:5,note:'White Gate for the masts and Five Arches for the beam. Puts a boat at the rim.'},
  tel:{label:'Aunt Tel and the inn accounts',w:3,fee:8,after:'cradle',note:'The school must be safe first. Take her past Black Fig if you want a family secret.'},
  salt:{label:'Thin salt for bookbinders',w:3,fee:3,repeat:true,note:'Keep two salt. Repeatable.'}
}
export const down={
  empty:{label:'Ballast alone',w:0},
  teachers:{label:'The five schoolmasters',w:2,fee:4,note:'A class in midair if they pass the children. Teach on Tin Beach afterwards.'},
  masons:{label:'Bridge builders',w:3,fee:6,note:'They brace every wheel they pass. +2 bearing there permanently.'},
  bees:{label:'Hives under wet wool',w:4,fee:7,avoid:6,note:'Avoid the Sweat. Wild bees take up residence in all three gardens.'},
  organ:{label:'The belly of the tide organ',w:6,fee:11,via:5,note:'Broad load. The echo pipe at Tin Beach will help you navigate the Sound.'},
  judge:{label:'A visiting magistrate',w:1,fee:2,after:'letters',note:'Answers the mail. Let her meet Tel in midair to hold a public hearing.'},
  coach:{label:'First passenger coach',w:10,fee:10,note:'Permanently connect both inns and the lowest wheel on this line. Carry thin salt up for balance.'},
  grain:{label:'Millet for the lower inn',w:3,fee:2,repeat:true,note:'Costs one bread. Send a heavy load up with less water. Repeatable.',cost:{bread:1}}
}

export function obstacle(c,k,load,line){
  if(load.after&&!c.f.moved[load.after])return 'Carry '+up[load.after].label+' first'
  if(load.avoid&&line.includes(load.avoid))return 'Avoid '+name(load.avoid)
  if(k==='mare'&&c.state.bag.nomadSong)return ''
  for(const i of [load.via,load.also])if(i&&!line.includes(i))return 'Pass through '+name(i)
  return ''
}
export function collision(c){
  const f=c.f
  if(f.down==='coach')return 'Permanent stop · '+name(f.line[2])+'. One hour from either inn.'
  if(f.up==='cradle'&&f.down==='teachers')return 'School in the air · the teachers help the children settle and leave their slates.'
  if(f.up==='tel'&&f.down==='judge')return 'The magistrate can hear Tel in public · open the case of the missing wages.'
  if(f.up==='palm'&&f.down==='masons')return 'The masons pack spare lime around the trees · a permanent tap at the inn.'
  if(f.up==='ark'&&f.down==='organ')return 'Echo test between the hulls · learn the call of the far shore.'
  if(f.up==='cradle'&&!f.moved.letters)return c.done('tower:host')?'The hosts from Babel know the children’s families.':'The children will have no names to give at the gate. Senna will take them in.'
  return ''
}
function crossing(c){
  const f=c.f
  if(f.up==='cradle'&&f.down==='teachers'){
    f.class=true;c.give('caravanseraiSlate');c.mark('class','Held a school halfway up the sky')
    c.log('Thirty elbows stick out of the hammock. A blackboard comes level with them. The five old men, who have spent a week arguing which of them gets to teach first, give the children the chalk. Each draws a picture of home. You keep the slate.')
  }
  if(f.up==='tel'&&f.down==='judge'){
    f.hearing=true;c.mark('hearing','Heard testimony with the sun for a roof')
    c.log('The judge calls the hearing to order. Twelve people in overalls climb out onto brackets and take the oath. In the space of a single cigarette they learn where nine years of road wages went. You can take up their case at the rim.')
  }
  if(f.up==='palm'&&f.down==='masons'){
    f.tap=true;c.log('The men in the falling car pitch lumps of lime across the gap. Enough for a second settling tank in the orchard above. You gain one tank of water on all later runs.')
  }
  if(f.up==='ark'&&f.down==='organ'){
    f.call=true;c.log('A note jumps out of the pipes and walks along the keel of each boat in turn. An answering bellow comes from much further away than the lake has any right to go. You have the pitch for calling a bull on the Sound.')
  }
}
export function transport(c){
  const f=c.f
  crossing(c)
  for(const [k,load] of [[f.up,up[f.up]],[f.down,down[f.down]]]){
    if(!load.w)continue
    if(!load.repeat)f.moved[k]=true
    if(load.fee)c.give('coin',load.fee)
    switch(k){
      case 'letters':
        c.log('Letters addressed to “the handsome boy at the pump”, to a dog, to a man dead six years. One bundle is rolled in a plan of the lake. A stamp on the margin reads WAGES PAID IN FULL. At the rim a magistrate takes the first place in line.')
        break
      case 'cradle':
        f.foster=!(f.moved.letters||f.class||c.done('tower:host'))
        c.mark('school',f.foster?'Gave a class of children a home at the inn':'Brought the youngest caravan home to their kin')
        c.log('All the way up they keep their eyes shut. “Now,” Senna tells them. The little girl at the front says in a tone of considerable reproach, “You never said there was so much of it.” The whole sky.'+
          (f.foster?'\n\nNo one can tell which child belongs to which family. Senna makes up thirty beds in the long room. There will be work for you here.':c.done('tower:host')?'\n\nThe hosts from Babel have a register of every family. Not a single child spends the night alone.':'\n\nBy sunset the aunts have sorted out whose is whose. The uncles are still trying to get acquainted.'))
        break
      case 'palm':
        c.give('caravanseraiDates',2)
        c.log('The passengers arrive with their feet in sacks. Senna and her cousins spend the evening planting them in the yard. A rain of black dates dislodged on the journey goes into your pack.')
        break
      case 'mare':
        c.give('caravanseraiSaddle')
        c.log((c.state.bag.nomadSong?'At the first line of the Felt epic, Pepper puts her fine head on your shoulder. ':'You wrap your coat round Pepper’s eyes. ')+'She is as good as gold till the last step. Then she takes her saddle off against the gatepost and goes away at a gallop.')
        break
      case 'ark':
        c.mark('ark','Put to sea at the edge of the desert')
        c.log('Six long black hulls fan apart like the fingers of a hand. Desert pilots are already taking orders for passage from the rim to Shingle Bay. One berth is yours.')
        break
      case 'tel':
        if(f.line[1]===4)f.secret=true
        c.log('Senna says, “You’ve got old.” Tel says, “And you haven’t.” Then it is all over except for the crying.'+(f.secret?'\n\nIn the shade of the fig Tel showed you the second set of accounts. She and Senna have bought the road with the unpaid wages of its last crew.':'')+' Ask at the upper inn about the wages.')
        break
      case 'salt':
        c.give('salt',2);c.log('A binder unfolds a wafer of salt. There are whole schools of tiny fish pressed between its leaves. You keep two sheets.')
        break
      case 'teachers':
        c.log('The men come down each carrying a bowl and spoon. In the black letters on their backs you read a single sentence. “We too had to learn.” Ask on Tin Beach for a lesson in the language of the lake.')
        break
      case 'masons':
        for(const j of f.line)if(!f.braced.includes(j))f.braced.push(j)
        c.log('The builders lean out with long hammers and drive a key through each axle on their way down. Every bearing on this line is now braced. They’ll do the others by hand if you bring them materials.')
        break
      case 'bees':
        c.log('One veil slips. The woman wearing it stays perfectly still for a very long time. When she opens her eyes all the bees are gone out over the three gardens in a single blue ribbon.')
        break
      case 'organ':
        c.log('They lay the organ in a trench lined with silk. The first wave to enter it comes back out with a voice like an ox. Sails spring up down the beach. You can now sound ahead from your boat.')
        break
      case 'judge':
        c.log('Aunt Tel’s thumbprint on the old receipts matches the black whorl on every glazed pot in the lower inn. The judge sends her findings back up under a clay seal.')
        break
      case 'coach':
        // The first party pays to lay a permanent parallel line. Later freight can move freely.
        f.stop=f.line[2]
        c.mark('local','Opened the local service through '+name(f.stop))
        c.log((f.arrears==='crew'?'The first passenger is a woman who has worked the brake for nine years. An hour before departure she comes to ask what to do with her hands.':
          'The boy who sold rides on a string is wearing a green coat with “'+f.inn+'” in gold across the shoulders. He punches your ticket twice for luck.')+
          '\n\nAt '+name(f.stop)+' they unroll a little carpet and nail it down. The first person off the coach is '+
          ['a cook with a vinegar bottle.','a sleepless baby. The humming puts her out in a moment.','a girl carrying a bundle of rushes taller than she is.'][f.stop-7]+
          ' The new line runs between both inns and this stop in an hour. You ride free.')
        break
      case 'grain':
        c.log('A sack of seed millet makes the passage in the dry basket. Your loaf goes round the brake crew.')
        break
    }
  }
  if(Object.keys(f.moved).length===11&&!f.freight){
    f.freight=true;c.give('caravanseraiHook');c.mark('freight','Carried every guest of the Long Drop')
    c.log('A bare yard, for the first time in nine years. Senna hangs the key to the great brake round your neck. With it you can stop an excess of six. Keep any help from the crew and the Ford fan.'+
      (f.arrears?' The first passenger coach is ready at the rim.':' Settle the wages at the rim to start a passenger service.'))
  }
  f.up=f.down='empty'
}

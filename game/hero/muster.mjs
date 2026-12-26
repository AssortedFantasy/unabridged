// The host is chosen at the Rise. Heroic skills stay live in the field.
// Champions, foreign contingents and supplies are fixed at departure.
import {armaments,weaponName,mastery,spec,trait,deed,chosen,publicDeeds,renown,troop,sum,option} from './common.mjs'

export const origins={
  siege:['On a winter field you once heard the other army’s drums through a wall. They are here again, rolling out of the heavens. The guard recognises how you stand to meet them. Every sword rises in salute.','Veteran of the winter war','Shield the opening rank. Start every battle with 5 guard.'],
  field:['You remember the rain beating a whole year’s harvest into the ground. Here at the edge of the heavens you can see every field in the world laid out beneath you. On the far horizon a line of black fire eats its way through the grain.','Reaper of the fallen fields','A gleaner’s eye finds a spare draught at the start of every expedition.'],
  chart:['The last page of the atlas was blank save for a line of red ink. You stand now on the lip of that line. An empire of hanging continents sweeps out beyond it. High over their heads, a second sun burns black.','Seeker beyond the map','Know the secret landing in each realm, even before its allies answer.'],
  cell:['The iron key of the slave pen hangs from a dead man’s belt. For an instant you feel the lash on your own back again. You wrench the key free and pass it to a woman in chains. She holds it high as the gate swings open.','Breaker of chains','Cut the bonds of enemy thralls. One extra foreign contingent may join the war.'],
  mill:['You know what will happen to the wounded giant below you. You have made the same joint a hundred times. You race down the steps, jam a spear through the open socket and lever the great wing home. The eagle rises screaming into sunlight with you on its back.','Hammer of the dawn','One free temper on your chosen weapon at the forge.'],
  court:['The warriors lift up a song of parting. In all the realms of heaven a dying lover speaks the same vows. Your voice climbs above the host. Far out in the dark a voice like a horn of silver answers.','Voice of the sworn','Your song strengthens every rally by 5 host.'],
}
const famed=[
  ['truce:stand','who kept the war god out of the saddle'],['banner:return','who put a kingdom back in the stars'],
  ['nomad:saga','rider of four lives'],['hostages:free','who ended the trade in royal children'],
  ['guild:family','the one who walked through the fire and returned with the lost'],
  ['wyrm:slayer','the dragonslayer'],['tower:babel','the builder who rose to heaven'],
  ['winter:unbroken','keeper of the unbroken watch'],['void:roads','pathfinder of the stars'],
  ['lists:champion','sword champion of the valley'],['host:peace','ender of the war of the unpaid dead'],
  ['mirror:union','uniter of divided realms'],['gaol:all','breaker of the king’s prisons'],
]
export function epithet(c){
  if(c.f.nameless)return ''
  if(c.state.identity?.title)return c.state.identity.title
  return famed.find(([m])=>c.done(m))?.[1]||(c.fame>=40?'the bearer of forty victories':c.fame>=12?'the renowned':origins[c.past]?.[1]||'')
}
export function opening(c){
  if(c.state.identity?.anon)return 'Six names on a strip of hide. Six little crosses burnt through it. The rider holds out the strip to you and the point of a knife. “They’re dead within a day of putting their names to it.” A black shaft stands out of her breastplate. “I thought of sending for someone I didn’t know.”'
  const name=epithet(c),who=name?c.name+', '+name:c.name
  if(c.fame>=20)return 'Before your feet touch the stair a cry rolls out from the battlements. “'+who+'!” The gates of the mountain burst open. Out ride the Dawn Lancers in a forest of scarlet pennons. They open their ranks to let you pass.'
  if(c.count('coin')>=100)return 'The prince takes one look at the gold you carry. “A lord of wealth. Will you ride with those you send to die? Will you stand at their head?” He waits, one hand on the rein of a great white lion.'
  return 'A rider comes down on a lion with the wings of an eagle. A shaft stands out of her breastplate. As she lifts her head you see your own face in the burnished helm. “Are you '+who+'? I have crossed the world for you.”'
}
export function sworn(c){
  const f=c.f
  f.joined=true
  f.nameless=!!c.state.identity?.anon
  f.byname=f.nameless?'Seventh Spear':c.name
  if(f.nameless)c.log('You cut a seventh slit in the hide and hand it back. “Seventh Spear, then.” She threads the reins through the slit. “We’ll leave the great standard at home. They’ll have to follow you by sight.”')
  c.log((origins[c.past]?.[0]||'You tear the shaft from the rider’s breastplate. Blood falls smoking in the snow. She leans from the saddle and clasps your arm.')+'\n\n“I am Adara of the Dawn Lancers. Beyond this mountain lies Avarra. Varkesh tore the heart out of a star to make himself a throne. Now he drives it towards our sun. He will burn every living thing in its shadow and bind the dead to march on your world.”')
  c.log('She points with her sword. Far above you a black star blazes in broad daylight. From its rim hangs a city of fangs.\n\n“Take command, '+f.byname+'. Fly across the abyss. Lead the kings of Avarra against him. Let him die by your hand.”\n\nThe Lion of Heaven kneels to you.')
  c.mark('sworn','Took command of the Dawn Lancers')
}
export const champions={
  Adara:{
    role:'Queen of the Dawn Lancers',post:'Spearhead',line:'Her lion strikes a wounded enemy for 2 extra each round.',
    cry:'Charge of the Dawn',use:'Deal 12 to the target. Gain 2 fire.',
    vow:'“My father threw the first spear against the Black Sun. I saw him fall. I have come to throw the last.”',
    fall:'Adara plunges through a storm of spears, her white lion folding its wings around her. A shaft of pure sunlight cleaves the host of night from end to end. When the blaze passes, the great spear lies broken on the stair.',
    song:'She returns on a lion the colour of dawn, carrying her father’s standard at the head of the guard.',
  },
  Rann:{
    role:'Red giant of the eastern wall',post:'Stone shield',line:'Reduce enemy force by 2 each round.',
    cry:'Raise the mountain',use:'Gain 22 guard.',
    vow:'“I stood against their engines until the rock beneath me split. Give me ground to stand on, and they shall never pass.”',
    fall:'Rann plants both feet against the pillars of the gate and throws his weight beneath the falling sky. The veins of fire run white across his shoulders. He holds till the host has crossed, then vanishes beneath the ruin.',
    song:'Rann carries the gate of the fallen citadel above his head. In the courts of the giants it shall hang as a trophy forever.',
  },
  Vala:{
    role:'Falconer of the western peaks',post:'Storm flight',line:'Volley deals 2 extra to each target it strikes.',
    cry:'Unleash the storm',use:'Deal 7 to every living enemy.',
    vow:'“Forty falcons rode on my father’s wrist when he was king. Their children ride with me. Tell us where to strike.”',
    fall:'Vala tears the hood from the last falcon. A thousand silver birds stoop from the heights. You see her for a heartbeat among them, arms outstretched as she hurls herself on the spears below.',
    song:'The falcons follow Vala into the high passes. For a generation the sky above her kingdom shall be free.',
  },
  Iram:{
    role:'Last priest of the undying flame',post:'Healer',line:'Gain 1 host after each victorious blow that breaks a sector.',
    cry:'Heart of the phoenix',use:'Restore 22 host.',
    vow:'“He made me choose which of my brothers he would burn first. We sang together as the flames rose. Their voices live in me.”',
    fall:'A fire breaks from Iram’s breast and for a moment he stands surrounded by a legion robed in gold. Two hundred voices cry out together. Then priest and legion are consumed in the same white flame.',
    song:'Iram lights a fire on each of the high places. The great song rings out again, carried on a multitude of living voices.',
  },
  Sen:{
    role:'The veiled prince',post:'Blade in shadow',line:'Focus a second blow on the same sector for 4 extra damage.',
    cry:'The unseen stroke',use:'Cut the strongest enemy’s strength in half, rounded up.',
    vow:'“They buried me with my brothers. The earth opened and I came out bearing all their swords.”',
    fall:'The veiled prince casts his cloak aside. On his face shine the eyes of all the buried kings. One by one he casts their swords into the heart of the darkness. The last he carries there himself.',
    song:'The prince unveils his face before the host. At his side the shades of his brothers salute you with their swords.',
    skill:'guile',jobs:['palm','salt','oath'],marks:['gaol:escape','spy:wire','heist:returned1'],
  },
  Aethra:{
    role:'Daughter of the comet',post:'Star magic',line:'Begin every battle with 4 additional fire.',
    cry:'The star falls',use:'Fill your fire to 9 and strike the centre for 8.',
    vow:'“I was born in the hour he tore my mother from the sky. Let me be the flame that ends his night.”',
    fall:'Aethra rises through the enemy ranks, wreathed in the long hair of a comet. She drives both hands into the heart of the Black Sun. Stars spill through the wound like a river of diamonds.',
    song:'Aethra ascends the wind, crowned with the living stars. Her mother’s light shines on the road that takes her home.',
    skill:'lore',jobs:['oracle','glass','clock'],marks:['void:flight','tower:stars','loop:tomorrow'],
  },
  Thane:{
    role:'Lord of the white stags',post:'Warlord',line:'Your unbroken host can field 12 more warriors.',
    cry:'Horns of the hunt',use:'Each enemy loses 5. Gain 10 guard and 2 fire.',
    vow:'“In every wood between the dawn and the last sea my people wait for the horn. Sound it and behold us.”',
    fall:'The white stags bear him through a forest of pikes. Where his blood falls, a hundred iron oaks spring from the stone. Their roots close over him as he falls. Their branches scour the armies of night from the heavens.',
    song:'From the ends of the earth come the hosts of the forest. The antlers of the white stags shine above them like crowns.',
    skill:'wild',jobs:['wolf','field','ford'],marks:['hunt:first','nomad:race','pack:kin'],
  },
  Orsha:{
    role:'Mistress of living iron',post:'Siege fire',line:'Every shield blow strikes 4 harder. Extra room for two supplies.',
    cry:'Steel tempest',use:'Deal 18 to your target and 6 to the strongest survivor.',
    vow:'“Every blade I forge has a name for the tyrant. When the metal sings you will hear how many there are.”',
    fall:'Orsha draws her hammer back in both hands. With a single blow she breaks the ridge beneath the enemy. In the light of the rift the great smith stands radiant, armoured in flame, till the mountain closes over her.',
    song:'Orsha sets the names of the fallen in steel. Let the mountains crumble before a single letter is lost.',
    skill:'craft',jobs:['join','waste','ward'],marks:['fire:master','engineer:act','logic:works'],
  },
}
export function unlock(c,k){
  const h=champions[k]
  return !h.skill||mastery(c,h.skill)>=4||h.jobs.includes(c.job)||!c.f.nameless&&deed(c,...h.marks)||publicDeeds(c)>=20||c.f.won.length>0
}
export const full=c=>38+Math.min(12,Math.floor(c.maxHp/3))+renown(c)*2+Number(troop(c,'Thane'))*12+Number(chosen(c,'riders'))*8+Number(c.f.won.includes('thorn'))*5
export const fire=c=>Math.min(9,Number(c.f.weapon==='knives')*3+4*Number(troop(c,'Aethra'))+Number(chosen(c,'mages'))*2)
export const firstGuard=c=>5*Number(c.past==='siege')+Number(chosen(c,'wall'))*6+Math.min(6,trait(c,'guard'))+Number(c.f.won.includes('winter'))*4
export function captains(c,add){
  const f=c.f
  for(const [k,h] of Object.entries(champions)){
    const at=f.party.indexOf(k)
    option(add,'lead'+k,(at<0?'Summon ':'Stand down ')+k,h.role+'. '+h.line+' '+h.use,()=>{
      if(at<0){f.party.push(k);c.log(k+' takes the oath. '+h.vow)}
      else{f.party.splice(at,1);c.log(k+' turns to hold the stair behind the host.')}
    },at<0?'Champions of Avarra':'On your wing',{disabled:!unlock(c,k)?'Need '+h.skill+' mastery 4'+(f.nameless?'':', 20 deeds')+' or a liberated realm':at<0&&f.party.length>=4?'Four places. Stand down a champion.':''})
  }
  if(f.party.length>1)option(add,'lead','Give the vanguard to '+f.party[1],'The first champion can sound a second war cry in the final siege.',()=>f.party.push(f.party.shift()))
}
const allies={
  wall:['Legion of the Nine Shields','Start every battle with 6 extra guard.','siege',['ward','edge'],['host:peace','lists:champion','gaol:lead'],'Over the crest of the mountain comes a wall of shields ablaze with the banners of a hundred victories.'],
  mages:['The Star Magi','Begin each battle with 2 additional fire.','chart',['oracle','folio','glass'],['school:graduate','words:graduate','library:editor','void:contact'],'A silver road unfolds from the heart of the night. From star to star the Magi come striding down to war.'],
  sappers:['Deep kings','Your shield blows deal 4 extra. Every siege engine you break restores 2 host.','mill',['join','clock','waste'],['vault:golden','deep:atlas','fire:chorus','logic:master'],'The cliff shatters. In a tide of crimson light the kings of the deep march out, clad in adamant from helm to heel.'],
  shadow:['Broken chains','The strongest enemy loses 6 at the opening of every battle.','cell',['palm','salt','barter'],['heist:returned0','gaol:rescue','silk:union','spy:people','hostages:free'],'A thousand voices rise from the black defiles. The freed march in the very irons of their captivity, beaten into swords.'],
  riders:['Thunder riders','Take 8 extra host. Start with one extra thunderbolt.','field',['wolf','ford','field','bear'],['nomad:stud','wyrm:accord','wheel:gold','hunt:cradle','truce:stand'],'Great horns echo through the pass. The mountain rolls beneath your feet as wild horses come thundering out of the wind.'],
  choir:['Choir of the undying','Gain 5 host at the end of each victorious battle. +6 to every draught.','court',['hand','house','oath'],['song:crown','kin:families','shrine:saint','marrow:whole'],'A slow chord gathers in the heart of the mountain. Out of the thunder come voices singing of the first sunrise.'],
  aerial:['Fleets of the sky','Fly to a secret landing anywhere. First volley hits all sectors. Use Shield wall or Rally to reform.','',['wolf'],['kite:round','sail:accord','tide:admiral','void:moor','banner:return'],'Black shapes come hurtling over the peaks. The great sails turn into the wind and the fleets of heaven dip their colours to you.'],
  guild:['The red company','One extra war horn and draught per expedition.','',['bear'],['guild:league','guild:chair2','guild:family'],'From the lowest valley rise the war flags of the Adventurers’ Guild. Hundreds of the living and those saved from death stand ready at your word.'],
}
export const allyName=k=>allies[k][0]
export const maximum=c=>(c.f.nameless?1:2)+Number(c.past==='cell')+Number(publicDeeds(c)>=25)
const alliesKnown=(c,k)=>{
  const a=allies[k]
  return !!(a[2]&&c.past===a[2]||a[3].includes(c.job)||!c.f.nameless&&deed(c,...a[4])||publicDeeds(c)>=40||c.f.won.length>=2)
}
export function pacts(c,add){
  const f=c.f
  for(const [k,[name,hint,past,jobs,marks,line]] of Object.entries(allies)){
    const taken=chosen(c,k),known=alliesKnown(c,k),mark=!f.nameless&&marks.find(id=>c.done(id))
    const why=mark?c.state.marks[mark].title+'. ':known?(f.nameless?'They will ride behind the Seventh Spear. ':'They know you, '+f.byname+'. '):f.paid.includes(k)?'Passage paid. ':'A pledge of gold can win their aid. '
    option(add,'pact'+k,(taken?'Release ':'Call ')+name,why+hint,()=>{
      if(taken){f.pacts=f.pacts.filter(id=>id!==k);c.log('You send the '+name+' to guard the lower pass.')}
      else{f.pacts.push(k);if(!known&&!f.paid.includes(k))f.paid.push(k);c.log(line)}
    },taken?'Under your banner':'Summon allies',{
      cost:taken||known||f.paid.includes(k)?{}:{coin:8},disabled:!taken&&f.pacts.length>=maximum(c)?'No more places in the host':'',
    })
  }
}
export const cargo={
  life:['Phoenix draught','Mend 16 host.'],
  bolt:['Thunderbolt','Deal 14 to a chosen target.'],
  ward:['Sky shield','Bank 15 guard against enemy strikes.'],
  horn:['War horn','Gain 5 fire.'],
}
export const slots=c=>6+Math.min(4,trait(c,'haul'))+Number(troop(c,'Orsha'))*2+Math.floor(mastery(c,'craft')/5)
export const packed=c=>sum(Object.values(c.f.load))
export const inventory=c=>Object.keys(cargo).map(k=>cargo[k][0]+' ×'+c.f.stock[k]).join(' · ')
export function loadout(c){
  const f=c.f
  f.stock={...f.load}
  f.stock.life+=Number(c.past==='field')+Number(chosen(c,'guild'))
  f.stock.bolt+=Number(chosen(c,'riders'))
  f.stock.horn+=Number(chosen(c,'guild'))
  f.host=full(c);f.used=[];f.recalled=false
}
export function pack(c,add){
  const f=c.f
  for(const [k,[name,hint]] of Object.entries(cargo)){
    option(add,'pack'+k,'Pack '+name+' ('+f.load[k]+')',hint,()=>{f.load[k]++},'Stores',{disabled:packed(c)>=slots(c)?'No more room':''})
    if(f.load[k])option(add,'drop'+k,'Unload '+name,'Free one space.',()=>{f.load[k]--},'Unload')
  }
  option(add,'empty','Clear all supplies','Make room for a new plan.',()=>{for(const k of Object.keys(cargo))f.load[k]=0})
}
export function weapons(c,add){
  const f=c.f
  for(const [k,[name,s,desc]] of Object.entries(armaments)){
    option(add,'arm'+k,name,spec(c,s)+'. '+desc,()=>{
      f.weapon=k;f.armName='';c.log('You take up the '+name+'. '+desc)
    },'Arms of legend',{disabled:f.weapon===k?'In your hands':''})
  }
  option(add,'name','Name your weapon','Give your weapon a name before the host.',name=>{
    f.armName=name||armaments[f.weapon][0];c.log('You raise '+weaponName(c)+' to the burning sky. The host takes up its name.')
  },'Oath forge',{input:{label:'Weapon name',initial:weaponName(c),limit:32}})
  const free=f.temper===0&&c.past==='mill'
  if(f.temper<4){
    const toll=[{iron:1},{oil:1,ore:2},{gem:1},{iron:2,gem:1}][f.temper]
    option(add,'temper','Temper the weapon · '+(f.temper+1)+'/4','Permanent +1 power for every weapon you choose.'+(free?' Your past covers the work.':''),()=>{
      f.temper++;c.xp('craft',2);c.log('Steel rings on the anvil of heaven. One more line of living flame burns into '+weaponName(c)+'.')
    },'Oath forge',{cost:free?{}:toll,hours:2})
    if(f.won.length>f.spoils)option(add,'trophy','Temper in the blood of a tyrant','Use a victory instead of materials. Keep the relic.',()=>{
      f.spoils++;f.temper++;c.log('The blade drinks deep. The memory of victory lives in the iron.')
    },'Oath forge')
  }
}

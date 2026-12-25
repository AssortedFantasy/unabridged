import {tale,price,give,pay,need,pile,stores,metals} from './marrow.mjs'

const plans={
  armour:['A floor of beaten crowns',[3,0,0],'+3 blood in battle.','You lie so long on your new floor that when you get up half the crowns come with you. The face on each little disc opens its eyes.'],
  pipe:['A whalebone flue',[0,3,0],'+2 air in battle.','You suck in a deep breath. For the first time the smoke comes out of the mountain in the right place.'],
  vane:['A tower of lenses',[0,0,3],'Gain a gust and knife-edge dodge in battle.','You can see, in strange cross-section, the routes that the birds use. They are following the edges of two winds rubbing against one another.'],
  spurs:['A knife bed',[2,2,0],'+1 on physical blows.','Dragon scale grows to fit the bed. You wake with a row of new razors down the backs of your legs.'],
  nest:['A hollow beneath the hearth',[1,1,1],'Raise young with your partner.','You pick out a little hollow at the back. It is a long way from the door. You test the draught with the very tip of your tongue.'],
  archive:['A library of light',[2,0,2],'Vote for the road law. Find a woman in the vault. Read the old letters.','All evening you walk along the lowest shelf watching the long pale strips of sunlit days move through the glass. You see the old cliff paths as they were when the stone was still wet.']
}
const pages=[
  'Orders to a mounted courier. “Take heed that to a great dragon a letter is both an article of value and a rival claimant on the ownership of the events described. Eat the letter before going in.” The rest is almost illegible with tooth marks.',
  'A strip of sunlight from a pool in a forest. A woman has let her feet hang down into the water. Beside an enormous clawed print her feet are blue with cold. When you bend your head you see the light come into her eyes.',
  'A day that has not happened yet. A dragon has died on a low beach and the tide is coming in. The others are trying very hard to listen to one another. Among them you recognise one small face from a firelit night in a cave.'
]
export function goldScene(f){
  const all=Object.keys(plans).filter(k=>f.build[k]).map(k=>plans[k][0])
  if(f.ledger)return 'Carvings on the wall · '+Object.values(f.tales).join(' / ')+'.'
  return stores(f)+' Total '+pile(f)+'. Permanent work counts at full value towards growth.\n\n'+(all.length?all.join(' · '):'A stretch of cold stone under your belly.')+'\n\nOne-way gifts through the shell turn two human coins into a crown, a bone meal of two bread into ivory or an empty oil flask into a lens.'
}
export function gold(c,add){
  const f=c.f
  add('ledger',f.ledger?'Close the ledger':'Count the carvings',{group:'Hoard',hours:0},()=>{
    f.ledger=!f.ledger;c.log(f.ledger?'From your first morning to the last thing you did.':'A tail’s flick blows out the light.')
  })
  if(f.ledger)return
  for(const [id,[title,cost,hint,text]] of Object.entries(plans))if(!f.build[id]){
    add('build'+id,title,{group:'Build into the hoard',hint:price(cost)+'. '+hint,disabled:need(f,cost)},()=>{
      f.build[id]=true;f.stone+=cost.reduce((a,b)=>a+b);pay(f,cost)
      c.log(text+' '+hint);c.xp('craft',2)
      if(Object.keys(plans).filter(k=>f.build[k]).length===3)tale(c,'den','Raised a palace out of treasure')
      if(Object.keys(plans).every(k=>f.build[k])){
        c.mark('palace','Finished the six works of the dragon palace')
        c.give('wyrmCoin');tale(c,'palace','Opened your house to the sun')
      }
    })
  }
  if(f.build.archive&&(f.page||0)<pages.length)add('read','Read a strip of sunlight',{group:'Hoard'},()=>{
    f.page=(f.page||0)+1
    c.log(pages[f.page-1])
    if(f.page===3){tale(c,'book','Read to the end of the world');c.xp('lore',2)}
  })
  for(const [i,cost] of [{coin:2},{bread:2},{oil:1}].entries()){
    add('gift'+i,['Sleep on a purse','Dream of a meal','Swallow the light'][i],{group:'Through the shell',cost,hint:'Gain 1 '+metals[i]+'.'},()=>{
      f.gold[i]++;c.log(['A pair of coins, a face on each. You press them hard together. Nobody is looking now.','Your sleeping jaws close on a crust. When they open there is one new tooth among the others.','The oil burns clean. At the bottom of the bottle a disc of pure light.'][i])
    })
  }
  for(let i=0;i<3;i++)if(f.gold[i]>=2){
    const j=(i+1)%3
    add('swap'+i,'Barter 2 '+metals[i]+' for 1 '+metals[j],{group:'Exchange'},()=>{
      f.gold[i]-=2;f.gold[j]++
      c.log('A small procession of ants comes up through the stone. The last of them hands over a receipt.')
    })
  }
  // A skilled hand can translate physical goods into their dream equivalents.
  // Never choose a valuable item on the player's behalf. The material is named
  // and charged by the normal inventory rules, and worn objects are excluded.
  if(c.rank('craft')>=2){
    for(const [i,tag,verb] of [[0,'metal','Strike'],[1,'bone','Carve'],[2,'glass','Grind']]){
      const stock=c.tagged(tag).filter(k=>!c.wears(k)&&!['key','coin','knife'].includes(k))
        .sort((a,b)=>(c.item(a).value||100)-(c.item(b).value||100))
      for(const id of stock.slice(0,2)){
        const made=Math.min(5,1+Math.floor((c.item(id).value||0)/6)+Number(c.rank('craft')>=5))
        add('shape'+i+id,verb+' '+c.item(id).name+' into '+made+' '+metals[i],{group:'The sleeping forge',cost:{[id]:1},hint:'Permanently consume this item. The two cheapest unequipped candidates appear first.'},()=>{
          f.gold[i]+=made;c.xp('craft')
          c.log(['A flat disc comes away with the image of your closed eye in the centre.','You find a smooth gleaming curve in the heart of the bone.','From the far side of the glass your human self looks up at you in surprise.'][i])
          if(!f.shrines[tag])f.shrines[tag]=true
          if(f.shrines.bone&&f.shrines.metal&&f.shrines.glass)tale(c,'forge','Brought three substances through the fire')
        })
      }
    }
  }
  if(pile(f)>=25&&!f.show)add('show','Hold an open day',{group:'Hoard',hint:'Let the little people see what they have paid for.'},()=>{
    f.show=true;for(const v of f.villages)v.fear=0
    tale(c,'shine','Shared the sight of the hoard');c.mark('rich','Displayed a hoard worth twenty-five treasures')
    c.log('At first they all come in very quietly. Then someone recognises an uncle among the portraits. At the end of the day you have to collect the children from the roof with a broom. Fear falls to zero in the valleys.')
  })
}

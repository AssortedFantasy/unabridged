import {ready,trust} from './base.mjs'

// A photographic plate that can only be exposed once per dive. Testimony
// follows the original hearing; the first verdict remains in the log.
export function exposure(c,add){
  const f=c.f,d=f.deep,group='The reflected man'
  if(!d.wire||d.print)return
  if(d.p===14&&!d.image)add('trace','Put a clean plate against the O',{group,hint:'Record the reflected man. Visit D2 and F3 before surfacing.'},()=>{
    d.image=1;c.log('The man in the water is looking out at you, his sleeve rolled back, scratching a line into a sheet of copper.\n\n“Dad?” says Sidra into the tube. You wait for her to say something else. “He does the pictures of all the lost ships. Can you get him up on paper? Ask the boy at the Counting tree for his ink.”')
  })
  if(d.p===17&&d.image===1)add('ink','Give the boy your plate',{group,hint:'Sensitise it. Find the quicksilver at F3.'},()=>{
    d.image=2;c.log('The boy licks the plate and presses it to the thin skin inside his elbow. A black tide goes over the copper, up his arm and back down over the plate. Now find the Queen’s mirror at F3.')
  })
  if(d.p===26&&d.image===2)add('develop','Hold the plate to the quicksilver',{group,hint:'Surface normally at any point to keep it.'},()=>{
    d.image=3;c.log('The image comes up too dark at first. Then you make out a room, a man at a desk and a ship drawn left-handed. Sidra says she has spent every day since she was five in that room. She can even show you the knots in the boards.')
  })
}
export function fix(c,panic){
  const d=c.f.deep
  if(!d.image)return
  if(!panic&&d.image===3){
    d.print=true;c.mark('negative','Saw the engraver at work on the Saint Noon')
    c.log('The plate dries. In the reflection you can read the date on the man’s desk. The picture of the wreck was drawn the week before she sailed. Sidra asks you to take it to the mess table on the Oatcake.')
  }else c.log('The light takes the plate. Start a new exposure at A2.')
  d.image=0
}
export function printHearing(c,add){
  const f=c.f,d=f.deep,group='The engraved ship',z={group,hours:0}
  if(!d?.print||c.at!=='winterCamp'||f.page!=='table')return
  if(d.record){
    if(f.people&&!d.signed)add('autograph','Show Leven the finished print',z,()=>{
      d.signed=true;c.give('coin',9);c.mark('edition','Asked a shipwrecked woman to sign her own memorial')
      c.log('“Will you do me a little favour?” Leven draws in a woman sitting on the cabin roof eating an apple with a knife. “Now I’ll do for your father’s picture.” She gives Sidra nine coin for a trial proof. Sidra slips the money into your pocket.')
    })
    return
  }
  if(!d.read)add('picture','Show the crew the reflected man',{...z,disabled:ready(f,'noll')&&ready(f,'bell')?'':'Wake Bell and Noll first.'},()=>{
    d.read=true;c.log((f.chartChoice==='take'?'Bell puts the iron key down on the plate. ':f.chartChoice==='stand'?'Bell comes to the table without being asked. ':'Noll puts his spectacles together with a bit of twine. ')+'“Those prints of lost ships,” he says. “I always did want to know.”\n\nSidra lays out the other copies. A fishing boat. A naval tender. The Oatcake. Every ship on the register. Some of the blocks have been in use for sixty years. The man scratches off the old name and puts on the new one. Every second officer who takes the picture home swears he can see himself on the poop.')
  })
  else{
    const choose=(id,title,hint,what,fn)=>add('print'+id,title,{group,hint,disabled:ready(f,'noll')&&ready(f,'bell')?'':'Wake Bell and Noll first.'},()=>{
      d.record=id;fn();c.mark('proof','Gave Sidra a trade in pictures');c.log(what)
    })
    choose('crew','Cut portraits of the living hands','A portrait earns one trust with every hand. Keep the crew’s plate.','You fold a sheet in four so each hand can take a quarter. The pictures make terrible liars of all of you. Oss looks the most like himself, because he has taken his hands off and drawn them separately.',()=>{
      for(let k of Object.keys(f.crew))trust(f,k)
      c.give('winterProof')
    })
    choose('sea','Etch the moving floor into the plate','Post true soundings at the stairs. Make the Split Tooth bridge and Gulf lane usable.','In the deepest line on the plate you set a drop of black ink. It takes the shape of a bird with its head under its wing. A boy on the dock asks how fast the coast can swim. Nobody laughs.',()=>{
      f.cross=true;f.lane=true
    })
    choose('burn','Have Sidra melt the copper','Six scrap and a wheel for the horizon glass.','Sidra holds the corner of the engraving with tongs until the last curl of hair on the head of the little sailor runs off into the pan. She makes a wheel with her father’s face on the hub. It turns so beautifully you hardly see him.',()=>{
      f.scrap+=6
    })
  }
}

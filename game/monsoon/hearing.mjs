// Ber, Tima and the wax from the Court. Public endings :release, :rights
// and :keep. The record can also reopen the Admiralty's salvage contract.
export const hearingInit=()=>({
  talk:false, records:[], ruling:'', hatch:'', tutor:false
})
export const hearingItems={
  monsoonShell:{name:'Judgment shell',slot:'offhand',traits:{speech:2,lore:1},tags:'shell document',value:16,desc:'Hold it to the ear of a hostile magistrate. The first voice will be one of their own.'},
  monsoonBird:{name:'Fountain petrel',slot:'back',traits:{sight:2,rain:2},tags:'bird living',value:22,desc:'Glides on the rising spray above your shoulders. When a school of dolphins passes, the bird turns with it.'}
}
const record={
  12:['A4','the price','A steel nib tears through wet paper. A voice with a hitch every sixth word. “No family is obliged to furnish animals. For those who do so freely, the arrears of rent on their fishing grounds will be forgiven.” Someone coughs, very close to the box. “And if the arrears are paid?” The voice with the hitch again. “Then you will not need a fishing ground.”'],
  5:['B2','the offer','Ber, much younger, her vowels pointed with anger. “Hire me. Give me the full load of weights and a rope I can part myself. Where a dolphin can go, I can go.” There is a rustle as of people turning in their chairs. Then a fall of little stones. One of them goes on rolling for a long, long time.'],
  10:['C3','the diver','The sound of a bell full of people breathing. “Pull up!” A pause. A voice that might be Tima’s. “I’ve pulled it up. Your hand’s in the wheel.” Someone screams. Someone else is shouting over her. “One boat, that’s the offer. Give me one boat with one diver in it, I’ll give you every family out of the pens.”']
}
export function listen(c,add) {
  const f=c.f,n=f.dive.n,a=record[n]
  if(!f.archive||!a||f.records.includes(n))return
  add('ear'+n,'Play the wax · '+a[1],{group:'Court of Dust',hours:0,hint:'Record this voice on the inside of a shell.'},()=>{
    f.records.push(n);c.xp('lore')
    c.log(a[2]+' You pinch the rim of a shell while the sound dies away. The shell will play it back.'+(f.records.length===3?' Take all three voices to Ber and Tima on shore.':''))
  })
}
export function hearing(c,add){
  const f=c.f
  if(f.helped[0]&&!f.talk)add('belt','Ask Ber about the stones',{group:'A diver’s pay',hint:'Learn to open the Long Pen and take one more air below the salt.'},()=>{
    f.talk=true
    c.log('Tima’s first question to her sister is whether she still has the finger. Ber laughs. “How much do you think they gave me for it? Enough to have it preserved?”\n\nShe shows you the little wheel fastened to a fold of her belt. “For opening the navy’s pens. I was the one they sent down in the old days to fetch out the calves. I caught Pigeon. I taught her to come to a whistle. Ask your Tima who taught me.” She takes off two of the stones and shows you how to come up slowly.\n\n“The magistrate kept every word of that business on wax. Look for a copper box at the Court of Dust on the Quarry Race.”')
  })
  if(c.at==='monsoonSink'&&f.relics[1]&&!f.archive)add('box','Open the box under water',{group:'Court of Dust',hint:'Keep the speaking tube to cast a call into an adjacent cave.'},()=>{
    f.archive=true
    c.log('Three cylinders of hard wax. The hot wind of the desert would erase them before you could put the needle to the first. They will play at the pressure of three different chambers. The Blue Sink at A4, Mother Lake at B2 and Dead Air at C3. A curved copper tube carries sound through the walls of the caves.')
  })
  if(f.archive&&!f.ruling){
    if(f.records.length<3)add('where','Read the pressure marks',{group:'Court of Dust',hours:0,hint:'Find the remaining voices.'},()=>{
      c.log('Still to hear · '+Object.entries(record).filter(([k])=>!f.records.includes(Number(k))).map(([,a])=>a[0]+' '+a[1]).join(', ')+'.')
    })
    if(f.records.length===3&&!f.tutor)add('speak','Play the voices to the sisters',{group:'Court of Dust',disabled:f.talk?'':'Sweep Ber at the Toll on the White Run. Ask about her belt.'},()=>{
      f.tutor=true
      c.log('“They asked for one boat,” Tima says. “You took the boat. That was seven years ago.”\n\nBer opens the little wheel. She puts it over Tima’s finger. A ring made out of a pen. “We’ve been diving every day. I was going to do it until they gave up the fisheries. Then I found out the magistrate has been dead for four years.”\n\nTima is the first to speak. “So who’s been paying you?”\n\nBer hands you a folded letter. On the flap, the seal of the estate. On the other side, the assignment of all debts to the highest bidder. At the bottom, in Ber’s hand, a note to the auctioneer. “I have a witness. Hold the sale until we arrive.”')
    })
    if(f.tutor){
      const option=(key,title,hint,action)=>add(key,title,{group:'Buy the debt · choose once',hint},()=>{
        f.ruling=key
        c.log('You bring the shell to the sale. The room empties before the magistrate has finished naming his price. The auctioneer sells the deeds to you for a fishbone and goes outside to be sick.')
        action()
      })
      option('release','Tear up the debts','Give up the grounds. The sisters train you to reach any spring underwater without a borer.',()=>{
        c.mark('release','Released the divers from their bargain')
        c.log('The first fisherman to understand that he can leave asks if he can stay. Ber sits with him in the doorway until the sun comes up. There is a large pile of knotted paper beside them. Each knot is a family which has asked her to show them the submerged paths.')
      })
      option('rights','Settle the grounds on the divers','Keep the court record as a Judgment shell. The divers will supply live figs and borers for fish.',()=>{
        c.mark('rights','Gave the fishing ground to its divers');c.give('monsoonShell')
        c.log('Ber can’t hold a pen with that hand, so Tima signs for her. The line for RENT is very long. Tima fills it slowly with very small pictures of fish.')
      })
      option('keep','Keep the salvage contract','Take 20 coin and turn the Long Pen into a route to Rimhaven. The sisters quit the service.',()=>{
        c.mark('keep','Took over the navy’s salvage contract');c.give('coin',20)
        c.log('You have the best divers on the coast. Two of the names on the muster roll have already been crossed off. You find the little wheel on the step of the office. Somewhere close at hand a door slams, and then another door.')
      })
    }
  }
  if(f.ruling==='rights'){
    for(const [id,key] of [['borer','mussels'],['fig','seeds']])add('trade'+id,'Trade for a '+id,{cost:{fish:1},group:'Fishing grounds'},()=>{
      f[key]++;c.log('The diver opens her hand. The tiniest of lives, wrapped in wet grass.')
    })
  }
  if(f.ruling==='keep'&&c.at==='monsoonSink')add('ship','Sail through the pen to Rimhaven',{group:'Fishing grounds',hint:'Surface by the fleet. Return on the salvage boat.'},()=>{
    c.move('rim');c.log('The salvage boat tows a bubble of air the size of a cloud through the Long Pen. You climb wet and shaking into a yard full of ships on wheels.')
  })
  if(f.relics[2]&&c.at==='monsoonSink'&&!f.hatch){
    for(const wild of [false,true])add(wild?'fly':'nest',wild?'Hatch the egg at the cliff':'Hatch the egg in your hat',{
      group:'White egg · choose once',hint:wild?'Found a colony. Restore one breath every reach on all three rivers.':'Raise a Fountain petrel to travel with you.'
    },()=>{
      f.hatch=wild?'cliff':'hat'
      if(wild){
        c.mark('wings','Founded a colony at the Standing Fall')
        c.log('At the first cry a dozen birds turn in from the sea. They have been watching that egg for weeks. They teach the dolphins how to take a breath in the lee of a wave.')
      }else{
        c.mark('hat','Raised a petrel in a hat');c.give('monsoonBird')
        c.log('A grey beak appears through the felt. You have time to count to three before a broad soft foot follows it. The bird is nearly as big as you are.')
      }
    })
  }
}

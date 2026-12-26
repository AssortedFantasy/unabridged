// The painted animal changes coach on a shared landing, including the
// finish. Rivals commit before the player. Their search models both carts
// and the sign, but cannot anticipate service or the single braking cord.
const rivals=[
  {
    name:'The Half Moon',driver:'Brid',length:15,engine:2,frame:2,depth:0,
    open:'Brid is staying at the Half Moon under the name of Mr Moon. Nobody believes it is his name, but only the coachman knows he hasn’t paid. He needs the fox to put over the hole in the roof.',
    finish:'Mr Moon takes his hat off and the rain comes through it as if there were no hat at all. Oates cuts him out a wooden moon. “You’ll have to change the name,” he says. It’s perfectly round.',
    release:'The fox lies down over the hole in the roof. You can see the tips of his ears all the way back up the hill.',
    gift:'Brid’s hat · one free stir before departing a mile.'
  },{
    name:'The White Rabbit',driver:'Sye',length:17,engine:6,frame:2,depth:1,
    open:'Sye’s eleven older brothers all take a hand with the extraordinary starting mechanism. The Rabbit can get through two fields before she has to touch a rein.',
    finish:'The eldest brother is still running behind with the winding handle at the end. Sye gets down, takes him on her back like a child and carries him home.',
    release:'The fox takes the winding handle between his teeth and runs. Sye laughs until she has to lean against the side of the coach. Nobody has the least idea how they’ll get home.',
    gift:'Sye’s winding handle · gain 3 steam.'
  },{
    name:'The Miner’s Wife',driver:'Moll',length:19,engine:4,frame:5,depth:1,
    open:'Moll has married the mountain. “We tried living up there. Can’t get a decent pint.” She keeps a bit of him in the coach with her. What would break your axle barely makes him stir.',
    finish:'A stream of small black pebbles comes out of the carriage, forming a perfect little mountain range in the road. Moll folds it into her handkerchief.',
    release:'The fox curls up in a hollow in the stone. Moll tells you there are foxes in every mine, quite white, and that she’ll introduce him.',
    gift:'Moll’s ridge · restore 2 frame.'
  },{
    name:'The House at Sea',driver:'Gannet',length:21,engine:4,frame:3,depth:2,
    open:'Gannet steers with a sweep through the bedroom window. In a head wind the great bulk of the building rises a little on its foundations. The cellarman holds his breath.',
    finish:'At the finish Gannet puts a hand out of the window, palm up. You think she wants the sign. She’s watching a speck of white grow larger in the sky. The next race will be on snow.',
    release:'The little red fox rises on the wind like a kite. Gannet pays out a mile of string after him. Far out over the estuary you can just make out the flash of a white tail.',
    gift:'Gannet’s sail · heat the first mug to 4.'
  },{
    name:'The Last House',driver:'Little Vale',length:23,engine:6,frame:4,depth:2,
    open:'The last public house in the country carries no sign at all. “What would be the point?” says the driver. “Where else would you go?” Nettle has a picture of that face in her purse, drawn when the driver was eight.',
    finish:'Nettle and her younger sister stand on opposite sides of the finish line. Then each takes a step and they change places. “There,” says the younger. “Now you know what it’s like.” They keep on walking till each reaches the other’s bar.',
    release:'The sisters stand together and watch the fox set off by himself over the last hill in the country. You can see his feet out beyond the edge. He goes down an invisible flight of stairs.',
    gift:'The last mile · one extra beat.'
  }
]
const name=r=>rivals[r.id].name
const price=(r,ours)=>2+(r.ours===ours?1:0)
function move(r,d,step){
  const at=Math.min(d.length,r.at+step)
  let frame=r.frame,steam=r.steam+(step===1?2:step===3?-price(r,false):0)
  for(let n=r.at+1;n<=at;n++){
    const tile=d.map[n]
    if(tile==='|'&&n<at||tile==='x'&&n===at)frame--
    if(tile==='+'&&n===at){steam+=2;frame++}
  }
  return {...r,at,steam,frame}
}
// The adversary expects an ordinary driver with no bar or inherited
// improvements. At depth zero it simply values pace and sound tackle.
function search(r,d,pos,fuel,depth){
  let best=-Infinity,step=1
  for(let pace=1;pace<=3;pace++){
    if(pace===3&&r.steam<price(r,false)||r.at+pace>d.length)continue
    const next=move(r,d,pace)
    let value=5*(next.at-pos)+Math.min(next.steam,5)*1.4+2*Math.min(next.frame,3)
    if(next.frame<=0)value-=300
    else if(depth){
      let worst=Infinity
      for(let p=1;p<=3;p++){
        if(p===3&&fuel<price(r,true))continue
        const x=Math.min(pos+p,d.length)
        const child={...next,ours:r.ours!==(next.at===x)}
        const money=fuel+(p===1?2:p===3?-price(r,true):0)
        let worth=5*(child.at-x)+(child.ours?-7:7)
        if(x===d.length||child.at===d.length)worth+=(x===d.length&&child.ours?-50:50)
        else if(depth>1)worth+=search(child,d,x,money,depth-1).best*.65
        worst=Math.min(worst,worth)
      }
      value+=worst
    }
    if(value>best){best=value;step=pace}
  }
  return {step,best}
}
function plan(s){
  const r=s.race
  r.step=search(r,s.daily,s.at,s.steam,rivals[r.id].depth).step
  s.price=price(r,true)
}
export function raceStart(c,id){
  const s=c.f.bus,v=rivals[id]
  s.daily.name=v.name;s.daily.length=v.length;s.daily.min=id===4?3:2;s.daily.beats=s.left=12
  for(const n of Object.keys(s.daily.map))if(+n>=v.length)delete s.daily.map[n]
  s.race={id,ours:false,at:0,frame:v.frame,steam:v.engine,cord:true,swaps:0}
  plan(s)
  c.log(v.open+' Catch the rival by landing together. The sign moves every time you meet. Bring it over the line on or before their finish.')
}
export function raceLine(s){
  const r=s.race
  if(!r)return ''
  if(r.frame<=0)return name(r)+' broke down. Take the sign to the finish.'
  return name(r)+' · mile '+r.at+' → '+(r.at+r.step)+' · '+r.steam+' steam · '+r.frame+' frame. '+(r.ours?'Fox on your coach.':'Fox on theirs.')+' Meet to swap. Finish with it before or alongside them. Carrier gallops cost 3.'
}
export function raceTurn(t,d){
  const prev=t.race
  if(prev.frame<=0)return ''
  const r=t.race=move(prev,d,prev.step)
  let text=rivals[r.id].driver+' to '+r.at+'.'
  if(r.frame<=0){r.ours=true;t.price=3;text+=' The axle snaps. You take the fox.'}
  else if(t.at===r.at){r.ours=!r.ours;r.swaps++;text+=r.ours?' You take the fox.':' They take the fox.'}
  if(r.frame>0&&r.at<d.length&&t.at<d.length)plan(t)
  return text
}
export function raceEnd(c,s,delivered){
  const f=c.f,r=s.race,v=rivals[r.id]
  if(!delivered||!r.ours){
    c.log((!s.frame?'Your axle gives way.':!r.ours?'The fox rides home on the other coach.':s.served.length<s.daily.min?'The stewards ask for your serving book. Too few served.':'Too late. The other house has crossed.')+' You lose the two-coin stake.')
    return
  }
  const pay=9+s.tips
  c.give('coin',pay);c.xp('guile',2);f.fans=s.team.slice()
  if(!f.signs.includes(r.id))f.signs.push(r.id)
  c.log(v.finish+' Purse and tips · '+pay+' coin.')
  if(r.id===4&&!c.done('inn:hare')){
    c.mark('hare','At the last house in the country');c.give('innReins')
    c.log('You find a pair of black leather reins on the seat. They carry the smell of a fire gone out on the far side of a hill.')
  }
}
export function raceTools(c,add){
  const f=c.f,s=f.bus,r=s.race
  const go=(k,label,hint,fn)=>add('bus'+k,label,{group:'Sign race',hours:0,hint},fn)
  if(r){
    if(r.cord&&r.step>1)go('pull','Pull the bell cord','Once, cut their next stride by one. They must run at the new pace.',()=>{
      r.step--;r.cord=false;c.log('The horses behind the other sign prick up their ears. '+raceLine(s))
    })
    if(r.ours&&!f.freed.includes(r.id))go('free','Let the fox run','End the race. Lose the stake and forgo a win. Unlock '+rivals[r.id].gift,()=>{
      f.freed.push(r.id);f.bus=null;c.log(rivals[r.id].release+' '+rivals[r.id].gift)
    })
  }
  if(s.favour)return
  for(const i of f.freed){
    const use=(label,fn)=>go('lend'+i,label,'Use your one borrowed favour this journey.',()=>{fn();s.favour=true;c.log(rivals[i].gift)})
    const m=s.mugs.find(m=>m)
    if(i===0&&m&&m.age<5)use('Stir the first mug for free',()=>m.age++)
    if(i===1)use('Wind up · +3 steam',()=>s.steam+=3)
    if(i===2)use('Lower a ridge · +2 frame',()=>s.frame+=2)
    if(i===3&&m&&m.age<4)use('Fill the sail · heat first mug to 4',()=>m.age=4)
    if(i===4)use('Find an extra beat',()=>s.left++)
  }
}
export function raceMenu(c,add,begin){
  const f=c.f
  rivals.forEach((v,i)=>{
    if(i===4&&f.signs.length<3)return
    add('busrace'+i,'Chase '+v.name+(f.signs.includes(i)?' ✓':'')+(f.freed.includes(i)?' ★':''),{
      hours:3,group:'Sign race',cost:{coin:2},hint:v.length+' miles · serve '+(i===4?3:2)+'. Meet to take the sign. Win 9 coin plus tips or release it for '+v.gift
    },()=>{begin(c,7,true);raceStart(c,i)})
  })
}

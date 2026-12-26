// Each hill remembers its newest offshoot, including across successions.
// One visiting wolf OR one joint drive per pack season, from the family rib.
export function settlePup(c,add,lands,giftName,flag,seal){
  const f=c.f,p=f.cub,parent=f.kin[p.parent]
  const open=f.hills.findIndex(h=>!h.branch)
  const i=f.guard??(open<0?0:open),h=f.hills[i],hill=lands[i][0]
  const gifts=[...new Set([parent.gift,p.lesson].filter(Boolean))]
  add('scatter','Send '+p.name+' to found a pack',{group:'At the fire',hint:'Keep playing this wolf. Sign every empty hill. '+hill+' gains kin with '+gifts.map(k=>giftName[k]).join(' and ')+'. '+(h.branch?'Replace '+h.branch.name+' there. ':'')+'Set the den elsewhere to choose another hill.'},()=>{
    for(const ground of f.hills)if(!ground.mark)ground.mark=1
    flag(c)
    const line=p.name+' of '+hill+' · born to '+f.name+' and '+parent.name+' · '+gifts.map(k=>giftName[k]).join(', ')
    if(h.branch)c.log(h.branch.name+' moves a little further up the mountain. There is a very good hollow log. The new family may have it.')
    h.branch={name:p.name,line,gifts}
    f.cub=null
    c.log(p.name+' tries to slip away in the morning. You pretend to sleep. By nightfall there is news on every wind.\n\nAt the family rib someone has left a streak of fresh blood. You lick it. A second tongue, a whole hill away, licks back. You can ask for a visit or a share of the hunt there.')
    c.mark('branch','Founded a second pack')
    seal(c,line)
  })
}

export function tree(f){
  const lines=f.hills.flatMap(h=>h.branch?[h.branch.line]:[])
  if(lines.length)lines.push(f.visit?.turn===f.turn?f.visit.text:'One answer each season. Invite a hunter or give up a hill’s marks for food.', 'The last ten marks on the rib')
  return [...lines,...f.memory].join('\n\n')
}

export function kinCalls(c,add,lands,giftName){
  const f=c.f
  if(f.visit?.turn===f.turn)return
  f.hills.forEach(({branch,mark,stock},i)=>{
    if(!branch)return
    const {name,gifts}=branch,hill=lands[i][0],group=hill
    const text=name+' runs with you until the season turns. '+gifts.map(k=>giftName[k]).join(', ')+'.'
    add('visit'+i,'Make room by the fire for '+name,{group,cost:{packMeat:1},hint:text+' Keep your usual hunting partner. A visitor can teach a pup.'},()=>{
      f.visit={turn:f.turn,name,text,gifts}
      c.log('It takes a while to recognise the large animal squeezing through the crack. Then you see what it has in its mouth. A worm, still very much alive.\n\n'+text)
    })
    const n=Math.min(mark,stock)
    add('cede'+i,'Let '+name+' hunt '+hill,{group,disabled:n?'':'Sign the hill and leave at least one trail.',hint:'Erase all '+mark+' marks. Trade '+n+' trails for '+(n*2)+' meat. Two meat for each mark with a trail.'},()=>{
      const h=f.hills[i]
      h.mark=0;h.stock-=n
      c.give('packMeat',2*n)
      f.visit={turn:f.turn,text:name+' has hunted '+hill+' for both packs this season.'}
      c.log('You scratch out your name. By evening the path is beaten flat with the passage of strange paws. Every twenty yards or so, with great exactness, someone has dropped a joint.')
    })
  })
}

export function foster(c,add,giftName,seal){
  const f=c.f,p=f.cub,v=f.visit
  if(v?.turn!==f.turn||!v.gifts||p.lesson)return
  for(const k of v.gifts)add('foster'+k,'Let '+v.name+' teach '+giftName[k],{group:'At the fire',hint:'Choose this as '+p.name+'’s hunting lesson.'},()=>{
    p.lesson=k
    c.log('It is hopeless trying to teach the young one anything while you are looking. You take a long walk. Coming back you see two tails rise at precisely the same angle.')
    seal(c,v.name+' taught '+p.name+' '+giftName[k]+'.')
  })
}

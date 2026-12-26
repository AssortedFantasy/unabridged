import {square,at,dirs,begin,optics,flip} from './optics.mjs'
import {floor} from './stage.mjs'

export const duets={
  bakery:{
    id:'bakery',name:'The End of Bread',door:'E5',limit:14,
    rows:['.....','.#.#.','..o..','.#.#.','.....'],
    goals:[
      ['C5',1,'The heel','Your thumb leaves a print in the loaf. Another thumb pushes up to meet it.','C1'],
      ['A5',1,'The crust','What comes out of the oven is a flock of little hands. They go running off on their fingers, scalding hot. Pip catches one in a towel.','A1']
    ],lace:['E3',1],origin:'E1',bars:7,
    invite:'Pip has a theory about why people in the little town have gone hungry. “How many shadows does a loaf make if you cut it in half? Try it.”',
    story:'The ovens are five streets apart, at the two ends of one long loaf. A baker bangs the peel on the lintel. “Heels and crusts together, if you please.”',
    tip:'Touch the lower end at the same time your double touches the upper. A bright double lights the whole column. Try walking west in step, then come back alone.',
    end:'You take the towel. A hand the size of a cherry waves at you. You wave back. A strange sensation, just below the wrist. Your old shadow has gone off into the town and left this one with you.'
  },
  vine:{
    id:'vine',name:'The People on the Vine',door:'A5',limit:18,
    rows:['.O...','...+.','.#/#.','.+...','...o.'],
    goals:[
      ['B4',0,'Nardo','Under the open lamp Nardo has gone quite pale. You can see the hand of cards he has pushed up his sleeve. “Don’t tell Pip. I was going to lose.”','E4'],
      ['D2',0,'Pip','Pip’s cards fall too. A hand of five noughts. Those poor boys, each trying to give the other the prize.','A2']
    ],foes:['A3','D3+'],lace:['B5',2],origin:'E5',bars:12,
    invite:'Someone has hung the schoolchildren out to ripen. Once a body and shadow have grown together they can never be apart again. Nardo and Pip have both signed the permission slip.',
    story:'Under the sun wells the children turn slowly in the heat. The process is usually voluntary. Today the crowd is full of parents holding scissors.',
    tip:'A black double casts shade in four directions, even across a fixed lamp. Make sure the two sockets face one another. No wall between.',
    end:'The boys run opposite ways. At the bottom of the hill they turn and run straight back. They pick the other children one by one. Some they carry down together.'
  },
  arch:{
    id:'arch',name:'Bridge with No River',door:'C5',limit:20,tide:3,
    rows:['.....','./O\\.','~+~+~','.\\u/.','.....'],
    goals:[
      ['A3',2,'Footing','Your boot lands on the top of a chimney. A woman in a bathing dress steps out into the air to take your fare.','A1'],
      ['E3',2,'Springer','You find Reed’s daughter fast asleep in a pile of bootlaces. She gives you the end to pull. An entire street comes down to meet you.','E1'],
      ['C1',0,'Ferry rope','The woman at the chimney has been saving the fares for an expedition. She proposes to row to the far side of a town still wet with paint.']
    ],foes:['B1+','C4'],lace:['C3',2],origin:'C1',bars:13,
    invite:'The town keeps growing. Babies born on the east bank have nowhere up here to put their feet. One has slipped right through the page and is hanging by a string.',
    story:'Seen from below the ceiling is a river of bare pink soles. Someone walks over your head with a stone in their shoe.',
    tip:'A bright double makes an extra lamp. Touch each end of the bridge when it lights that column. Leave a dark patch for the ferry rope.',
    end:'The new children come down first. Some have never fallen. They lie on their backs in the road, delighted by the weight of their own arms.'
  },
  hand:{
    id:'hand',name:'A House with Two Doors',door:'A5',limit:24,tide:4,
    rows:['..U..','./.\\.','O~#~O','.\\./.','..u..'],
    goals:[
      ['B4',1,'A bowl for each','You turn out the kitchen drawer. Five hundred spoons. Every one warm and wet.','D4'],
      ['D2',0,'A bed for each','The beds have legs. They walk all night, carrying their sleepers between homes.','B1'],
      ['A1',2,'A key for each','A locksmith takes an impression of your head. You have never seen yourself from above. You look like a small and very conscientious beetle.']
    ],foes:['E5+','B5','C2+'],lace:['D5',1],origin:'E5',bars:16,
    invite:'Your missing shadow has put down a deposit on a little house. The registrar insists it has your signature, belongs to you, is in fact you. “You’ll have to come in together if you disagree.”',
    story:'Aunt Vale gives you a dumpling for the journey. The registrar takes it off you. She draws a line down the middle with the back of a knife.',
    tip:'Return to the door with your double there for a joint home, or apart for separate homes. Your first success settles this. Both let your shadow work independently.',
    end:'The registrar very carefully cuts the dumpling in two. You each get a half. She keeps the shadow of the knife.'
  }
}

export const sequence=(path)=>path.slice(1).map((p,i)=>({'-5':'N',1:'E',5:'S','-1':'W',0:'.'})[p-path[i]]).join('')
function read(board,s){
  const path=[at(board.origin)]
  for(const ch of s.toUpperCase().replace(/\s/g,'')){
    const d='NESW.'.indexOf(ch),p=path.at(-1),q=p+[-5,1,5,-1,0][d]
    if(d<0)return 'Use N E S W and . only.'
    if(q<0||q>=25||Math.abs(p%5-q%5)>1)return 'Step '+path.length+' runs off the glass at '+square(p)+'.'
    if(path.length>board.bars)return 'Only '+board.bars+' beats fit on the strip.'
    path.push(q)
  }
  return path
}

export function instructions(board,strip){
  const preview=begin(board,{echo:strip.path,negative:strip.black})
  preview.clock=strip.path.length-1
  if(board.tide&&Math.floor(preview.clock/board.tide)%2)preview.tiles=preview.tiles.replace(/[uU]/g,t=>flip[t])
  const missing=board.goals.filter(g=>g[4]&&!strip.path.includes(at(g[4]))).map(g=>g[4])
  return [
    board.invite,
    'Rehearse a second hand on glass. It crosses even stone and water. Each beat you play, it advances one mark, then stays on the last. A bright hand shines like a lamp. A black hand cancels light along the same rays.',
    'You start '+board.door+'. Meet these pairs in any order. You need the stated light after both hands move.',
    board.goals.map(([s,k,name,,t])=>name+' · you '+s+' in '+['shade','light','crosslight'][k]+(t?' + double '+t:'')).join('\n'),
    board.tip,
    (strip.black?'Black':'Bright')+' strip · '+(strip.path.length-1)+'/'+board.bars+' beats · '+(sequence(strip.path)||'still')+'\n'+strip.path.map((p,i)=>i+' '+square(p)).join('   '),
    'Light on the last mark * with no other changes · your start @\n'+floor(preview,optics(preview).lux),
    missing.length?'Missing marks · '+missing.join(', '):''
  ].filter(Boolean).join('\n\n')
}

export function rehearsal(c,add,launch){
  const f=c.f,board=duets[f.lesson],strip=f.strips[f.lesson]
  const edit=(id,label,hint,fn)=>add(id,label,{group:'On glass',hours:0,hint},fn)
  const s=sequence(strip.path)
  if(strip.path.length<=board.bars)for(let d=0;d<5;d++){
    const path=read(board,s+'NESW.'[d])
    if(Array.isArray(path))edit('mark'+d,(dirs[d]||'Hold')+' · '+square(path.at(-1)),'Add one beat.',()=>{
      strip.path=path
      c.log('Beat '+(path.length-1)+' · '+square(path.at(-1)))
    })
  }
  if(s)edit('undo','Undo last mark','',()=>{strip.path.pop();c.log('You lick the mark off the glass.')})
  edit('invert',strip.black?'Use bright double':'Use black double','Keep the path and reverse its light.',()=>{
    strip.black=!strip.black;c.log(strip.black?'A very small thundercloud gathers over your knuckles.':'Light comes out of your nails.')
  })
  add('write','Write the whole strip',{hours:0,group:'Strip',input:{label:'N E S W · use a dot to hold still',initial:s,limit:48},hint:'Replace the route. Leave blank to clear.'},answer=>{
    const path=read(board,answer||'')
    if(typeof path==='string')c.log(path+' Kept the old route.')
    else{strip.path=path;c.log('You clip a fresh strip to the drum.')}
  })
  const missing=board.goals.filter(g=>g[4]&&!strip.path.includes(at(g[4]))).map(g=>g[4])
  add('duet','Play '+board.name,{group:'Strip',disabled:missing.length?'Add marks at '+missing.join(' and ')+'.':'',hint:'Keep this strip to edit or reuse, even if the attempt fails.'},()=>{
    f.lesson='';launch(board,{echo:strip.path.slice(),negative:strip.black})
  })
  add('file','Put the strip away',{hours:0,group:'Strip'},()=>{f.lesson='';c.log('You slip the glass into a sleeve of old newspaper.')})
}

export function lessons(c,add,old=false){
  const f=c.f
  if(!f.records.heart)return
  for(const [id,board] of Object.entries(duets)){
    if(id!=='bakery'&&!f.records.bakery)continue
    if(id==='hand'&&(!f.records.vine||!f.records.arch))continue
    const r=f.records[id]
    if(!!r!==old)continue
    add(id,'Rehearse '+board.name,{group:r?'Old duets':'Your second hand',hours:0,
      hint:r?'Best '+r.best+' beats'+(r.lace?' · lace taken':' · lace left')+(r.clean?' · unhurt':''):board.invite},()=>{
      f.lesson=id
      f.strips[id]??={path:[at(board.origin)],black:false}
      c.log('Vale lays out the ruled glass. “This hand will keep going even if you take yours away.”')
    })
  }
}


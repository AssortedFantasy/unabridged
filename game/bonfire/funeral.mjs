// First choice opens a stride to the tail place. Second changes a passive
// riding benefit. Third leaves equipment. All roads remain playable.
import {done,ways,choice,route} from './day.mjs'
import {places,line,lead,across,cancel} from './body.mjs'
const frames={
  home:['Oven','Bed','5','3','bonfireBowl','Guard +2',{guard:2}],
  road:['Gate','Bell','7','0','bonfireSaddle','Haul +2',{haul:2}],
  wild:['Loft','Well','1','6','bonfireHoof','Sight +2',{sight:2}]
}
const frame=(f,i)=>frames[choice(f,f.words[i])[1]]
const mouth=f=>frame(f,0)[2]+frame(f,2)[3]
export const legacy=f=>f.burnt&&f.out?frame(f,1)[6]:{}
const stride=f=>ways[f.words[0]][0]
export const poem=f=>f.words.map(k=>choice(f,k)[2]+'.').join('\n')
const start=['Where she came from','What she carried','What she left']
function gift(c,i,k){
  const r=frames[choice(c.f,k)[1]]
  return i===0?'A stride from the stile to '+c.place(ways[k][0]).name:
    i===1?r[5]+' while out together':c.item(r[4]).name
}
export function reason(c){
  const f=c.f
  return f.words.map((k,i)=>gift(c,i,k)).join(' · ')
}
export function scene(c){
  const f=c.f
  if(f.burnt)return 'On the stone under the new grass · '+f.name+'\n'+poem(f)
  if(f.rite)return 'Funeral procession · teeth at the '+frame(f,0)[0]+', tail at the '+frame(f,2)[1]+'.\n'+poem(f)+'\n'+reason(c)+(f.steps.length?'\nFollow the called figures.':'')
  if(f.page==='funeral')return 'One afternoon, carried to the fire. Choose three things she did, in the order she will tell them.\n\n'+poem(f)+'\n'+reason(c)+'\n\n'+(start[f.words.length]||'Ready. Call the funeral or change your mind.')
  return ''
}
// The track and slate temporarily borrow the dance path. A procession can
// interrupt either one at the stile, even halfway through placing a judge.
function finishRite(f){
  if(f.pausedFigure){
    f.path=f.pausedFigure
    delete f.pausedFigure
  }
  f.rite=false
  cancel(f)
}
function burn(c){
  const f=c.f
  finishRite(f);f.burnt=true;f.page=''
  c.move('bonfireYard')
  c.give(frame(f,2)[4])
  c.mark('burn','Made a funeral for one afternoon')
  c.mark('last'+choice(f,f.words[2])[1],'Left '+c.item(frame(f,2)[4]).name+' at Sedge')
  c.xp('heart',3)
  c.log('I, '+f.name+', having been alive a whole afternoon, declare that I was here.\n\n'+poem(f)+'\n\nIf I am not here tomorrow, somebody had better call.')
  c.log('The tail begins to burn. Much quieter than you thought. Under the skirt the bodies come away in twos and threes, crying, breathless, looking for their shoes. You hold your end until the very last moment. Nobody has to tell you when.')
  c.log('In the morning you come upon two girls in a ditch with a length of black stuff. They have their heads down. “Who’s dead?” you ask them.\n\n“Nobody. We’re mending her.”\n\nFrom the bit of cloth across their knees, very faintly, as if she were speaking from the foot of the hill —\n\n“WELL? ARE YOU COMING?”')
  c.log(reason(c)+'. You can still dance, change her gifts and see every other afternoon.')
}
export function funeral(c,add){
  const f=c.f,z={hours:0},p=f.path
  if(f.burnt){
    const dest=stride(f)
    add('stride','Stride to '+c.place(dest).name,{hint:'Ride there from the stile. Start a fresh trail.'},()=>{
      f.out=true; f.trail=[]
      c.move(dest);c.log('The cloth goes up like a sail. One great step and the first line on the stone comes true again.')
    })
    return
  }
  if(f.rite){
    const pair=mouth(f)
    if(across(p)===pair)add('burn','Let the skirt catch fire',{hint:'Permanent. '+reason(c)+'.'},()=>burn(c))
    else add('lead','Call the funeral figures',z,()=>{
      f.steps=lead(p,pair)
      c.log('“Slowly now.” The women begin to sing the words you have chosen for her.')
    })
    add('leaveRite','Put off the funeral',z,()=>{
      finishRite(f);c.move('bonfireYard');c.log('You put down the box. She sits with you in the grass.')
    })
    return
  }
  if(done(f).length<3)return
  if(f.page==='funeral'){
    const i=f.words.length
    if(i<3){
      for(const k of done(f))if(!f.words.includes(k)){
        add('word'+k,choice(f,k)[2],{hours:0,group:choice(f,k)[1]+' memory',hint:route(c,k)+' · '+gift(c,i,k)},()=>{
          f.words.push(k)
          c.log(start[i]+'.\n'+choice(f,k)[2]+'.')
        })
      }
    }else add('process','Take her to the fire',{hours:0,hint:'One last figure. All gifts stay provisional until the burning.'},()=>{
      const paused=f.race||f.chalk
      if(paused){
        f.pausedFigure=f.path
        f.path=paused.before
      }
      f.page='';f.rite=true; f.out=false; f.trail=[];cancel(f);c.move('bonfireMare')
      c.log('You put the afternoon into a long wooden box. It weighs surprisingly little. Room enough at the foot for the things she would have liked to do.')
    })
    if(i)add('back','Take back the last line',z,()=>{f.words.pop();c.log('You rub the chalk smooth.')})
    add('laterBook','Put down the stone',z,()=>{f.page='';c.log('The mason puts his tools away.')})
    return
  }
  add('funeral','Write her funeral words',{hours:0,hint:'Preserve three memories. This will not end your time together.'},()=>{
    f.page='funeral';c.log('“When it’s over I want you to put the things I did somewhere they’ll stay done.” She pushes the chalk towards you with her nose.')
  })
}

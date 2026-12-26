import {stock,cardOf,teamName,base,describe,call,titles,founding} from './herd.mjs'

export const first=()=>({
  team:[...founding],owned:[...founding],page:'',seat:0,guide:'lone',drive:null,book:{},hard:{},
  youth:null,parents:[],line:'',passage:'',after:'',talked:[],places:{},rise:false
})
export const rangeGoods={
  wrathYoke:{name:'The ox under the stars',desc:'My calf wears a yoke made of the space between stars. Its two calls and birthplace shape my riding gifts. Visit the Upper Fire to change them.',slot:'mount',tags:'animal mount magic',traits:{speed:2,haul:3}},
  wrathEmber:{name:'A cattle bell full of wishes',desc:'It never rings except in a sleeping house. Take to Mother Dight’s Rookery near Stillwater.',slot:'tool',tags:'bell magic brass',traits:{wild:1,heart:1}},
  wrathReed:{name:'Fence post of morning',desc:'The last fence in heaven. Hold to lift a gate off its hinges.',slot:'hand',tags:'wood weapon staff',traits:{might:4,craft:2}},
  wrathCowl:{name:'Wolfskin of the night',desc:'Inside it a cub sleeps with its tongue over one tooth.',slot:'head',tags:'fur garment magic',traits:{warmth:4,guard:2,stealth:2}},
  wrathGold:{name:'A sun for each shoulder',desc:'Morning and evening, scarcely on speaking terms.',slot:'body',tags:'light magic gold',traits:{fire:4,vigor:8,heart:2}},
  wrathStar:{name:'A piece of the dark',desc:'Enough to feed all the wolves there ever were.',slot:'offhand',tags:'magic jewel',traits:{lore:2,luck:3,spirit:3}}
}
export const stars={
  plain:['The high plain','No extra stroke.',{}],
  mine:['Copper Delve','+5 Horn.',{might:4,dig:2}],
  coast:['Shingle Bay','+5 Pace. Bring the beast just ahead of the calf at the back to the front.',{sail:4,rain:2}],
  sky:['The Blue Stair','Every stroke a stampede.',{speed:3,sight:3}],
  inn:['The Fox and Firkin','+4 Hide and milk.',{warmth:4,guard:2}],
  still:['Mother Dight’s Rookery','+2 Pace and Horn, +4 more on a repeated call.',{guile:2,stealth:3}]
}
const learned=(c,k)=>k==='plain'||c.f.opened.includes(k)||k==='still'&&c.done('curse:word')
// The two faces inherit their calls even if the chosen breeders are retired.
const lineTrait=['blade','wild','heart']
export function riding(h){
  const y=h.youth
  if(!y)return {}
  let t={...stars[y.star][2]}
  for(const [k,i] of y.parents){
    const key=lineTrait[stock[k].moves[i].t]
    t[key]=(t[key]||0)+1
  }
  return t
}
const gifts=t=>Object.entries(t).map(([k,n])=>'+'+n+' '+k).join(', ')
const show=(h,k)=>k==='dawn'?[h.youth.name,stars[h.youth.star][1],...[0,1].map(i=>base(cardOf(k,i,h))),gifts(riding(h))].join('\n'):describe(k)
const team=h=>h.team.map((k,i)=>(i+1)+' '+teamName(k,h)).join(' · ')
const newborn=h=>h.team.slice(0,2).includes('dawn')
const why=h=>newborn(h)?'The calf cannot be its own parent. Put two other beasts in the first two places.':''
export function herdScene(c){
  const h=c.f.herd
  if(h.page==='rear'){
    if(h.parents.length===2)return 'The calf will have '+h.parents.map(([k,n])=>stock[k].moves[n].name).join(' and ')+'. Choose its birthplace. The four doors in the country below open when I look through their fires after the war.'
    const k=h.team[h.parents.length]
    return 'Choose a stroke to inherit from '+teamName(k,h)+'. I take one each from the first two adults in the line. The calf will remember only this pair of strokes. I can draw a new one later.'
  }
  if(h.page==='seat')return team(h)+'\n\nReplace number '+(h.seat+1)+' or swap two members of the line.'
  if(h.page==='help')return 'I may take one voice or trophy of the old war. One use per journey. My stroke from the killing of Doru travels with me regardless.'
  return team(h)+'\n\nThe front three may act. Each stroke sends its beast to the rear. Swap a pair to arrange their opening strokes. The line comes back in this order after every journey.'
}
const zero={hours:0,group:'The cattle of the sun'}
export function roster(c,add){
  const h=c.f.herd
  const page=(key,line)=>{h.page=key;c.log(line)}
  if(h.page==='team'){
    for(const [i,k] of h.team.entries()){
      add('seat'+i,'Change '+(i+1)+' · '+teamName(k,h),{...zero,hint:[0,1].map(n=>base(cardOf(k,n,h))).join(' / ')},()=>{
        h.seat=i;page('seat',show(h,k))
      })
    }
    if(h.book.rise)add('raise','Draw a calf in the stars',{...zero,disabled:why(h),hint:'Choose any stroke from each of the first two beasts. Replaces an earlier calf.'},()=>{
      h.parents=[];page('rear','With a coal in either hand I reach up to draw the animal that will come dancing into the world tomorrow.')
    })
  }else if(h.page==='seat'){
    for(const [i,k] of h.owned.entries())if(k!==h.team[h.seat]){
      const j=h.team.indexOf(k)
      add('fill'+k,(j<0?'Bring in ':'Swap with '+(j+1)+' · ')+teamName(k,h),{hours:0,group:'Herd '+(1+Math.floor(i/6)),hint:[0,1].map(n=>base(cardOf(k,n,h))).join(' / ')},()=>{
        if(j>=0)h.team[j]=h.team[h.seat]
        h.team[h.seat]=k;page('team',show(h,k))
      })
    }
  }else if(h.page==='help'){
    const choices=c.f.ash?['ash','lone']:['lone',...c.f.rescued]
    if(c.f.ash&&c.has('wrShard')&&c.done('wrath:world'))choices.push('pane')
    if(c.done('curse:above'))choices.push('house')
    for(const k of choices){
      const [name,hint,text]=titles[k]
      add('guide'+k,name,{...zero,hint},()=>{h.guide=k;page('','I remember how it was in the struggle.\n\n'+text)})
    }
  }else if(h.page==='rear'){
    if(h.parents.length<2){
      const id=h.team[h.parents.length]
      for(const [n,m] of stock[id].moves.entries())add('inherit'+n,m.name,{...zero,hint:base(m)},()=>{
        h.parents.push([id,n]);c.log('A stroke of white fire. '+m.name+'.')
      })
    }else{
      for(const [k,[name,effect,t]] of Object.entries(stars)){
        if(!learned(c,k))continue
        add('born'+k,'Born at '+name,{...zero,hint:effect+' '+gifts(t)+' · Each Iron gives Blade, Salt gives Wild and Breath gives Heart on the mount. Replaces the last calf.',input:{label:'Name this calf',initial:'Bright Brow',limit:26}},answer=>{
          h.youth={name:answer||'Bright Brow',star:k,parents:h.parents}
          h.parents=[]
          if(!h.owned.includes('dawn'))h.owned.push('dawn')
          const i=h.team.indexOf('dawn')
          if(i>=0)h.team.splice(i,1)
          h.team=['dawn',...h.team].slice(0,5)
          if(!c.has('wrathYoke'))c.give('wrathYoke')
          if(c.mark('calf','Drew a calf in heaven'))c.xp('wild',3)
          page('team','I put in the last little stroke under the chin and the sky snorts in my face. Meet '+h.youth.name+'.\n\n'+show(h,'dawn')+'\n\nWear the ox under the stars to ride with these gifts.')
        })
      }
    }
  }
  add('upfield',h.page==='seat'||h.page==='rear'?'Back to the line':'Return to the Upper Fire',zero,()=>{
    h.parents=[];page(h.page==='seat'||h.page==='rear'?'team':'','I drop the rope over the gate.')
  })
}
export function arrange(c,add){
  const h=c.f.herd
  add('herd','Arrange the herd',{...zero,hint:team(h)},()=>{h.page='team';c.log('I call them up one at a time. They come shoulder to shoulder.')})
  add('voices','Choose a companion or trophy',{...zero,hint:'Now · '+titles[h.guide][0]},()=>{
    h.page='help';c.log(c.f.ash?'I can call no living soul out of the ashes.':'When I call, a window opens in the little square of light far below.')
  })
}


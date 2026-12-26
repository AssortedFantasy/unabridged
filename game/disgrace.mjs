// Character overlay. No new places. The fifty-five prop IDs disX<place>
// are portable, used by the roll as well as the exchanges here. Victims
// remember an earlier calling. Access follows current job OR the cell past.
// Milestones :past, :vole, :paper, :velvet, :house, :beast, :plant, :all,
// :circuit and one wedding ending :marry / :drop / :take / :double / :fail.
// :admit (before payment), :accuse and :recant follow the planted prizes.
// Each swaps entry keeps its own outcome. Lua notices paid accusations.
// f.q holds the case of voices. :choir after two bills, :laundry and :clean
// are available to Long Laundry, :print / :names / :abolish record the press.
import {choir,choirScene,choirNote} from './disgrace/choir.mjs'
import {items,init,clerk,active,job,title,target,taste,rank,owner,prop,id,act,menu,page,alias,hand,pen} from './disgrace/common.mjs'
import {remember,tricks,papers,reaction} from './disgrace/clerk.mjs'
import {exchanges,gossip,palms,fenceScene} from './disgrace/palm.mjs'
import {company,companyScene,fail,aftermath} from './disgrace/factor.mjs'
import {beasts,feed,manifest,infestation} from './disgrace/salt.mjs'
import {opening,seek,courtship,feast,feastScene} from './disgrace/vole.mjs'
import tests from './disgrace/tests.mjs'
const story=f=>{
  if(f.ending)return ''
  if(f.vow){
    if(f.course)return 'Return to the wedding at Lorn.'
    if(f.lie)return 'The lie is ready. Join the feast at the Free City of Lorn. Extras at the market, Hartwood and Shingle Bay.'
    return 'Valentine needs an evil motive. See him on the green. His bride takes better offers at Orr Ferry.'
  }
  return f.heard?'The stranger with the black carnation wants a word.':''
}
function note(c){
  const f=c.f,k=c.at,r=job(c)
  const read=clerk(c)?'The old training · '+taste(k)+'. ':''
  const sight={cell:'A letter in the right hand would go a long way.',palm:'The shape of the '+prop(k).toLowerCase()+' shows through the lining.',barter:'Read the buyer before you choose a prospectus.',salt:'A hungry animal of size '+rank(k)+' could work here with the right appetite.'}
  return [owner(k)+' · '+title[r]+(f.alias?' · '+f.alias:''),target(c)[1]+' '+target(c)[2],read+(f.taken[k]?'Already parted with the '+prop(k).toLowerCase()+'.':sight[r])+(f.angle[k]?' You have an opening here.':''),
    story(f),f.issue?f.issue.pot+' coin in the company · '+(f.issue.until-c.hour)+'h before collapse.':''].filter(Boolean).join('\n\n')
}
function scene(c){
  if(!active(c)||!target(c)||!c.f.page)return
  return choirScene(c)||companyScene(c)||palms(c)||fenceScene(c)||manifest(c)||feastScene(c)||note(c)
}
function options(c,add){
  const f=c.f,k=c.at,r=job(c)
  const action=act(c,add,'Your name')
  if(!f.alias)action('alias','Introduce yourself under a better name','Use it in company and on the common roll.',name=>{
    f.alias=name||'Viscount Badger'
    c.log('“I thought it might be you, '+f.alias+'.” A bold lie on the part of '+owner(k)+'. You like them better already.')
  },{hours:0,input:{label:'A likely name',initial:'Viscount Badger',limit:38}})
  if(!f.taken[k]&&!f.angle[k]){
    action('study','Find out what the mark wants','Learn the vice. Easier schemes here. Also useful without a particular calling.',()=>{
      f.angle[k]=true;c.xp('lore')
      c.log('One doesn’t have to listen to the whole sentence. In this case, '+taste(k)+'.')
    },{hours:pen(c)>=3?1:2})
  }
  if(f.vow&&!f.ending&&k!=='green'&&k!=='quay'&&k!=='free'&&!f.post.includes(k)){
    if(f.disgrace&&f.alias&&f.shame>0&&!f.used['card'+k])action('card','Leave a bill with the doorman','Your name is good for a meal. Once here.',()=>{
      f.used['card'+k]=true;c.give('bread');c.log('“Charge it to '+alias(c)+'.” The old man puts an extra loaf on the tray to feed the imaginary company.')
    })
  }
}

function actions(c,add){
  if(!active(c)||!target(c))return
  const f=c.f,k=c.at
  if(!f.page){
    const title=f.heard&&!f.vow?'Call over the man in the coat':f.course&&!f.ending&&k==='free'?'Find the wedding party':f.taken[k]?'Look in on '+owner(k):'Take the measure of '+owner(k)
    menu(c,add,'here',title,job(c)==='cell'?'Your old clerk’s eye spots a useful weakness.':target(c)[1])
    return
  }
  if(f.page==='here'){
    seek(c,add);remember(c,add);courtship(c,add);tricks(c,add)
    papers(c,add);aftermath(c,add);infestation(c,add)
  }
  choir(c,add);exchanges(c,add);company(c,add);beasts(c,add);feast(c,add)
  if(f.page==='here')options(c,add)
  else menu(c,add,'here','Other opportunities','','Close')
  add('close','Walk away',{hours:0,group:'Close'},()=>{
    f.page='';c.log('An easy smile and away.')
  })
}
function journal(c){
  const f=c.f
  if(!active(c)||!f.started&&!f.heard)return
  return [story(f),gossip(f,c),choirNote(c),f.issue?'Sham company · '+f.issue.pot+' coin at risk for '+(f.issue.until-c.hour)+'h. Open the subscription list under Good company.':'',
    f.cargo.length?'Live cargo · '+f.cargo.length+'. Unwrap the goods under Good company.':''].filter(Boolean).join(' ')||undefined
}
function after(c,a,prev){
  fail(c)
  if(!active(c)){if(c.f.page)c.f.page='';return}
  const f=c.f
  if(f.page&&(prev.at!==c.at||prev.flags.path?.job!==c.job))f.page=''
  if(f.used['bug'+prev.at]&&prev.at!==c.at)f.used['road'+prev.at]=true
  if(a.id==='disgrace:openhere')f.started=true
  if(target(c))opening(c,a)
  reaction(c,a,prev);feed(c,a,prev)
}
export default {
  id:'disgrace',title:'Good company for a rogue',items,init,actions,scene,journal,after,tests,needs:['path','confession'],
  guide:{at:'inn',text:'Choose a clerk in disgrace, or work as a cutpurse, factor or smuggler. Look again at the people around you.'},
  defeat(c){c.f.page=''}
}

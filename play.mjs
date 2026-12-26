#!/usr/bin/env node
import {parseArgs} from 'node:util'
import {createInterface} from 'node:readline'
import {createGame} from './engine.mjs'
import {remember} from './catalog.mjs'
import {openSlot,slotName,slots} from './cli/storage.mjs'
import {character,changes,display,format,header,menuChanges,numbered,offRoadHint,options,panel,recent,roads} from './cli/view.mjs'

const help=`node play.mjs [--slot NAME] [command or action IDs]
  (no arguments) / look          Read the scene and local options
  1                              Take a numbered choice from the current turn
  go:green go:market buy:wood    Batch action IDs, stopping at the first failure
  "profile:name=Kitt Vale"       Answer an input action (quote spaces)
  actions [words] | scene        Search current options or read without choices
  status | character             Health, weather, skills, profile and equipment
  training | gear | identity     Character actions
  pack | journal | deeds | log   Inspect possessions, leads and past events
  note [words]                   Read your notes or append a line
  map [place] | walk PLACE       Find a public route or walk it
  guide [words] | wiki [topic]   Browse adventures or read a player article
  guide + | guide +key --full    Follow recent stories or a specific connection
  slots | save NAME | load NAME  Copy a checkpoint or load into this slot
  undo [N]                       Rewind previous actions (up to 40)
  --repl                         Stay in the game. Type --page 2 for the
                                 next page of a list, or quit to exit.

Default slot: main. A missing --slot starts fresh. Autosaved in .unabridged/.
Filters ignore case. Use --changes (only changed choices after moves, use IDs),
--page N, --limit N, --brief (omit hints), --full
(show intermediate scenes in a batch), --spoilers
(open wiki solutions), --replace (overwrite checkpoint), --turn N (stale guard).
Use do ID to play a verb that is also a command. See CLI.md for examples.`
const dataCommands=['look','scene','actions','status','character','gear','training','identity','pack','journal','deeds','log','guide','wiki','map']
function parse(args, interactive=false) {
  let result
  try {
    result=parseArgs({args,allowPositionals:true,options:{
      slot:{type:'string'},turn:{type:'string'},brief:{type:'boolean',short:'b'},full:{type:'boolean'},changes:{type:'boolean'},
      help:{type:'boolean',short:'h'},page:{type:'string',short:'p'},limit:{type:'string'},
      spoilers:{type:'boolean'},replace:{type:'boolean'},repl:{type:'boolean',short:'i'}
    }})
  }catch{throw Error('Unknown or incomplete flag. Use help.')}
  const {values:v,positionals:words}=result
  if(interactive&&(v.slot||v.repl)) throw Error('Choose a slot when launching the REPL.')
  for(const k of ['page','limit','turn']) if(v[k]!==undefined) {
    const n=Number(v[k])
    if(!Number.isSafeInteger(n)||n<(k==='turn'?0:1)) throw Error('Invalid --'+k+'.')
    v[k]=n
  }
  if(v.help) return {words:['help'],opt:v}
  return {words,opt:v}
}
function destination(game,s,q) {
  const paths=roads(game,s)
  if(paths.has(q)) return paths.get(q)
  const word=q.toLowerCase()
  const hits=[...paths].filter(([id])=>id.toLowerCase()===word||game.places[id].name.toLowerCase()===word)
  if(!hits.length&&!paths.has('inn')) throw Error(offRoadHint)
  if(hits.length!==1) throw Error('Use map [words] for reachable destinations. Then walk PLACE using a listed ID.')
  return hits[0][1]
}
function actionFor(game,view,word) {
  const list=numbered(view)
  // Match a whole ID first, including any punctuation in generated IDs.
  let action=list.find(a=>a.id===word),answer
  if(!action) {
    const sep=word.indexOf('=')
    const key=sep<0?word:word.slice(0,sep)
    if(sep>=0) answer=word.slice(sep+1)
    action=/^\d+$/.test(key)?list[Number(key)-1]:list.find(a=>a.id===key)
  }
  if(!action) throw Error('No such choice here: '+word)
  if(action.disabled) throw Error(action.label+' — '+action.disabled)
  if(action.input) {
    if(answer===undefined) throw Error(format(game,action)+'\nSupply "'+action.id+'=your answer".')
    if(answer.length>action.input.limit) throw Error('Answer exceeds '+action.input.limit+' characters.')
  } else if(answer!==undefined) throw Error(action.id+' does not take an answer.')
  return {action,answer}
}
function act(game,before,action,answer) {
  try {
    const next=game.act(before,action.id,answer)
    const start=next.log.findIndex(l=>l.turn>before.turns)
    next.last={start:start<0?next.log.length:start,delta:changes(game,before,next),action:action.id}
    remember(before,next,action)
    return {next,view:game.view(next)}
  } catch {
    throw Error('The game could not complete '+action.id+'. That step was not saved.')
  }
}
function perform(game,slot,view,opt,moves,walking) {
  const steps=[],output=[],slotStart=slot.state.turns
  const startingView=view,startAt=slot.state.at
  let s=slot.state,last,stop='',showDescription=false,group,previous=[],travelled=false,news=''
  for(let i=0;i<moves.length;i++) {
    try {
      const {action,answer}=actionFor(game,view,moves[i])
      const {next,view:updated}=act(game,s,action,answer)
      const moved=s.at!==next.at
      travelled ||= moved
      // Some adventures use one map location for many rooms or stations.
      const changedRoom=!moved&&view.desc!==updated.desc
      output.push(...previous)
      previous=opt.full?[updated.desc,...updated.scene]:
        !opt.brief&&(changedRoom||moved&&!s.seen[next.at])?[updated.desc]:[]
      const travelTag=moved?' → '+updated.name:''
      const heading=moves.length>1?'['+(i+1)+'] ':''
      output.push(heading+(moved&&action.group==='Travel'?updated.name:action.label+travelTag))
      news=recent(next)
      if(news) output.push(news)
      const hurt=next.hp<s.hp
      const rerouted=action.id.startsWith('go:')&&next.at!==action.id.slice(3)
      last=action;showDescription=moved||changedRoom;group=panel(action)
      view=updated;s=next
      steps.push(game.save(next))
      if(steps.length>41)steps.shift()
      if(i+1<moves.length&&(rerouted||walking&&hurt)) {
        stop='Travel interrupted. Check the scene before continuing.'
        break
      }
    } catch(e) {
      stop='Stopped at '+(i+1)+'/'+moves.length+'. '+e.message
      break
    }
  }
  slot.commit(s,steps)
  if(stop)output.push(stop+'\n'+(s.turns-slotStart)+' completed. Resume here or undo.')
  const prior=opt.changes&&!group&&!stop&&!opt.full&&
    (opt.menus.get(s.at)??(startAt===s.at?startingView:null))
  output.push(header(game,s,slot))
  if((showDescription||!last)&&view.desc!==prior?.desc)output.push(view.desc)
  // Keep the short menu on a return trip, but restore the position in an
  // unfinished game, even when it hasn't advanced while we were away.
  if(!prior||travelled||view.scene.join('\n')!==prior.scene.join('\n')) {
    // A fresh report may also be pinned to the scene. In a short turn
    // suppress only complete paragraphs already printed by the last action.
    const shown=prior&&news?'\n'+news+'\n':null
    for(const text of view.scene)
      output.push(shown?text.split('\n\n').filter(p=>!shown.includes('\n'+p+'\n')).join('\n\n'):text)
  }
  const localOpt={...opt,page:1}
  if(group&&!stop)output.push(character(game,s,view,group,localOpt),'look · local choices')
  else {
    output.push(prior?menuChanges(game,prior,view,localOpt):options(game,view,localOpt))
    if(opt.changes)opt.menus.set(s.at,view)
  }
  return {text:output.filter(Boolean).join('\n'),failed:!!stop,listing:[group&&!stop?group:'look']}
}
function run(game,slot,words,opt) {
  const [cmd='look',...args]=words,q=args.join(' ').trim()
  if(cmd==='help')return {text:help}
  if(cmd==='slots')return {text:slots().join(' · ')||'No slots.'}
  if(opt.turn!==undefined&&opt.turn!==slot.state.turns) throw Error('Position changed. Run look to check turn '+slot.state.turns+'.')
  if(['load','save','undo'].includes(cmd)) {
    if(cmd==='save'||cmd==='load') {
      if(args.length!==1)throw Error('Use '+cmd+' NAME.')
      const name=slotName(q)
      if(cmd==='save') {
        slot.copy(name,opt.replace)
        return {text:'Saved '+name+'. Playing '+slot.name+'.'}
      }
      slot.load(name)
    }else slot.undo(args.length?Number(q):1)
    opt.menus.clear()
    const view=game.view(slot.state)
    return {text:display(game,slot,view,'look',opt)}
  }
  const view=game.view(slot.state)
  if(cmd==='look'&&opt.changes)opt.menus.set(slot.state.at,view)
  if(dataCommands.includes(cmd)) return {text:display(game,slot,view,cmd,opt,q)}
  if(cmd==='note') {
    const notes=slot.state.identity?.note
    if(!q)return {text:notes||'No personal notes. Use note followed by a message.'}
    const edit=view.actions.find(a=>a.id==='profile:note')
    if(!edit)throw Error('Open identity and return to the journal choices before writing a note.')
    const value=notes?notes+'\n'+q:q
    if(value.length>edit.input.limit)
      throw Error('Notes exceed '+edit.input.limit+' characters. Use "profile:note=..." to replace them.')
    return perform(game,slot,view,opt,[edit.id+'='+value],false)
  }
  if(cmd==='walk') {
    const path=destination(game,slot.state,q)
    if(!path.length)return {text:'You are already here.'}
    return perform(game,slot,view,opt,path.map(k=>'go:'+k),true)
  }
  const moves=cmd==='do'||cmd==='batch'?args:words
  if(!moves.length)throw Error('Supply at least one choice.')
  return perform(game,slot,view,opt,moves,false)
}
function wordsFor(line) {
  const words=[]
  let current='',quote=''
  for(const ch of line.trim()) {
    if(quote) {
      if(ch===quote) quote=''
      else current+=ch
    } else if(ch==='"'||ch==="'"&&!current) quote=ch
    else if(/\s/.test(ch)) {
      if(current) words.push(current)
      current=''
    } else current+=ch
  }
  if(quote) throw Error('Unclosed quote.')
  if(current)words.push(current)
  return words
}
function print(text) {
  // Player-supplied labels and notes must not be terminal commands.
  console.log(text.replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f]/g,''))
}
async function main() {
  const {opt,words}=parse(process.argv.slice(2))
  if(words[0]==='help')return print(help)
  if(words[0]==='slots')return print(slots().join(' · ')||'No slots.')
  const name=slotName(opt.slot??'main')
  let game
  try {
    const {default:modules}=await import('./world.mjs')
    game=createGame(modules)
  } catch {throw Error('The world could not be loaded. Check the game installation. Your saves have not changed.')}
  const slot=openSlot(game,name)
  const menus=new Map()
  let listing=['look'],filters={}
  function command(words,options) {
    // A bare page flag follows the displayed list. Never replay a walk,
    // checkpoint load, undo or other action while browsing.
    if(!words.length&&options.page!==undefined) {
      words=listing
      options={...filters,...options}
    }
    options={page:1,brief:opt.brief,limit:opt.limit,full:opt.full,changes:opt.changes,...options,menus}
    const result=run(game,slot,words,options)
    listing=result.listing??(dataCommands.includes(words[0])?words:['look'])
    const {brief,full,limit,spoilers}=options
    filters={brief,full,limit,spoilers}
    print(result.text)
    if(result.failed&&!opt.repl)process.exitCode=1
  }
  command(words,opt)
  if(!opt.repl)return
  const terminal=process.stdin.isTTY&&process.stdout.isTTY
  const reader=createInterface({input:process.stdin,output:process.stdout,terminal:!!terminal,prompt:'> '})
  if(terminal) reader.prompt()
  for await(const line of reader) {
    if(['quit','exit'].includes(line.trim())) break
    try {
      const parsed=parse(wordsFor(line),true)
      command(parsed.words,parsed.opt)
    } catch(e) {print(e.message)}
    if(terminal) reader.prompt()
  }
}
main().catch(e=>{print(e.message);process.exitCode=1})

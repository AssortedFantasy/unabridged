// Compile terse, line-oriented stories to ordinary world modules. No eval.
// Each verb is a count and (once taken) a flag. Compiled parts stay off the save.
const split = line => line.trim().split(/\s+/).filter(Boolean)
const units = token => {
  const [k,n='1'] = token.split(':')
  if (!/^\w+$/.test(k) || !/^\d+$/.test(n)) throw Error('Bad quantity '+token)
  return [k,Number(n)]
}
function condition(x) {
  if (x==='day') return c=>c.time>=6 && c.time<18
  if (x==='night') return c=>c.time<6 || c.time>=18
  if (x.startsWith('!')) { const check=condition(x.slice(1)); return c=>!check(c) }
  if (x.startsWith('#')) return c=>c.done(x.slice(1))
  if (x.startsWith('+')) { const [k,n]=units(x.slice(1)); return c=>c.has(k,n) }
  if (x.startsWith('~')) { const [k,n]=units(x.slice(1)); return c=>c.rank(k)>=n }
  if (x.startsWith('@')) return c=>c.at===x.slice(1)
  const [k,n]=units(x)
  return c=>(c.f[k]||0)>=n
}
function conditions(tokens) {
  const checks=tokens.map(x=>x.split('/').map(condition))
  return c=>checks.every(or=>or.some(test=>test(c)))
}
export function story(id,title,script,extra={}) {
  const places={}, items={}, routes={}, scenes=[], notes=[], tests=[], flags=new Set()
  let group=title, at='', line
  try {
    for (line of script.split('\n')) {
      line=line.trim()
      if (!line || line.startsWith('//')) continue
      const [code,label,result,hint,mark]=line.split('|').map(x=>x.trim().replaceAll('\\n','\n'))
      const [first,...args]=split(code)
      const key=first.slice(1)
      switch (first[0]) {
        case '@': at=key; group=label||title; break
        case '+': items[key]={name:label,desc:result}; break
        case '>': places[key]={name:label,links:args,desc:result}; break
        case '?': notes.push([conditions(args),label]); break
        case ':': scenes.push([conditions(['@'+at,...args]),label]); break
        case '%': {
          tests.push({name:label||key,steps:args.map(x=>x.startsWith('@')?'go:'+x.slice(1):
            x.includes(':')||x==='rest'||x==='wait'?x:id+':'+x),check:conditions(split(result||key))})
          break
        }
        default: {
          const repeat=first.endsWith('*'), verb=repeat?first.slice(0,-1):first
          if(!at || !label || !result || flags.has(verb)) throw Error('Missing location/text or duplicate verb')
          flags.add(verb)
          const cost={}, guards=[], effects=[]
          let hours=1
          for (const x of args) {
            if (/^\d+h$/.test(x)) { hours=Number(x.slice(0,-1)); continue }
            const op=x[0], value=x.slice(1)
            if (op==='&') guards.push(value)
            else if (op==='-') { const [k,n]=units(value); cost[k]=n }
            else if (op==='>') effects.push(c=>c.move(value))
            else if (op==='=') { const [k,n]=units(value); effects.push(c=>{c.f[k]=(c.f[k]||0)+n}) }
            else if (op==='^') effects.push(c=>{delete c.f[value]})
            else if (op==='+' || op==='~') {
              const [k,n]=units(value)
              effects.push(c=>op==='~'?c.xp(k,n):k==='hurt'?c.hurt(n):k==='heal'?c.heal(n):c.give(k,n))
            } else guards.push(x)
          }
          if (!repeat) guards.push('!'+verb)
          const show=conditions(guards)
          const options={group,hint,hours,cost}
          ;(routes[at]??=[]).push((c,add)=>{
            if(show(c)) add(verb,label,options,()=>{
              c.f[verb]=(c.f[verb]||0)+1
              c.log(result)
              effects.forEach(fn=>fn(c))
              if(mark) c.mark(verb,mark)
            })
          })
        }
      }
    }
  } catch (e) {throw Error(id+' '+e.message+' in '+line)}
  return {
    id,title,items,places,tests,...extra,
    actions(c,add){ for(const fn of routes[c.at]||[]) fn(c,add); extra.actions?.(c,add) },
    scene(c){ return [...scenes.filter(([show])=>show(c)).map(([,s])=>s),extra.scene?.(c)].filter(Boolean).join('\n\n') },
    journal(c){ return extra.journal?.(c) || notes.find(([show])=>show(c))?.[1] }
  }
}

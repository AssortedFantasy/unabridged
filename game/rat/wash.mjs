import { wards, foes, fixtures } from './streets.mjs'

export const around = n => (n + 12) % 12
export const dial = n => n || 12
export const exits = (r, n) => [around(n + 1), around(n - 1), r.rooms[n].pipe].filter(x => x !== null)
export const keeper = r => wards[r.ward].boss
export const beats = r => 4 - r.turn % 4
export const guarded = room => !!room.foe && !room.foe.snare && room.pool !== 'soap'
export const plated = key => ['claw','bone','chain','lock','press'].includes(key)
export const enemy = key => ({ key, hp:foes[key][1], armour:plated(key), snare:0, ready:false })
export const gear = {
  spark:['Flint','Strike for 3. Rain, whey and suds carry a 5-point bolt through every linked wet street. Grease catches fire.'],
  silk:['Silk','Bind a guard for three beats. Silenced guards let you work. Keepers still mind their seals.'],
  pin:['Pin','Pierces armour for 4. Opens a locked nut quietly.'],
  crumb:['Seed cake','Eat for 3 wax or offer to a common guard to send it home.'],
  bomb:['Glass pea','Explodes for 6 here and 2 on linked streets, including your own. Breaks armour and nuts.'],
  rain:['Rain','Carries sparks. Douses fire.'],
  grease:['Grease','Flint sets fire to the whole connected slick. Mix with bite for soap.'],
  milk:['Milk','Mends 3 wax when you drink it.'],
  bite:['Bite','Strips armour, opens nuts and costs everyone here 2 wax each beat.'],
  ink:['Ink','Hides you from most attacks. With rain, makes one wash of smoke.'],
  fire:['Fire','Burns everyone here for 3 each beat. Spreads through linked grease. Any bottle quenches it.'],
  whey:['Whey','Rain and milk. Conducts. Drink for 2 wax and 2 beats.'],
  suds:['Suds','Rain and bite. Conducts. A ride straight to the surface with all your goods.'],
  soap:['Soap','Grease and bite. An attacker slips on it. A quiet place to work.'],
  curds:['Curds','Milk and bite. Sticks to the street and gives you a free pin on harvest.'],
  smoke:['Smoke','Rain and ink. Hides the whole ring until the wash, even from bats.'],
  pitch:['Pitch','Ink and grease. Holds fast through a wash, blinding as ink. Highly flammable.'],
  butter:['Butter','Milk and grease. Drink for 4 wax or light with a spark.'],
  ghost:['Ghost ink','Milk and ink. Step into it and step out on the opposite side of the dial.'],
  spit:['Dragon spit','Bite and ink. A flint lights the mixture like a glass pea.'],
  raft:['Raft','Rain and grease. Ride it up to three streets along the current.'],
}
const recipes = {
  'milk rain':'whey', 'bite rain':'suds', 'bite grease':'soap', 'bite milk':'curds',
  'ink rain':'smoke', 'grease ink':'pitch', 'grease milk':'butter',
  'ink milk':'ghost', 'bite ink':'spit', 'grease rain':'raft',
}
export const basic = ['milk','rain','grease','ink','bite']
export const wet = key => ['rain','whey','suds'].includes(key)
export const oily = key => ['butter','pitch','grease'].includes(key)
export const drink = {milk:3, butter:4, whey:2}
export const mix = (a,b) => recipes[[a,b].sort().join(' ')] ?? b
export const word = key => gear[key]?.[0] ?? 'Dry'
export function streets(r, n, details = false) {
  const p = r.rooms[n], foe = p.foe
  return [
    dial(n) + (details ? ' '+p.name : ''), p.grate && 'grate', p.guild !== null && ['kitchen','post','works'][p.guild],
    p.task && fixtures[p.task][0], n === 6 && !r.seal && 'seal',
    p.pool && word(p.pool), foe && foes[foe.key][0] + (foe.snare ? ' bound' : foe.ready ? '!' : ''),
    p.coins && p.coins + '¢', p.goods.map(word).join(', '), p.bag && 'cache', p.note && 'story', p.job && 'errand',
  ].filter(Boolean).join(' · ')
}

// Flood-fill only through wet / combustible edges. Side pipes count, including
// pipes rewired with a hinge. Water can light a fire on the far bank.
function linked(r, n, test) {
  const result = new Set([n])
  for (const i of result) for (const j of exits(r,i)) {
    if (test(r.rooms[j].pool)) result.add(j)
  }
  return result
}

function bruise(r, amount, why, messages) {
  r.hp -= amount
  messages.push(why+' (−'+amount+' wax).')
}
export function mend(r,n) { r.hp = Math.min(r.max,r.hp+n) }

function peace(c,r,messages) {
  const w = wards[r.ward]
  r.rooms[6].foe = null
  r.gentle = true
  messages.push(w.talk, 'The seal is yours to lift at Six.')
  c.xp('heart',2)
}

// All forms of damage use the same fall/drop path, including distant effects.
function strike(c,r,i,damage,messages,physical = false) {
  const p = r.rooms[i], e = p.foe
  if (!e) return
  if (physical && e.armour) damage = Math.max(0,damage - 1)
  e.hp -= damage
  const title = foes[e.key][0]
  if (e.hp > 0) {
    messages.push(title+' at '+dial(i)+' loses '+damage+' wax ('+e.hp+' left).')
    return
  }
  p.foe = null
  if (e.key === keeper(r)) {
    messages.push(title+' leaves the seal at Six and flees into the wall. You can try for peace on another visit.')
    c.xp('blade',2)
  } else {
    if (e.key === 'bone') mend(r,2)
    if (e.key === 'cat') {
      r.cat = true
      messages.push('A whole claw lies on the street. Outside, a great animal shakes its paw and remembers an urgent appointment.')
    }
    p.coins += e.key === 'cat' ? 9 : 1
    p.goods.push(({spooler:'silk',eellet:'spark',claw:'pin',roach:'crumb',cat:'bomb'})[e.key] ?? 'rain')
    messages.push(title+' gives up at '+dial(i)+'.')
    r.down++
  }
}
function crack(r,p) {
  p.task = ''
  p.coins += 3
  p.goods.push('bomb')
  p.bag = true
}
function explosion(c,r,i,messages) {
  for (const j of [i,...exits(r,i)]) {
    const p = r.rooms[j], damage = i === j ? 6 : 2
    if (p.foe) p.foe.armour = false
    if (p.task === 'cache') crack(r,p)
    if (r.at === j) bruise(r,damage,'Flying glass',messages)
    strike(c,r,j,damage,messages)
  }
}
function spread(r,n,messages) {
  const lights = linked(r,n,oily)
  for (const i of lights) r.rooms[i].pool = 'fire'
  if (lights.size > 1) messages.push('Fire jumps the pipes to '+[...lights].slice(1).map(dial).join(', ')+'.')
}
function spark(c,r,n,messages) {
  const p = r.rooms[n]
  if (oily(p.pool)) {
    spread(r,n,messages)
  } else if (p.pool === 'spit') {
    p.pool = ''
    explosion(c,r,n,messages)
  } else if (wet(p.pool)) {
    const storm = linked(r,n,wet)
    messages.push('Lightning at '+[...storm].map(dial).join(', ')+'.')
    for (const i of storm) {
      const q = r.rooms[i]
      if (i === r.at && !r.rubber) bruise(r,5,'Your bones ring',messages)
      if (q.foe?.key === 'eel') peace(c,r,messages)
      else if (q.foe?.key === 'eellet') q.foe.hp = 4
      else strike(c,r,i,5,messages)
      for (const j of exits(r,i)) if (oily(r.rooms[j].pool)) spread(r,j,messages)
    }
  } else strike(c,r,n,3,messages)
}

export function pour(c,r,i,key,messages) {
  const p = r.rooms[i]
  p.pool = mix(p.pool,key)
  messages.push(word(p.pool)+' at '+dial(i)+'.')
  if (!basic.includes(p.pool) && !c.f.recipes.includes(p.pool)) {
    c.f.recipes.push(p.pool)
    c.xp('lore')
    messages.push(gear[p.pool][1])
  }
  if (p.pool === 'smoke') r.smoke = true
  if (p.pool === 'fire' || (oily(p.pool) && exits(r,i).some(j => r.rooms[j].pool === 'fire'))) spread(r,i,messages)
}

export function throwAt(c,r,i,key,messages) {
  const p = r.rooms[i]
  switch (key) {
    case 'spark': spark(c,r,i,messages); break
    case 'silk':
      if (p.foe) p.foe.snare = 3
      messages.push('You loop the silk over a nail and pull tight.')
      break
    case 'pin':
      if (p.foe) strike(c,r,i,4,messages)
      else if (p.task === 'cache') { crack(r,p); messages.push('The lid pops off the nut.') }
      break
    case 'crumb':
      if (i === r.at) {
        mend(r,3)
        messages.push('You lick the last seed off your palm.')
      } else {
        p.foe = null
        r.fed++
        messages.push('It takes the cake and makes off down a crack.')
      }
      break
    case 'bomb': explosion(c,r,i,messages); break
    default: pour(c,r,i,key,messages)
  }
}

export function fight(c,r,messages) {
  strike(c,r,r.at,r.edge,messages,true)
}
export function breakNut(r) { crack(r,r.rooms[r.at]) }
export function quiet(r,i) {
  const p = r.rooms[i], e = p.foe
  return !e || e.snare || p.pool === 'soap' || r.smoke ||
    (['ink','pitch'].includes(p.pool) && !['bat','cat'].includes(e.key))
}
export function danger(r) {
  const p = r.rooms[r.at], e = p.foe
  if (!e) return ''
  return [foes[e.key][0]+' · '+e.hp+' wax'+(e.armour?' · plated (−1 from cuts)':''),
    e.snare ? 'Silk holds for '+e.snare+' beats.' : quiet(r,r.at) ? 'Unable to hit you here.' :
      e.ready ? 'Strikes this beat for '+foes[e.key][2]+'. Leave or stop the blow.' : 'Winding up. A beat to act.',
    foes[e.key][3]].join(' ')
}

function attack(c,r,i,messages) {
  const p = r.rooms[i], e = p.foe
  if (!e || e.snare) return
  if (!e.ready) {
    if (i === r.at || e.key === 'eellet') e.ready = true
    return
  }
  if (quiet(r,i)) return
  if (i !== r.at) {
    if (e.key === 'eellet' && exits(r,i).includes(r.at) && wet(r.rooms[r.at].pool) && !r.rubber) {
      bruise(r,1,'A blue wire eel arcs over the water',messages)
      e.ready = false
    }
    return
  }
  e.ready = false
  const [name,,damage] = foes[e.key]
  if (r.evade) {
    messages.push('The blow goes wide.')
    return
  }
  bruise(r,damage,name+' hits',messages)
  switch (e.key) {
    case 'moth':
      r.dir *= -1
      r.at = around(i + r.dir)
      messages.push('The draught blows you to '+dial(r.at)+' and turns the wheel.')
      break
    case 'spooler':
      if (r.hand.length) {
        const stolen = r.hand.pop()
        p.goods.push(stolen)
        messages.push('Your '+word(stolen).toLowerCase()+' hits the ground.')
      }
      break
    case 'lock': case 'louse': r.left -= 2; break
    case 'apron': pour(c,r,i,'grease',messages); break
    case 'press': case 'coin': {
      const j = around(i+r.dir)
      if (!r.rooms[j].foe && j !== 6) {
        r.rooms[j].foe = enemy('coin')
        messages.push('A fresh king tumbles out at '+dial(j)+'.')
      }
      break
    }
  }
}
function flood(r,messages) {
  const old = r.rooms.map(p => ({pool:p.pool,goods:p.goods,coins:p.coins}))
  const fixed = key => ['curds','pitch'].includes(key)
  r.smoke = false
  for (let i=0;i<12;i++) {
    const p = r.rooms[i], incoming = old[around(i-r.dir)]
    if (!fixed(p.pool)) p.pool = fixed(incoming.pool) || incoming.pool === 'smoke' ? '' : incoming.pool
    p.coins = incoming.coins
    p.goods = incoming.goods
  }
  if (r.ward === 3) r.rooms[0].pool = 'rain'
  const riders = r.rooms.map(p => p.foe?.key === 'skater')
  for (let i=0;i<12;i++) {
    const p = r.rooms[i], j = around(i+r.dir)
    if (riders[i] && !r.rooms[j].foe && j !== 6) {
      r.rooms[j].foe = p.foe
      p.foe = null
    }
    if (p.pool === 'fire') spread(r,i,messages)
  }
  messages.push('Wash. Loose goods and pools slide '+(r.dir > 0 ? 'clockwise' : 'back')+' a street. '+word(r.rooms[r.at].pool)+' here.')
}

// One rat beat. A player action resolves first, then the street takes its due,
// then blows, pursuit and finally the wash. Menu choices never call this.
export function beat(c,r,old,messages) {
  r.turn++
  r.left--
  const six = r.rooms[6]
  if (six.foe?.key === keeper(r)) {
    const pool = six.pool
    const treaty = [
      r.at === 6 && ['milk','whey'].includes(pool),
      pool === 'grease' && r.dir === 1,
      six.foe.snare && r.turn % 8 === 0,
      false,
      r.at === 6 && !six.foe.armour && pool === 'ink',
      pool === 'curds' && six.foe.ready && !six.foe.snare && r.at === 6,
    ]
    if (treaty[r.ward]) peace(c,r,messages)
  }
  for (let i=0;i<12;i++) {
    const p = r.rooms[i]
    if (p.pool === 'bite' || p.pool === 'fire') {
      const acid = p.pool === 'bite', damage = acid ? 2 : 3
      if (acid && p.foe) p.foe.armour = false
      if (acid && p.task === 'cache') crack(r,p)
      if (r.at === i && (acid || !r.fireproof)) bruise(r,damage,word(p.pool),messages)
      strike(c,r,i,damage,messages)
    }
  }
  const here = r.at
  for (let i=0;i<12;i++) if (i !== here) attack(c,r,i,messages)
  attack(c,r,here,messages)
  r.evade = false
  const chaser = r.rooms[old].foe
  if (chaser && !quiet(r,old) && !r.rooms[r.at].foe && r.at !== 6 &&
      (['bat','cat','roach'].includes(chaser.key) || chaser.key === 'chain' && r.coins)) {
    r.rooms[old].foe = null
    r.rooms[r.at].foe = chaser
    messages.push(foes[chaser.key][0]+' follows.')
  }
  for (const p of r.rooms) if (p.foe) {
    if (p.foe.snare) p.foe.snare = p.foe.key === 'claw' ? 0 : p.foe.snare - 1
    if (r.ward === 2 && r.turn % 8 === 0) p.foe.ready = true
  }
  if (r.turn % 4 === 0) flood(r,messages)
}

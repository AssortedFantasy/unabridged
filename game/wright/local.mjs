// Public integration. Returns 0 (absent) to 3 (masterwork). This reads
// commissioned installations, regardless of current stored charges.
// Kinds: water, lift, forge, signal, garden, shelter, road, study.
// No import of the main workshop or dependency needed in focused tests.
export function works(c,kind,at=c.at){
  const yard=c.state.flags.wright?.yards?.[at]
  if(!yard?.length)return 0
  return yard.reduce((n,rig)=>rig.kind===kind?Math.max(n,rig.grade):n,0)
}

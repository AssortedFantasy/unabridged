// The wholesale yard and the private floor can both change physical stock.
// When both are open, run their clocks together, regardless of module order.
// Keep the callbacks (and each adventure's own mark/log context) only for
// this engine tick. Never put them into a save or share them between games.
const pending=new WeakMap()
export function clearing(c,from,to,callback){
  const state=c.state
  if(!state.flags.ruinous?.on)return callback.advance(from,to)
  const first=pending.get(state)
  if(!first){pending.set(state,callback);return}
  pending.delete(state)
  const {advance,fix}=Object.assign(first,callback)
  const floor=state.flags.ruinous
  while(floor.next<=to){
    advance(from,floor.next)
    from=floor.next
    fix()
  }
  if(from<to)advance(from,to)
}

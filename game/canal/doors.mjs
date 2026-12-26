// Permanent canal:fifth unlocks the direct Spire–Lorn river link in
// fleet/land.mjs. All rights of passage survive revisions to partnerships.
export function endScene(f){
  return (f.verdict==='open'?
    'Mun has started putting up signs. One arrow points at Bleach Green, another at Furnace Row. On each, in a different hand, someone has added “and Lorn”. '+(f.paid?'There is a crowd under the last sign with shovels.':'None of the shift will take public work until the debts are clear.'):
    'Behind the secret stair lies the old contractor’s tunnel. Mun wants to send trade through on ferries. “The company can know about the water,” she says. “Everybody who got off on the other side stays dead.”')+
    '\n\nNorth door at Bleach Green · '+(f.north?'hung':'one bow lot of iron plate, two lock spikes or 12 slips')+
    '\nSouth door at Furnace Row · '+(f.south?'hung':'one bow lot of wire, two drawn wicket wires or 12 slips')+
    '\n\nA level shortcut between the two wharves, with a junction to the public boat route between Twelve Towers and Lorn.'
}
export function doors(c,add){
  const f=c.f
  if(f.verdict==='open'&&!f.paid){
    add('clear','Clear the revived debts · 24 slips',{disabled:f.purse<24?'See Accounts.':''},()=>{
      f.purse-=24;f.paid=true;c.mark('clear','Cleared twelve families’ debts')
      c.log('For the last time the clerk asks Pell to spell his name. He writes it slowly on the bill and puts the corner to a candle.')
    })
    return
  }
  const north=f.port===1,door=north?'north':'south',lot=north?'foil':'wire',item=north?'canalSpikes':'canalWire'
  if((f.port!==1&&f.port!==3)||f[door])return
  function hang(){
    f[door]=true;c.xp('craft',2)
    c.log(north?'The iron door goes up beautifully. A little girl with Mun’s nose runs her thumb all along the bottom edge and comes up with a bead of blue loam. “The sea,” she says, rather doubtfully.':'Each wire has a little brass fish for a counterweight. One tumbles into the water. All the children go in after it.')
    if(f.north&&f.south){
      f.cut=true;f.page='helm';c.mark('fifth','Opened the Fifth Cut from Lorn to Twelve Towers')
      c.log('Pell catches a rope from the first boat through. He and Sedge walk together along the shelf in the dark. You hear their voices rising quite clearly over the water. Still talking about that dog.\n\nCross between Bleach Green and Furnace Row in one hour with no draw. You can record this on a drum. Inland carriers can now serve Twelve Towers directly from Lorn.')
    }
  }
  if(f.deck[0]===lot)add('doorLot','Fit the '+door+' door from the bow lot',{hours:2},()=>{f.deck.shift();hang()})
  if(c.has(item,2))add('doorBag','Fit the '+door+' door from your bag',{hours:2,cost:{[item]:2}},hang)
  add('doorCash','Commission the '+door+' door · 12 slips',{hours:2,disabled:f.purse<12?'See Accounts.':''},()=>{f.purse-=12;hang()})
}

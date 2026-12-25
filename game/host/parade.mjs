// One standing order at a time. Teaching it takes a watch. The army retains
// the drill after the demonstrator changes gear. No public items are spent.
function equipped(c,tag){return c.tagged(tag).some(k=>c.wears(k))}
const rules={
  baggage:['Pack train','Haul 2, an equipped mount or a repaired wagon','Feed four companies per grain instead of two. Your march is slow. A new raid gives one less watch.',
    c=>c.trait('haul')>=2||equipped(c,'mount')||!!c.f.roll.signed.non,
    'Non leaves most of the regimental plate behind. A lieutenant walks a mile back for his favourite cup, discovers what a mile weighs with a cup in his hand and leaves it on the road.'],
  guard:['Shield drills','Guard 2, an equipped shield or the river watch','Each company gains 2 in defence. Less time in the field. Lose 1 strength on each front in attack.',
    c=>c.trait('guard')>=2||equipped(c,'shield')||c.done('lists:guard'),
    'You have the companies dig a short trench each and practise changing places in it. A man who has never been in the line asks you what to do about the dirt the next company kicks in his eyes.'],
  sword:['Loose files','Blade 3 or an equipped sword','Swords in the intervals. Win ties on attack too. No bonus against a formation Nel predicts.',
    c=>c.rank('blade')>=3||equipped(c,'sword'),
    'The first man into the gap comes back to tell you exactly what he thinks of the idea. On the second trial he has a partner. One goes in and the other watches his back.'],
  smoke:['Low fires','Stealth 2, guile 3 or an equipped cloak','Nel cannot predict your formation. Half the silver income, rounded up. Your sutlers are leaving.',
    c=>c.trait('stealth')>=2||c.rank('guile')>=3||equipped(c,'cloak'),
    'Two long trenches for the smoke, a screen of reeds and a prohibition on lamps. The following morning the first complaint comes in from a baker who has sold four loaves all night.'],
  wire:['Wire entanglements','Craft 3, the viaduct at Stoke or a worn chain','On defence fight at +1. Earthworks cost no silver. Horses on your side lose 1 strength.',
    c=>c.rank('craft')>=3||c.done('fire:bridge')||equipped(c,'chain'),
    'The smith twists half a mile of old stove wire. You have the men go round at dusk tying rags to it for the benefit of people who get up in the night.'],
  kin:['Family deputations','Heart 3, speech 2 or the joint lease at Orchard Steps','Red officers sign with just one seal. Each new town bargain gives a garrison at no cost. No evictions or spying while deputations sit.',
    c=>c.rank('heart')>=3||c.trait('speech')>=2||c.done('lists:deeds'),
    'A woman in a checked coat arrives with a niece in a different uniform. They are going to sit with the officers. By midday there are forty such pairs working the far roads.'],
  flags:['Flag code','Lore 3, sight 2 or the field register','Read the red flags before they move. No enemy counter to your last deployment. Delay orders cost half as much.',
    c=>c.rank('lore')>=3||c.trait('sight')>=2||c.wears('hostBook'),
    'A drummer spends the afternoon teaching the orderlies how to spell their names with two squares of blue cloth. On the far side of the river an enemy sentry spells his in red.'],
  eel:['River patrol','Wild 3, sail 2 or a worn boat hook','Two extra grain each watch you hold the marsh and can draw supplies. All fronts stronger by one on water. Boats may recruit at any crossing.',
    c=>c.rank('wild')>=3||c.trait('sail')>=2||equipped(c,'hook'),
    'A half dozen punts are pressed into service. “Try not to nail anything to them,” says the eel reeve. “We have a winter to get through when you lot go home.”'],
}
export function short(f){
  return f.doctrine?rules[f.doctrine][0]+'. '+rules[f.doctrine][2]:'No standing order. Train one on the parade ground. No equipment consumed.'
}
export function teach(c,add,spend){
  const f=c.f
  if(f.doctrine) add('rescind','End the standing order',{group:'Parade',hours:0,hint:'Return to ordinary service.'},()=>{
    f.doctrine=''
    c.log('The orders come down off the post. A few old hands stay behind to read them once more.')
  })
  for(const [k,[label,req,tip,ready,story]] of Object.entries(rules)) if(k!==f.doctrine){
    spend('teach'+k,label,'Parade',1,0,tip+' Replaces your current standing order.',()=>{
      f.doctrine=k
      c.log(story)
    },ready(c)?'':req+'.')
  }
}

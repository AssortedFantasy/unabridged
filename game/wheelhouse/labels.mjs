export const games=['Split Keel','Three Piers','Little Minister']
export const signed=n=>n>0?'+'+n:String(n)
export const title=h=>games[h.k]+' · '+(h.buy?h.buy+' coin a unit':h.mode==='proof'?'appeal':h.mode==='record'?'record':h.mode==='lesson'?'staff lesson':h.mode==='match'?'match':h.mode==='stand'?'for the house':'practice')

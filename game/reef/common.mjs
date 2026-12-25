// The land, crop and succession clocks only advance on an explicit tide.
// Resource values belong to the harbour, not to the adventurer.
export const clans=['Salt Widows','Green Knives','Divers']
export const clanNames=['Widows','Knives','Divers']
export const captains=['Aunt Silver','Manso','Small Opinion']
export const tides=['Bare feet','Blue flood','Flower rain','Black wind']
export const weather=[
  'Depths 0 / 1 / 2. The mud is fit to walk on.',
  'Depths 1 / 2 / 3. A raft of yellow ants drifts out on the flood.',
  'Depths 0 / 1 / 2. Every garden cup sweetens one step.',
  'Depths 1 / 2 / 3. Wind and a raid test the outer rows. A succession follows.'
]
export const rowNames=['Bank','Creek','Bar']
export const plot=i=>rowNames[Math.floor(i/4)]+' '+(i%4+1)
export const neighbours=i=>[i>=4?i-4:-1,i<8?i+4:-1,i%4?i-1:-1,i%4===3?-1:i+1].filter(n=>n>=0)
export const cardinality=(f,k)=>f.map.filter(x=>x.kind===k&&!x.hurt).length
export const open=(f,k)=>cardinality(f,k)>0
export const has=(f,k)=>f.crown.line.includes(k)||f.crown.skill===k
export const title=f=>f.crown.name+' of '+clans[f.crown.house]
export const totem=(i,f)=>f.pacts[i]&&f.rep[i]>=0
export const phase=f=>f.t%4
export const bar=f=>'Wood '+f.wood+' · rice '+f.rice+' · pitch '+f.pitch+' · renown '+f.honor+' · crew '+f.crew
export const politics=f=>clanNames.map((name,i)=>name+' '+f.rep[i]+(totem(i,f)?' sworn':f.pacts[i]?' estranged':'')).join(' · ')
export const clamp=(min,v,max)=>Math.max(min,Math.min(max,v))
export function favor(f,i,v) {
  f.rep[i]=clamp(-4,f.rep[i]+v,6)
}
export const res={wood:'wood',rice:'rice',pitch:'pitch',honor:'renown'}
export const stock=a=>Object.entries(a).filter(([,v])=>v).map(([k,v])=>v+' '+res[k]).join(', ')
export const needs=(f,cost)=>Object.entries(cost).some(([k,n])=>f[k]<n)?'Need '+stock(cost)+'.':''
export function pay(f,cost){for(const k in cost)f[k]-=cost[k]}
export function gift(f,cost){for(const k in cost)f[k]+=cost[k]}
export function panel(add,group) {
  return (id,label,hint,cb,disabled='',hours=1,cost={})=>add(id,label,{hint,group,disabled,hours,cost},cb)
}
export function tile(kind='') {return {kind,up:false,hurt:false}}
export function blank() {
  return {
    founded:'',map:['hall','hut','tree','','pen','tree','','','','','',''].map(tile),
    row:-1,site:-1,swap:-1,building:false,wood:8,rice:9,pitch:3,honor:1,crew:2,
    t:0,rep:[1,1,1],pacts:[false,false,false],court:[0,0,0],audience:-1,
    crown:{name:'Onda',house:0,skill:'carver',line:[],id:0},reigns:[],candidates:[],
    law:'eldest',pending:false,elders:[],feud:[],seal:0,saved:[],edicts:[],
    beds:[{id:'00',size:1},null,{id:'11',size:1},null,{id:'22',size:1},null],
    book:['00','11','22'],fruit:{},bed:-1,anchor:false,jar:[],seeds:false,offset:0,
    chart:0,trip:null,hold:[],taken:[0,0,0],sunken:[false,false,false],
    ready:[false,false,false],escort:0,quests:{},past:[],arm:[],grace:0,drum:0
  }
}

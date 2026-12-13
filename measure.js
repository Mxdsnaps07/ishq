// Display units are tenths of a millilitre. This is a visual allocation only.
export function doses(notes,booster){
 const weights=notes.map((_,i)=>i===0?16:10-i%3)
 const sum=weights.reduce((a,b)=>a+b,0)
 let start=0,weight=0
 const rows=[]
 function add(label,tone,end,role){
  rows.push({label,tone,start,end,role,amount:end-start})
  start=end
 }
 notes.forEach(([label,,tone],i)=>{
  weight+=weights[i]
  add(label,tone,Math.round(90*weight/sum),'Note')
 })
 if(booster!=='None')add(booster,'#b99459',95,'Booster')
 add('Fragrance oil','#d5933d',110,'Accord')
 add('Ethanol base','#98bfda',500,'Base')
 return rows
}
export const smooth=x=>{const v=Math.max(0,Math.min(1,x));return v*v*(3-2*v)}
export const fraction=t=>smooth((t-.36)/.39)
export const ml=n=>(Math.round(n)/10).toFixed(1)+' ml'

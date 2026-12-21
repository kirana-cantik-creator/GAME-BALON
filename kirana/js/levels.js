export const WORLDS=[["Pink Candy Village","#ffb3e0","#b57bff"],["Crystal Forest","#9ff5d8","#2a9d8f"],["Ice Kingdom","#cfeeff","#5aa9e6"],["Chocolate Valley","#d9a46f","#6b3e26"],["Rainbow Island","#ffe08a","#ff6fb5"],["Magic Ocean","#6fe0ff","#2b4fd6"],["Golden Desert","#ffe9a0","#e0a030"],["Cloud Kingdom","#e6eeff","#9ab6ff"],["Dragon Mountain","#ff9f80","#7a2a3a"],["Crystal Castle","#e9c4ff","#6a4bd8"]];
export const BOSSES=["Candy Monster","Crystal Guardian","Ice Dragon","Chocolate King","Rainbow Phoenix","Ocean Serpent","Golden Golem","Cloud Giant","Fire Dragon","Crystal Queen"];
const rng=s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
export function makeLevel(n){
 const w=Math.floor((n-1)/50),i=(n-1)%50,r=rng(n*7919+13),boss=i===49;
 const colors=Math.min(7,3+Math.floor(i/14)+(w>4?1:0)),rows=Math.min(11,4+Math.floor(i/8)+(w>>1)),pat=(n*3+w)%4;
 const grid=[];let count=0;
 for(let y=0;y<rows;y++){const row=[];for(let x=0;x<(y%2?9:10);x++){
  let c=Math.floor(r()*colors);
  if(pat===1)c=(x+y)%colors;else if(pat===2)c=(Math.floor(y/2)+(r()<.25?1:0))%colors;
  let t=0;if(y>0&&i>8&&r()<.02+w*.008)t=1;else if(i>15&&r()<.05+w*.01)t=2;
  if(pat===3&&y>0&&i>5&&(x+y)%5===0){row.push(null);continue}
  row.push([c,t]);if(t!==1)count++}grid.push(row)}
 const mode=boss?'boss':i%10===9?'time':i%7===3?'limited':'classic';
 return{n,w,i,boss,mode,colors,grid,count,shots:Math.ceil(count*(mode==='limited'?.5:.62))+8,time:mode==='time'?100+rows*12:0,bossMax:boss?Math.ceil(count*.7):0};
}
export function validate(l){if(!l.count||l.shots<l.count/2||l.colors<3||l.colors>8)return false;
 return l.grid.every((row,y)=>row.length===(y%2?9:10)&&row.every(c=>c===null||(c[0]<l.colors&&c[1]>=0&&c[1]<=2)))&&l.grid[0].some(c=>c)}

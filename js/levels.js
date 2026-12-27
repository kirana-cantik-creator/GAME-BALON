export const WORLDS=[["Pink Candy Village","#ffb3e0","#b57bff"],["Crystal Forest","#9ff5d8","#2a9d8f"],["Ice Kingdom","#cfeeff","#5aa9e6"],["Chocolate Valley","#d9a46f","#6b3e26"],["Rainbow Island","#ffe08a","#ff6fb5"],["Magic Ocean","#6fe0ff","#2b4fd6"],["Golden Desert","#ffe9a0","#e0a030"],["Cloud Kingdom","#e6eeff","#9ab6ff"],["Dragon Mountain","#ff9f80","#7a2a3a"],["Crystal Castle","#e9c4ff","#6a4bd8"]];
export const BOSSES=["Candy Monster","Crystal Guardian","Ice Dragon","Chocolate King","Rainbow Phoenix","Ocean Serpent","Golden Golem","Cloud Giant","Fire Dragon","Crystal Queen"];
const rng=s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
export function makeLevel(n){
 const w=Math.floor((n-1)/100),i=(n-1)%100,p=Math.floor(i/2),r=rng(n*7919+13),boss=i===99;
 const cf=i%9===7&&i>20&&i%10!==9&&!boss,colors=cf?8:Math.min(7,3+Math.floor(p/14)+(w>4?1:0)),rows=boss?8:Math.min(11,4+Math.floor(p/8)+(w>>1)),pat=(n*3+w)%4;
 const grid=[];let count=0;
 for(let y=0;y<rows;y++){const row=[];for(let x=0;x<(y%2?9:10);x++){
  let c=Math.floor(r()*colors);
  if(pat===1)c=(x+y)%colors;else if(pat===2)c=(Math.floor(y/2)+(r()<.25?1:0))%colors;
  let t=0;if(y>0&&p>8&&r()<.02+w*.008)t=1;else if(p>15&&r()<.05+w*.01)t=2;else if(p>25&&!boss&&y>=1&&y<4&&r()<.015)t=3;else if(p>12&&w>=3&&r()<.03)t=4;
  if(pat===3&&y>0&&p>5&&(x+y)%5===0){row.push(null);continue}
  row.push([c,t,0,t===0&&p>20&&w>=2&&r()<.05?1:0]);if(t!==1)count++}grid.push(row)}
 const mode=boss?'boss':i%10===9?'time':cf?'colorful':i%7===3?'limited':i%7===5&&p>4?'rescue':i%7===6&&p>6?'treasure':'classic';
 let animals=0;if(mode==='rescue'||mode==='treasure'){const want=3+Math.floor(p/20),cand=[];grid.forEach(row=>row.forEach(c=>c&&c[1]===0&&cand.push(c)));for(let k=0;k<want&&cand.length;k++){cand.splice(Math.floor(r()*cand.length),1)[0][2]=1;animals++}}
 return{animals,n,w,i,boss,mode,colors,grid,count,shots:Math.ceil(count*(1.25-Math.min(.45,p*.009))*(mode==='limited'?.65:mode==='colorful'?.95:1))+10,time:mode==='time'?100+rows*12:0,bossMax:boss?Math.ceil(count*(w>=7?.5:.6)):0};
}
export function validate(l){if((l.mode==='rescue'||l.mode==='treasure')&&!l.animals)return false;if(!l.count||l.shots<l.count/2||l.colors<3||l.colors>8)return false;
 return l.grid.every((row,y)=>row.length===(y%2?9:10)&&row.every(c=>c===null||(c[0]<l.colors&&c[1]>=0&&c[1]<=4)))&&l.grid[0].some(c=>c)}

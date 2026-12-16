import { randomGenerator } from '../../lib/particle-logo/sample';
/** Independent geometry, but no clock/RAF. The existing particle engine draws it. */
export function createPentagonNetwork(canvas: HTMLCanvasElement) {
 const ctx=canvas.getContext('2d')!;const random=randomGenerator(2026);
 const nodes=Array.from({length:30},(_,i)=>{const angle=(i%5)*Math.PI*2/5-Math.PI/2;const ring=.30+Math.floor(i/5)*.105;return {x:Math.cos(angle)*ring+(random()-.5)*.10,y:Math.sin(angle)*ring+(random()-.5)*.10,seed:random()*6.28};});
 const xy=new Float32Array(60);let ink='#f3ece6',w=0,h=0,selected=false;
 return {setInk(color:string){ink=color;},setSelected(value:boolean){selected=value;},
 draw(time:number,width:number,height:number,motion:boolean,pointer:{x:number;y:number}) {
  if(!ctx)return;
  if(w!==width||h!==height){w=width;h=height;const dpr=Math.min(devicePixelRatio,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
  ctx.clearRect(0,0,w,h);ctx.strokeStyle=ink;ctx.fillStyle=ink;
  const count=w<600?15:w<1024?22:30,radius=Math.min(w*.52,h*.64);
  for(let i=0;i<count;i++){const node=nodes[i];xy[i*2]=w/2+node.x*radius+(motion?Math.sin(time*.10+node.seed)*3:0);xy[i*2+1]=h/2+node.y*radius+(motion?Math.cos(time*.08+node.seed)*3:0);}
  for(let i=0;i<count;i++) {const x=xy[i*2],y=xy[i*2+1];const near=motion?Math.max(0,1-Math.hypot(x-pointer.x,y-pointer.y)/200):0;
   ctx.globalAlpha=.13+near*.13;ctx.beginPath();ctx.arc(x,y,1+near*.3,0,Math.PI*2);ctx.fill();
   for(let j=i+1;j<count;j++){const distance=Math.hypot(x-xy[j*2],y-xy[j*2+1]);if(distance>radius*.64)continue;ctx.globalAlpha=(motion?.045:.04)+(1-distance/(radius*.64))*.035+near*.035+(selected&&motion?.008*(1+Math.sin(time*.5)):0);ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xy[j*2],xy[j*2+1]);ctx.stroke();}
  }
  ctx.globalAlpha=1;
 },dispose(){canvas.width=1;canvas.height=1;}};
}

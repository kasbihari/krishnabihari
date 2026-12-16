/** One scalar instruction graph: emits GLSL and evaluates CPU anchor positions.
 * Drift uses BOTH pre-drift coordinates, as the original vec2 expression does.
 * No eval, second hand-maintained formula, or target-only approximation.
 */
type Op = 'add'|'sub'|'mul'|'div'|'sin'|'cos'|'sqrt'|'min'|'max';
type Arg = {ref:number} | {literal:number};
const code: {op:Op,args:Arg[]}[]=[];
const inputNames=['position.x','position.y','position.z','aCloud.x','aCloud.y','aCloud.z','aSeed.x','aSeed.y','aSeed.z','uTime','uProgress','uMotion','uPointer.x','uPointer.y','uForce'];
const ref=(i:number):Arg=>({ref:i}), n=(v:number):Arg=>({literal:v});
function op(name:Op,...args:Arg[]):Arg {code.push({op:name,args});return ref(inputNames.length+code.length-1);}
const add=(a:Arg,b:Arg)=>op('add',a,b), sub=(a:Arg,b:Arg)=>op('sub',a,b), mul=(a:Arg,b:Arg)=>op('mul',a,b), div=(a:Arg,b:Arg)=>op('div',a,b), sin=(a:Arg)=>op('sin',a), cos=(a:Arg)=>op('cos',a);
const clamp=(a:Arg)=>op('min',n(1),op('max',n(0),a));
const mix=(a:Arg,b:Arg,t:Arg)=>add(mul(a,sub(n(1),t)),mul(b,t));
const [px,py,pz,cx,cy,cz,sx,sy,sz,time,progress,motion,mouseX,mouseY,force]=inputNames.map((_,i)=>ref(i));
const delay=add(mul(sx,n(.13)),mul(add(py,n(2.2)),n(.014)));
const t=clamp(div(sub(progress,delay),sub(n(1),delay)));
const ease=mul(mul(mul(t,t),t),add(mul(t,sub(mul(t,n(6)),n(15))),n(10)));
const arc=mul(sin(mul(t,n(3.14159265))),sub(n(1),t));
let x=add(mix(cx,px,ease),mul(mul(cy,n(-1)),mul(arc,n(.32))));
let y=add(mix(cy,py,ease),mul(cx,mul(arc,n(.32))));
let z=add(mix(cz,pz,ease),mul(mul(mul(sin(add(mul(sy,n(6.283)),mul(time,n(.28)))),sub(n(1),ease)),n(.32)),motion));
const drift=mul(mix(n(.07),n(.0025),ease),motion);
const dx=mul(sin(add(mul(time,n(.23)),mul(y,n(.7)))),drift);
const dy=mul(cos(add(mul(time,n(.19)),mul(x,n(.65)))),drift);
x=add(x,dx);y=add(y,dy);
z=add(z,mul(mul(mul(sin(add(mul(time,n(.35)),mul(sz,n(6.283)))),n(.018)),ease),motion));
const deltaX=sub(x,mouseX),deltaY=sub(y,mouseY);
const distance=op('sqrt',add(mul(deltaX,deltaX),mul(deltaY,deltaY)));
const smooth=clamp(div(distance,n(.72)));
const falloff=sub(n(1),mul(mul(smooth,smooth),sub(n(3),mul(n(2),smooth))));
const repulsion=mul(mul(mul(mul(falloff,falloff),force),n(.22)),ease);
x=add(x,mul(div(deltaX,op('max',distance,n(.025))),repulsion));
y=add(y,mul(div(deltaY,op('max',distance,n(.025))),repulsion));
z=add(z,mul(mul(mul(falloff,force),n(.07)),ease));
const str=(a:Arg):string=>'ref'in a?(a.ref<inputNames.length?inputNames[a.ref]:`v${a.ref}`):(Number.isInteger(a.literal)?`${a.literal}.0`:String(a.literal));
const symbols:Partial<Record<Op,string>>={add:'+',sub:'-',mul:'*',div:'/'};
export const positionGLSL=`vec4 particlePosition(vec3 position, vec3 aCloud, vec4 aSeed, float uTime, float uProgress, float uMotion, vec2 uPointer, float uForce) {\n${code.map((v,i)=>`float v${i+inputNames.length} = ${symbols[v.op]?`(${str(v.args[0])} ${symbols[v.op]} ${str(v.args[1])})`:`${v.op}(${v.args.map(str).join(',')})`};`).join('\n')}\nreturn vec4(${str(x)},${str(y)},${str(z)},${str(ease)});\n}`;
export const equationBuffer=()=>new Float64Array(inputNames.length+code.length);
export function evaluatePosition(values:Float64Array,out:Float64Array) {
 const read=(a:Arg)=>'ref'in a?values[a.ref]:a.literal;
 for(let i=0;i<code.length;i++) {const v=code[i],a=read(v.args[0]),b=v.args[1]?read(v.args[1]):0; let r=0;
 switch(v.op){case 'add':r=a+b;break;case 'sub':r=a-b;break;case 'mul':r=a*b;break;case 'div':r=a/b;break;case 'sin':r=Math.sin(a);break;case 'cos':r=Math.cos(a);break;case 'sqrt':r=Math.sqrt(a);break;case 'min':r=Math.min(a,b);break;case 'max':r=Math.max(a,b);break;}
 values[i+inputNames.length]=r;
 }
 out[0]=read(x);out[1]=read(y);out[2]=read(z);out[3]=read(ease);
}

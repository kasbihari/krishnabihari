import { vertexShader } from './shaders';
/** Debug-only transform feedback runs the ACTUAL complete vertex shader, not
 * the CPU projection. Readback is opt-in (?anchorDebug=1), never production cost. */
export function createProjectionDebug(gl:WebGL2RenderingContext,positions:Float32Array,cloud:Float32Array,seeds:Float32Array) {
 const shaders:WebGLShader[]=[], buffers:WebGLBuffer[]=[];
 function compile(type:number,source:string){const s=gl.createShader(type)!;gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s)||'Parity shader failed');shaders.push(s);return s;}
 const program=gl.createProgram()!;
 const source='#version 300 es\nprecision highp float;\nuniform mat4 projectionMatrix; uniform mat4 modelViewMatrix; in vec3 position; out vec4 parityClip;\n'+vertexShader.replaceAll('attribute ','in ').replaceAll('varying ','out ').replace('gl_PointSize =','parityClip = gl_Position;\n gl_PointSize =');
 gl.attachShader(program,compile(gl.VERTEX_SHADER,source));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float; out vec4 color; void main(){color=vec4(1.);}'));
 gl.transformFeedbackVaryings(program,['parityClip'],gl.INTERLEAVED_ATTRIBS);gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'Parity linking failed');
 const vao=gl.createVertexArray()!,tf=gl.createTransformFeedback()!;gl.bindVertexArray(vao);
 function buffer(data:Float32Array,name:string,size:number){const b=gl.createBuffer()!;buffers.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,name);if(loc>=0){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0);}}
 buffer(positions,'position',3);buffer(cloud,'aCloud',3);buffer(seeds,'aSeed',4);
 const attributeBuffers=buffers.slice();
 const result=gl.createBuffer()!;buffers.push(result);gl.bindVertexArray(null);
 let output=new Float32Array(0),mappingKey='';
 const loc=(name:string)=>gl.getUniformLocation(program,name);
 const locations=Object.fromEntries(['uTime','uProgress','uMotion','uForce','uPointer','projectionMatrix','modelViewMatrix'].map(k=>[k,loc(k)]));
 return {
  measure(particles:number[],uniforms:{uTime:{value:number};uProgress:{value:number};uMotion:{value:number};uForce:{value:number};uPointer:{value:{x:number;y:number}}},projection:Float32Array,modelView:Float32Array){
   const key=particles.join(',');
   if(mappingKey!==key){mappingKey=key;output=new Float32Array(particles.length*4);gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,result);gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,output.byteLength,gl.DYNAMIC_READ);
    [positions,cloud,seeds].forEach((source,k)=>{const size=k===2?4:3,compact=new Float32Array(particles.length*size);particles.forEach((index,j)=>{for(let v=0;v<size;v++)compact[j*size+v]=source[index*size+v];});gl.bindBuffer(gl.ARRAY_BUFFER,attributeBuffers[k]);gl.bufferData(gl.ARRAY_BUFFER,compact,gl.STATIC_DRAW);});
   }
   gl.useProgram(program);gl.bindVertexArray(vao);
   for(const name of ['uTime','uProgress','uMotion','uForce'] as const)gl.uniform1f(locations[name],uniforms[name].value);
   gl.uniform2f(locations.uPointer,uniforms.uPointer.value.x,uniforms.uPointer.value.y);gl.uniformMatrix4fv(locations.projectionMatrix,false,projection);gl.uniformMatrix4fv(locations.modelViewMatrix,false,modelView);
   gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,tf);gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,result);gl.enable(gl.RASTERIZER_DISCARD);gl.beginTransformFeedback(gl.POINTS);gl.drawArrays(gl.POINTS,0,particles.length);gl.endTransformFeedback();gl.disable(gl.RASTERIZER_DISCARD);
   gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,result);gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,output);gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,null);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);gl.bindVertexArray(null);gl.useProgram(null);return output;
  },
  dispose(){buffers.forEach(b=>gl.deleteBuffer(b));shaders.forEach(s=>gl.deleteShader(s));gl.deleteProgram(program);gl.deleteVertexArray(vao);gl.deleteTransformFeedback(tf);}
 };
}

"use client";

import { useEffect, useRef, useState } from "react";

type Point = [number, number, number];
// Extract a rounded, volumetric heart from an implicit surface. The analytic
// gradient gives continuous lighting across the lobes and the curved edges.
function field([x,y,z]: Point) {
  const a=x*x+2.25*y*y+z*z-1;
  // The real cube root of the original polynomial has the same surface,
  // with better-conditioned interpolation near the equator.
  return a-Math.cbrt(x*x+.1125*y*y)*z;
}
function heartMesh() {
  const nx=72, ny=42, nz=76, points: number[]=[];
  const lo: Point=[-1.4,-.9,-1.3], step: Point=[2.8/nx,1.8/ny,2.8/nz];
  const values=new Float32Array((nx+1)*(ny+1)*(nz+1));
  const index=(x: number,y: number,z: number) => (z*(ny+1)+y)*(nx+1)+x;
  const point=(x: number,y: number,z: number): Point =>
    [lo[0]+x*step[0],lo[1]+y*step[1],lo[2]+z*step[2]];
  for (let z=0;z<=nz;z++) for (let y=0;y<=ny;y++) for (let x=0;x<=nx;x++)
    values[index(x,y,z)]=field(point(x,y,z));
  const corners: Point[]=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
  const tetra=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]];
  function emit(p: Point) {
    const [x,y,z]=p, q=Math.max(1e-9,x*x+.1125*y*y);
    const slope=Math.pow(q,-2/3)/3;
    const dx=2*x-2*x*slope*z, dy=4.5*y-.225*y*slope*z;
    const dz=2*z-Math.cbrt(q);
    const length=Math.hypot(dx,dz,dy) || 1;
    // The field uses z for height and y for depth.
    points.push(x*1.48,(z-.1)*1.48,y*1.48,dx/length,dz/length,dy/length);
  }
  for (let z=0;z<nz;z++) for (let y=0;y<ny;y++) for (let x=0;x<nx;x++) {
    const v=corners.map(([a,b,c])=>values[index(x+a,y+b,z+c)]);
    if (v.every(n=>n>=0) || v.every(n=>n<0)) continue;
    const p=corners.map(([a,b,c])=>point(x+a,y+b,z+c));
    function edge(a: number,b: number): Point {
      const t=v[a]/(v[a]-v[b]);
      return [p[a][0]+t*(p[b][0]-p[a][0]),p[a][1]+t*(p[b][1]-p[a][1]),p[a][2]+t*(p[b][2]-p[a][2])];
    }
    for (const tet of tetra) {
      const inside=tet.filter(i=>v[i]<0), outside=tet.filter(i=>v[i]>=0);
      if (inside.length===1) for (const o of outside) emit(edge(inside[0],o));
      else if (inside.length===3) for (const i of inside) emit(edge(i,outside[0]));
      else if (inside.length===2) {
        const [a,b]=inside, [c,d]=outside;
        const ac=edge(a,c), ad=edge(a,d), bc=edge(b,c), bd=edge(b,d);
        for (const q of [ac,bc,ad,ad,bc,bd]) emit(q);
      }
    }
  }
  return new Float32Array(points);
}

const vertex = `
attribute vec3 aPosition;
attribute vec3 aNormal;
uniform vec3 uRotation;
uniform float uAspect;
uniform float uPulse;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vLocal;
vec3 rotate(vec3 p) {
  vec3 c=cos(uRotation), s=sin(uRotation);
  p=vec3(p.x,c.x*p.y-s.x*p.z,s.x*p.y+c.x*p.z);
  p=vec3(c.y*p.x+s.y*p.z,p.y,-s.y*p.x+c.y*p.z);
  return vec3(c.z*p.x-s.z*p.y,s.z*p.x+c.z*p.y,p.z);
}
void main() {
  vec3 p=rotate(aPosition*(1.+uPulse));
  vPosition=p; vLocal=aPosition; vNormal=rotate(aNormal);
  gl_Position=vec4(p.x*2.8/uAspect,p.y*2.8,-p.z*.12,5.8-p.z);
}`;
const fragment = `
precision highp float;
uniform float uTime;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vLocal;
void main() {
  vec3 n=normalize(vNormal);
  vec3 eye=normalize(vec3(0.,0.,5.8)-vPosition);
  if(dot(n,eye)<0.) n=-n;
  vec3 r=reflect(-eye,n);
  float facing=max(dot(n,eye),0.);
  float rim=pow(1.-facing,2.1);
  float phase=uTime*.48;
  vec3 film=.5+.5*cos(vec3(.15,2.1,4.1)+facing*7.+r.x*2.1+sin(phase)*.45);
  float light=max(dot(n,normalize(vec3(-.6,.9,1.2))),0.);
  float soft=pow(max(0.,1.-abs(r.y*.83+r.x*.32-.35)*2.4),3.);
  float strip=pow(max(0.,1.-abs(r.y*.72-r.x*.42+.47)*5.5),3.);
  float strip2=pow(max(0.,1.-abs(r.y*.52+r.x*.65-.57)*8.),4.);
  vec3 rose=vec3(1.,.20,.49);
  vec3 orchid=vec3(.52,.19,1.);
  vec3 peach=vec3(1.,.53,.57);
  vec3 tint=mix(rose,orchid,clamp(.47-vLocal.x*.25+vLocal.y*.12,0.,1.));
  vec3 col=vec3(.055,.012,.055)+tint*(.22+light*.39);
  col+=mix(tint,peach,.35)*soft*1.45;
  col+=vec3(1.,.74,.83)*strip*1.25+vec3(.85,.63,1.)*strip2*.85;
  col+=mix(rose,orchid,clamp(r.y+.5,0.,1.))*rim*1.1;
  // Thin-film colour shifts follow the surface angle and moving studio light.
  col+=mix(film,vec3(1.,.42,.69),.3)*pow(1.-facing,1.4)*.32;
  float glint=pow(max(dot(reflect(-eye,n),normalize(vec3(sin(phase)*.7,cos(phase*.7)*.5,1.))),0.),75.);
  col+=vec3(1.,.79,.89)*glint*1.8;
  float flow=sin(vLocal.x*4.+vLocal.y*5.+uTime*.42);
  float etch=pow(.5+.5*cos(vLocal.y*37.+vLocal.x*13.+flow*2.),18.);
  float hx=vLocal.x/1.48, hy=vLocal.y/1.48+.1;
  float contour=hx*hx+hy*hy-1.-pow(abs(hx)+.001,.6667)*hy;
  float filament=pow(.5+.5*cos(contour*37.+uTime*.4),24.);
  col+=tint*etch*.065*(.25+rim);
  col+=mix(peach,orchid,.25)*filament*.11*(.45+rim);
  float silk=pow(.5+.5*sin(vLocal.x*21.-vLocal.y*16.+sin(vLocal.y*8.+phase)*2.),22.);
  col+=mix(tint,film,.3)*silk*.14*(.4+rim);
  // Small inclusions catch the light as the heart turns.
  vec2 cell=floor(vLocal.xy*13.);
  vec2 seed=fract(sin(vec2(dot(cell,vec2(127.1,311.7)),dot(cell,vec2(269.5,183.3))))*43758.5453);
  vec2 spot=fract(vLocal.xy*13.)-(.15+.7*seed);
  float sparkle=1.-smoothstep(.012,.075,length(spot));
  sparkle*=step(.72,seed.x)*(.4+.6*pow(.5+.5*sin(phase*3.+seed.y*24.),4.));
  col+=vec3(1.,.72,.89)*sparkle*1.5;
  col=1.-exp(-col*1.35);
  gl_FragColor=vec4(col,1.);
}`;

const fallbackPath = "M250 432 C225 410 54 295 54 165 C54 56 190 37 250 143 C310 37 446 56 446 165 C446 295 275 410 250 432Z";
function HeartFallback() {
  return <svg className="heart-fallback" viewBox="0 0 500 500" aria-hidden="true">
    <defs>
      <radialGradient id="heart-glass" cx="30%" cy="24%" r="85%">
        <stop offset="0" stopColor="#ffd4e8" /><stop offset=".16" stopColor="#f58bbd" />
        <stop offset=".45" stopColor="#b44b9c" /><stop offset=".75" stopColor="#713781" />
        <stop offset="1" stopColor="#f294cf" />
      </radialGradient>
      <linearGradient id="heart-shine" x2=".75" y2="1">
        <stop stopColor="#fff0f6" stopOpacity=".85" /><stop offset="1" stopColor="#ff9ed5" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d={fallbackPath} fill="url(#heart-glass)" stroke="#ffb2d8" strokeWidth="2" />
    <path d="M76 174 C79 84 173 63 218 135 C167 105 113 115 76 174Z" fill="url(#heart-shine)" />
    <path d="M273 145 C321 70 414 90 430 167 C396 115 332 105 273 145Z" fill="url(#heart-shine)" opacity=".7" />
    <path d="M91 258 Q176 368 249 409 Q338 345 397 263" stroke="#ffb4e2" fill="none" opacity=".55" strokeWidth="3" />
  </svg>;
}

export function HeartArt() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el=canvas.current;
    if (!el) return;
    const gl=el.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) return;
    function compile(type: number, source: string) {
      const shader=gl!.createShader(type);
      if (!shader) throw new Error("Shader unavailable");
      gl!.shaderSource(shader,source); gl!.compileShader(shader);
      if (!gl!.getShaderParameter(shader,gl!.COMPILE_STATUS)) throw new Error("Shader unavailable");
      return shader;
    }
    let vs: WebGLShader | null=null, fs: WebGLShader | null=null, program: WebGLProgram | null=null;
    let vb: WebGLBuffer | null=null;
    try {
      vs=compile(gl.VERTEX_SHADER,vertex); fs=compile(gl.FRAGMENT_SHADER,fragment);
      program=gl.createProgram();
      if (!program) return;
      gl.attachShader(program,vs); gl.attachShader(program,fs); gl.linkProgram(program);
      if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error("Program unavailable");
      gl.useProgram(program);
      const data=heartMesh();
      vb=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,vb); gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      for (const [name,size,offset] of [["aPosition",3,0],["aNormal",3,12]] as const) {
        const loc=gl.getAttribLocation(program,name);
        gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,size,gl.FLOAT,false,24,offset);
      }
      const rotation=gl.getUniformLocation(program,"uRotation");
      const aspect=gl.getUniformLocation(program,"uAspect");
      const time=gl.getUniformLocation(program,"uTime");
      const pulse=gl.getUniformLocation(program,"uPulse");
      gl.enable(gl.DEPTH_TEST);
      const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
      let frame=0, px=0, py=0, x=0, y=0;
      const start=performance.now();
      const move=(e: PointerEvent) => {
        const rect=el.getBoundingClientRect();
        px=(e.clientX-rect.left)/rect.width*2-1; py=(e.clientY-rect.top)/rect.height*2-1;
      };
      const leave=() => { px=0; py=0; };
      const draw=(now: number) => {
        const rect=el.getBoundingClientRect(), ratio=Math.min(window.devicePixelRatio || 1,1.6);
        const w=Math.max(1,Math.round(rect.width*ratio)), h=Math.max(1,Math.round(rect.height*ratio));
        if (el.width!==w || el.height!==h) { el.width=w; el.height=h; }
        gl.viewport(0,0,w,h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        x+=(px-x)*.055; y+=(py-y)*.055;
        const t=motion.matches ? 0 : (now-start)*.001;
        gl.uniform3f(rotation,.08+(motion.matches?0:y*.22)+Math.sin(t*.85)*.065,
          -.16+(motion.matches?0:x*.3)+Math.sin(t*.65)*.17, -.055+Math.sin(t*.5)*.04);
        gl.uniform1f(aspect,w/h); gl.uniform1f(time,t);
        const beat=t%4.8;
        gl.uniform1f(pulse,motion.matches ? 0 : .018*Math.exp(-Math.pow((beat-.36)/.14,2))
          + .01*Math.exp(-Math.pow((beat-.67)/.17,2)));
        gl.drawArrays(gl.TRIANGLES,0,data.length/6);
        if (!motion.matches) frame=requestAnimationFrame(draw);
      };
      const redraw=() => { cancelAnimationFrame(frame); frame=requestAnimationFrame(draw); };
      const resize=new ResizeObserver(redraw); resize.observe(el);
      el.addEventListener("pointermove",move); el.addEventListener("pointerleave",leave);
      motion.addEventListener("change",redraw);
      setReady(true); redraw();
      return () => {
        cancelAnimationFrame(frame); resize.disconnect();
        el.removeEventListener("pointermove",move); el.removeEventListener("pointerleave",leave);
        motion.removeEventListener("change",redraw);
        gl.deleteBuffer(vb); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs);
      };
    } catch {
      gl.deleteBuffer(vb); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs);
    }
  }, []);
  return <div className="heart-art" aria-hidden="true">
    {!ready && <HeartFallback />}
    <canvas ref={canvas} className={ready ? "heart-canvas ready" : "heart-canvas"} />
  </div>;
}

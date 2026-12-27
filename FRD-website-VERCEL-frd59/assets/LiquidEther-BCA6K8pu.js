import{n as e,t}from"./index-fVZXByl0.js";var n=e(),r=t(),i=24e5,a=14e4,o=32,s=256,c=`#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vUv = corners[gl_VertexID] * 0.5 + 0.5;
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`,l=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 fragColor;
uniform vec2 uTexel;
`,u=`${l}
uniform sampler2D uVelocity;
uniform vec2 uSize;
uniform vec4 uSegment;
uniform vec2 uForce;
uniform float uRadius;

float segment(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
  return length(p - a - ab * t);
}

void main() {
  float d = segment(vUv * uSize, uSegment.xy, uSegment.zw) / uRadius;
  vec2 velocity = texture(uVelocity, vUv).xy + uForce * exp(-d * d * 6.0);
  fragColor = vec4(velocity, 0.0, 1.0);
}`,d=`${l}
uniform sampler2D uVelocity;
uniform float uAmount;

void main() {
  vec2 center = texture(uVelocity, vUv).xy;
  vec2 around =
    texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).xy +
    texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).xy +
    texture(uVelocity, vUv - vec2(0.0, uTexel.y)).xy +
    texture(uVelocity, vUv + vec2(0.0, uTexel.y)).xy;
  fragColor = vec4(mix(center, around * 0.25, uAmount), 0.0, 1.0);
}`,f=`${l}
uniform sampler2D uVelocity;
uniform float uWalls;

void main() {
  vec2 center = texture(uVelocity, vUv).xy;
  float left = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).x;
  float right = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).x;
  float down = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).y;
  float up = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).y;
  float edge = uWalls > 0.5 ? -1.0 : 0.0;
  if (vUv.x - uTexel.x < 0.0) left = edge * center.x;
  if (vUv.x + uTexel.x > 1.0) right = edge * center.x;
  if (vUv.y - uTexel.y < 0.0) down = edge * center.y;
  if (vUv.y + uTexel.y > 1.0) up = edge * center.y;
  fragColor = vec4(0.5 * (right - left + up - down), 0.0, 0.0, 1.0);
}`,p=`
uniform float uWalls;

float pressureAt(sampler2D field, vec2 uv) {
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  return texture(field, uv).x * mix(inside.x * inside.y, 1.0, uWalls);
}
`,m=`${l}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
${p}
void main() {
  vec2 reach = uTexel * 2.0;
  float sum =
    pressureAt(uPressure, vUv - vec2(reach.x, 0.0)) +
    pressureAt(uPressure, vUv + vec2(reach.x, 0.0)) +
    pressureAt(uPressure, vUv - vec2(0.0, reach.y)) +
    pressureAt(uPressure, vUv + vec2(0.0, reach.y));
  fragColor = vec4(sum * 0.25 - texture(uDivergence, vUv).x, 0.0, 0.0, 1.0);
}`,h=`${l}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
${p}
void main() {
  float left = pressureAt(uPressure, vUv - vec2(uTexel.x, 0.0));
  float right = pressureAt(uPressure, vUv + vec2(uTexel.x, 0.0));
  float down = pressureAt(uPressure, vUv - vec2(0.0, uTexel.y));
  float up = pressureAt(uPressure, vUv + vec2(0.0, uTexel.y));
  vec2 velocity = texture(uVelocity, vUv).xy - 0.5 * vec2(right - left, up - down);
  fragColor = vec4(velocity, 0.0, 1.0);
}`,g=`${l}
uniform sampler2D uVelocity;
uniform vec2 uStep;
uniform float uKeep;
uniform float uWalls;

vec2 at(vec2 uv) {
  vec2 outside = max(-uv, uv - 1.0) / uTexel;
  float open = clamp(1.0 - max(outside.x, outside.y) / 1.5, 0.0, 1.0);
  return texture(uVelocity, uv).xy * mix(open, 1.0, uWalls);
}

void main() {
  vec2 start = vUv - at(vUv) * uStep;
  vec2 back = start + at(start) * uStep;
  vec2 corrected = vUv - (back - vUv) * 0.5;
  vec2 origin = corrected - at(corrected) * uStep;
  vec2 a = at(origin + vec2(-0.5, -0.5) * uTexel);
  vec2 b = at(origin + vec2(0.5, -0.5) * uTexel);
  vec2 c = at(origin + vec2(-0.5, 0.5) * uTexel);
  vec2 d = at(origin + vec2(0.5, 0.5) * uTexel);
  vec2 velocity = clamp(at(origin), min(min(a, b), min(c, d)), max(max(a, b), max(c, d)));
  fragColor = vec4(velocity * uKeep, 0.0, 1.0);
}`,ee=`${l}
uniform sampler2D uVelocity;
uniform sampler2D uPalette;
uniform vec2 uSimSize;
uniform float uSpeedScale;
uniform float uLight;
uniform vec4 uBackground;

vec2 velocityAt(vec2 uv) {
  vec2 st = uv * uSimSize - 0.5;
  vec2 i = floor(st);
  vec2 f = st - i;
  vec2 f2 = f * f;
  vec2 f3 = f2 * f;
  vec2 w0 = (-f3 + 3.0 * f2 - 3.0 * f + 1.0) / 6.0;
  vec2 w1 = (3.0 * f3 - 6.0 * f2 + 4.0) / 6.0;
  vec2 w2 = (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 g0 = w0 + w1;
  vec2 g1 = w2 + w3;
  vec2 h0 = (i - 0.5 + w1 / g0) / uSimSize;
  vec2 h1 = (i + 1.5 + w3 / g1) / uSimSize;
  vec2 a = texture(uVelocity, vec2(h0.x, h0.y)).xy;
  vec2 b = texture(uVelocity, vec2(h1.x, h0.y)).xy;
  vec2 c = texture(uVelocity, vec2(h0.x, h1.y)).xy;
  vec2 d = texture(uVelocity, vec2(h1.x, h1.y)).xy;
  return g0.y * (g0.x * a + g1.x * b) + g1.y * (g0.x * c + g1.x * d);
}

void main() {
  float speed = length(velocityAt(vUv)) * uSpeedScale;
  float level = speed < 0.75 ? speed : 0.75 + 0.25 * tanh((speed - 0.75) * 4.0);
  vec3 ink = texture(uPalette, vec2(level, 0.5)).rgb;
  float alpha = level;
  if (uLight > 0.5) {
    float hollow = smoothstep(0.7, 1.6, speed);
    alpha = smoothstep(0.08, 0.5, level) * mix(0.85, 0.1, hollow);
  } else {
    float hot = 1.0 - exp(-max(speed - 0.75, 0.0) * 1.2);
    ink = mix(ink, min(ink * 1.8 + 0.06, vec3(1.0)), hot);
  }
  vec3 color = ink * alpha + uBackground.rgb * uBackground.a * (1.0 - alpha);
  float coverage = alpha + uBackground.a * (1.0 - alpha);
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  color += (grain - 0.5) / 255.0 * step(0.002, coverage);
  fragColor = vec4(clamp(color, vec3(0.0), vec3(coverage)), coverage);
}`,_=(e,t,n)=>Math.min(n,Math.max(t,e)),v=(e,t)=>.5**(t/(.35+e*e*12)),y=e=>{let t=String(e||``).trim(),n=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t);if(n){let e=n[1].length===3?n[1].replace(/./g,e=>e+e):n[1];return[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255)}let r=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(t);return r?[r[1],r[2],r[3]].map(e=>_(parseFloat(e)/255,0,1)):null},b=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4,te=e=>{let t=[];e.forEach(e=>{let n=y(e);n&&t.push(n)}),t.length||t.push([1,1,1]);let n=t.map(e=>e.map(b)),r=new Uint8Array(s*4);for(let e=0;e<s;e++){let t=_(e/255*n.length-.5,0,n.length-1),i=Math.min(Math.floor(t),Math.max(n.length-2,0)),a=Math.min(i+1,n.length-1),o=t-i,s=o*o*(3-2*o);for(let t=0;t<3;t++){let o=n[i][t]+(n[a][t]-n[i][t])*s;r[e*4+t]=Math.round(_(o,0,1)*255)}r[e*4+3]=255}return r},x=(e,t,n)=>{let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(console.error(e.getShaderInfoLog(r)),e.deleteShader(r),null)):null},S=(e,t)=>{let n=x(e,e.VERTEX_SHADER,c),r=x(e,e.FRAGMENT_SHADER,t),i=n&&r?e.createProgram():null;if(!n||!r||!i)return n&&e.deleteShader(n),r&&e.deleteShader(r),null;if(e.attachShader(i,n),e.attachShader(i,r),e.linkProgram(i),e.deleteShader(n),e.deleteShader(r),!e.getProgramParameter(i,e.LINK_STATUS))return console.error(e.getProgramInfoLog(i)),e.deleteProgram(i),null;let a={},o=e.getProgramParameter(i,e.ACTIVE_UNIFORMS);for(let t=0;t<o;t++){let n=e.getActiveUniform(i,t);n&&(a[n.name]=e.getUniformLocation(i,n.name))}return{program:i,uniforms:a}},C=({colors:e=[`#5227FF`,`#FF9FFC`,`#B497CF`],intensity:t=1,mouseForce:c=20,cursorSize:l=100,persistence:p=.75,viscosity:b=0,resolution:x=.5,bounceEdges:C=!1,clickBurst:w=!0,autoDemo:T=!0,autoSpeed:E=.5,autoIntensity:D=2.2,autoResumeDelay:O=1e3,intro:k=!0,lightMode:A=!1,backgroundColor:j=`transparent`,maxDevicePixelRatio:M=2,className:N=``,style:P})=>{let F=(0,n.useRef)(null),ne=(0,n.useRef)(null),I=(0,n.useRef)(null),[L,re]=(0,n.useState)(0),R=Array.isArray(e)?e:[e],z=j===`transparent`?null:y(j),B={colors:R,paletteKey:R.join(`,`),intensity:Math.max(0,t),force:Math.max(0,c),radius:_(l,4,600),persistence:_(p,0,1),viscosity:_(b,0,1),resolution:_(x,.05,1),walls:C,clickBurst:w,autoDemo:T,autoSpeed:Math.max(0,E),autoIntensity:Math.max(0,D),autoResumeDelay:Math.max(0,O),intro:k,light:A,background:z?[...z,1]:[0,0,0,0],maxRatio:_(M,.5,3)},V=(0,n.useRef)(B);return V.current=B,(0,n.useEffect)(()=>{I.current?.()}),(0,n.useEffect)(()=>{let e=F.current,t=ne.current;if(!e||!t)return;let n=t.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:`high-performance`});if(!n||!n.getExtension(`EXT_color_buffer_float`)&&!n.getExtension(`EXT_color_buffer_half_float`))return;let r={splat:S(n,u),smooth:S(n,d),divergence:S(n,f),pressure:S(n,m),project:S(n,h),advect:S(n,g),display:S(n,ee)};if(Object.values(r).some(e=>!e))return;let c=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,l=n.createVertexArray(),p={width:1,height:1},y={width:0,height:0},b={},x={x:0,y:0,fromX:0,fromY:0,dx:0,dy:0,inside:!1,ready:!1,moved:!1,last:0},C={phase:Math.random()*100,x:0,y:0,ready:!1,ramp:0},w={active:V.current.intro&&!c&&L===0,time:0},T=[],E=[],D=1,O=-1/0,k=0,A=0,j=!0,M=document.visibilityState!==`hidden`,N=!1,P=``,R=n.createTexture();n.bindTexture(n.TEXTURE_2D,R),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE);let z=e=>{e.paletteKey!==P&&(P=e.paletteKey,n.bindTexture(n.TEXTURE_2D,R),n.texImage2D(n.TEXTURE_2D,0,n.RGBA8,s,1,0,n.RGBA,n.UNSIGNED_BYTE,te(e.colors)))},B=(e,t,r)=>{let i=n.createTexture();n.bindTexture(n.TEXTURE_2D,i),n.texImage2D(n.TEXTURE_2D,0,r===2?n.RG16F:n.R16F,e,t,0,r===2?n.RG:n.RED,n.HALF_FLOAT,null),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE);let a=n.createFramebuffer();return n.bindFramebuffer(n.FRAMEBUFFER,a),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,i,0),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT),{texture:i,framebuffer:a}},H=()=>{Object.keys(b).forEach(e=>{n.deleteTexture(b[e].texture),n.deleteFramebuffer(b[e].framebuffer),delete b[e]})},U=()=>{let r=V.current,o=e.getBoundingClientRect(),s=Math.max(1,o.width),c=Math.max(1,o.height),l=Math.min(window.devicePixelRatio||1,r.maxRatio,Math.sqrt(i/(s*c))),u=Math.max(1,Math.round(s*l)),d=Math.max(1,Math.round(c*l));(t.width!==u||t.height!==d)&&(t.width=u,t.height=d),p.width=s,p.height=c;let f=r.resolution*.5,m=f*Math.min(1,Math.sqrt(a/(s*c*f*f))),h=_(Math.round(s*m),16,1024),g=_(Math.round(c*m),16,1024);(h!==y.width||g!==y.height)&&(H(),y.width=h,y.height=g,b.velocity=B(h,g,2),b.velocityNext=B(h,g,2),b.divergence=B(h,g,1),b.pressure=B(h,g,1),b.pressureNext=B(h,g,1),n.bindFramebuffer(n.FRAMEBUFFER,null))},W=(e,t)=>{let n=b[e];b[e]=b[t],b[t]=n},G=(e,t,r)=>{n.activeTexture(n.TEXTURE0+e),n.bindTexture(n.TEXTURE_2D,t),n.uniform1i(r,e)},K=(e,t,r)=>{n.useProgram(e.program),n.uniform2f(e.uniforms.uTexel,1/y.width,1/y.height),r(e.uniforms),n.bindFramebuffer(n.FRAMEBUFFER,t?t.framebuffer:null),n.drawArrays(n.TRIANGLES,0,3)},ie=(e,t)=>{n.viewport(0,0,y.width,y.height);let i=+!!e.walls;T.forEach(e=>{K(r.splat,b.velocityNext,t=>{G(0,b.velocity.texture,t.uVelocity),n.uniform2f(t.uSize,p.width,p.height),n.uniform4f(t.uSegment,e.ax,e.ay,e.bx,e.by),n.uniform2f(t.uForce,e.vx,e.vy),n.uniform1f(t.uRadius,e.radius)}),W(`velocity`,`velocityNext`)}),T.length=0;let a=Math.ceil(e.viscosity*4);for(let t=0;t<a;t++)K(r.smooth,b.velocityNext,r=>{G(0,b.velocity.texture,r.uVelocity),n.uniform1f(r.uAmount,Math.min(1,e.viscosity*4-t)*.9)}),W(`velocity`,`velocityNext`);K(r.divergence,b.divergence,e=>{G(0,b.velocity.texture,e.uVelocity),n.uniform1f(e.uWalls,i)});for(let e=0;e<o;e++)K(r.pressure,b.pressureNext,e=>{G(0,b.pressure.texture,e.uPressure),G(1,b.divergence.texture,e.uDivergence),n.uniform1f(e.uWalls,i)}),W(`pressure`,`pressureNext`);K(r.project,b.velocityNext,e=>{G(0,b.pressure.texture,e.uPressure),G(1,b.velocity.texture,e.uVelocity),n.uniform1f(e.uWalls,i)}),W(`velocity`,`velocityNext`),K(r.advect,b.velocityNext,r=>{G(0,b.velocity.texture,r.uVelocity),n.uniform2f(r.uStep,t/p.width,t/p.height),n.uniform1f(r.uKeep,v(e.persistence,t)),n.uniform1f(r.uWalls,i)}),W(`velocity`,`velocityNext`)},q=e=>{n.viewport(0,0,t.width,t.height),K(r.display,null,t=>{G(0,b.velocity.texture,t.uVelocity),G(1,R,t.uPalette),n.uniform2f(t.uSimSize,y.width,y.height),n.uniform1f(t.uSpeedScale,1.25*e.intensity/(.84*Math.max(p.width,p.height))),n.uniform1f(t.uLight,+!!e.light),n.uniform4f(t.uBackground,e.background[0],e.background[1],e.background[2],e.background[3])})},ae=e=>{let t=.62*Math.sin(e*.83+1.3)+.38*Math.sin(e*1.71+.4),n=.6*Math.sin(e*1.07+2.1)+.4*Math.cos(e*.61+.7);return[(.5+.41*t)*p.width,(.5+.41*n)*p.height]},J=e=>{let t=1-(1-_(e/1.4,0,1))**3,n=-.6+t*3.6,r=.08+.3*t;return[(.5+Math.cos(n)*r*1.1)*p.width,(.5+Math.sin(n)*r*(p.width/p.height)*.75)*p.height]},Y=(e,t,n,r,i)=>{typeof window<`u`&&window.__liqRec&&(window.__liqStrokes=(window.__liqStrokes||0)+1),T.push({ax:e[0],ay:e[1],bx:t[0],by:t[1],vx:_((t[0]-e[0])/n*r,-6e3,6e3),vy:_((t[1]-e[1])/n*r,-6e3,6e3),radius:i})},X=e=>{if(k=0,N)return;let t=V.current;z(t);let r=_((e-A)/1e3||0,0,1/30);A=Math.max(A,e);let i=Math.min(1,r*60);if(w.active&&r>0){let e=J(w.time);w.time+=r;let n=Math.sin(Math.min(1,w.time/1.4)*Math.PI);Y(e,J(w.time),r,.2*n,t.radius),D=1,w.time>1.4&&(w.active=!1)}else if(t.autoDemo&&!c&&r>0){C.ramp=Math.min(1,C.ramp+r/.8),C.phase+=r*t.autoSpeed*1.6;let e=ae(C.phase);if(C.ready){let n=.3+.7*(.5+.5*Math.sin(C.phase*2.6))**2,a=t.force/20*.45*t.autoIntensity*C.ramp*C.ramp*n*i;Y([C.x,C.y],e,r,a,t.radius)}C.x=e[0],C.y=e[1],C.ready=!0,D=1}else C.ramp=0;if(x.moved&&r>0){x.moved=!1;let n=Math.max(e-x.last,8)/1e3;Y([x.fromX,x.fromY],[x.x,x.y],n,t.force/20*.15*i,t.radius),x.fromX=x.x,x.fromY=x.y,x.last=e,D=1}let a=E.shift();a&&T.push(a),n.bindVertexArray(l),n.disable(n.BLEND),r>0&&ie(t,r),q(t),D*=v(t.persistence,r),(w.active||t.autoDemo&&!c||D>.002||E.length>0||x.moved)&&j&&M&&(k=requestAnimationFrame(X))},Z=()=>{!k&&!N&&j&&M&&(A=performance.now(),k=requestAnimationFrame(X))};I.current=()=>{U(),q(V.current),Z()};let oe=t=>{let n=e.getBoundingClientRect();return{x:t.clientX-n.left,y:n.bottom-t.clientY,inside:t.clientX>=n.left&&t.clientX<=n.right&&t.clientY>=n.top&&t.clientY<=n.bottom}},se=e=>{let t=oe(e);if(x.inside=t.inside,!t.inside){x.ready=!1;return}O=performance.now(),w.active=!1,x.ready||=(x.fromX=t.x,x.fromY=t.y,x.x=t.x,x.y=t.y,x.last=O,!0);let n=t.x-x.x,r=t.y-x.y;Math.hypot(n,r)>.5&&(x.dx=x.dx*.7+n*.3,x.dy=x.dy*.7+r*.3),x.x=t.x,x.y=t.y,x.moved=!0,Z()},ce=e=>{let t=V.current,n=oe(e);if(!n.inside||(O=performance.now(),!t.clickBurst||c))return;let r=Math.hypot(x.dx,x.dy)>1?Math.atan2(x.dy,x.dx):Math.random()*Math.PI*2,i=Math.cos(r),a=Math.sin(r),o=t.radius*.5,s=1400*(t.force/20);E.push({ax:n.x-i*o,ay:n.y-a*o,bx:n.x+i*o,by:n.y+a*o,vx:i*s,vy:a*s,radius:t.radius*.9}),E.length>4&&E.shift(),D=1,Z()},Q=()=>{x.inside=!1,x.ready=!1},$=e=>{e.pointerType!==`mouse`&&Q()};window.addEventListener(`pointermove`,se,{passive:!0}),window.addEventListener(`pointerdown`,ce,{passive:!0}),window.addEventListener(`pointerup`,$,{passive:!0}),window.addEventListener(`pointercancel`,$,{passive:!0}),document.documentElement.addEventListener(`pointerleave`,Q);let le=e=>{e.preventDefault(),N=!0,cancelAnimationFrame(k),k=0},ue=()=>re(e=>e+1);t.addEventListener(`webglcontextlost`,le),t.addEventListener(`webglcontextrestored`,ue);let de=new ResizeObserver(()=>{U(),q(V.current),Z()});de.observe(e);let fe=new IntersectionObserver(e=>{j=e.some(e=>e.isIntersecting),Z()});fe.observe(e);let pe=()=>{M=document.visibilityState!==`hidden`,Z()};return document.addEventListener(`visibilitychange`,pe),U(),Z(),()=>{cancelAnimationFrame(k),I.current=null,de.disconnect(),fe.disconnect(),window.removeEventListener(`pointermove`,se),window.removeEventListener(`pointerdown`,ce),window.removeEventListener(`pointerup`,$),window.removeEventListener(`pointercancel`,$),document.documentElement.removeEventListener(`pointerleave`,Q),document.removeEventListener(`visibilitychange`,pe),t.removeEventListener(`webglcontextlost`,le),t.removeEventListener(`webglcontextrestored`,ue),n.isContextLost()||(H(),n.deleteTexture(R),n.deleteVertexArray(l),Object.values(r).forEach(e=>n.deleteProgram(e.program)))}},[L]),(0,r.jsx)(`div`,{ref:F,className:`liquid-ether${N?` ${N}`:``}`,style:P,children:(0,r.jsx)(`canvas`,{ref:ne,className:`liquid-ether__canvas`,"aria-hidden":`true`})})};export{C as default};
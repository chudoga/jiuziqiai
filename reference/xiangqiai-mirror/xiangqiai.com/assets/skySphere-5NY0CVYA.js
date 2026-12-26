const Y=(38*Math.PI/180).toFixed(4),V=(12*Math.PI/180).toFixed(4),O=(4*Math.PI/180).toFixed(4),F=512,C=256,W=4,G=5,$=25,Z="attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }",K=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uTex;
uniform float uCanvasH;
uniform float uDpr;
uniform vec2 uCenter;
uniform float uF;
uniform vec2 uYaw;
uniform float uV;
uniform vec3 uTop;
uniform vec3 uBottom;
uniform vec2 uTexSize;
uniform float uHigh;
uniform float uSharp;
uniform vec2 uPitch;
uniform float uNadir;
uniform sampler2D uSoft;
// Catmull-Rom 取样（16 个点并成 9 次双线性读）：放大时比双线性清楚，边缘不发虚
vec3 crisp(vec2 uv) {
    vec2 pos = uv * uTexSize;
    vec2 p1 = floor(pos - 0.5) + 0.5;
    vec2 f = pos - p1;
    vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
    vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
    vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
    vec2 w3 = f * f * (-0.5 + 0.5 * f);
    vec2 w12 = w1 + w2;
    vec2 t0 = (p1 - 1.0) / uTexSize;
    vec2 t3 = (p1 + 2.0) / uTexSize;
    vec2 t12 = (p1 + w2 / w12) / uTexSize;
    vec3 c = texture2D(uTex, vec2(t0.x, t0.y)).rgb * (w0.x * w0.y) + texture2D(uTex, vec2(t12.x, t0.y)).rgb * (w12.x * w0.y)
        + texture2D(uTex, vec2(t3.x, t0.y)).rgb * (w3.x * w0.y) + texture2D(uTex, vec2(t0.x, t12.y)).rgb * (w0.x * w12.y)
        + texture2D(uTex, vec2(t12.x, t12.y)).rgb * (w12.x * w12.y) + texture2D(uTex, vec2(t3.x, t12.y)).rgb * (w3.x * w12.y)
        + texture2D(uTex, vec2(t0.x, t3.y)).rgb * (w0.x * w3.y) + texture2D(uTex, vec2(t12.x, t3.y)).rgb * (w12.x * w3.y)
        + texture2D(uTex, vec2(t3.x, t3.y)).rgb * (w3.x * w3.y);
    // 锐化：和上下左右各一个像素的平均比，把差拉大一点；结果夹在这几个点的最小、最大之间，边上不出白边黑边
    vec2 px = 1.0 / uTexSize;
    vec3 a = texture2D(uTex, uv + vec2(px.x, 0.0)).rgb;
    vec3 b = texture2D(uTex, uv - vec2(px.x, 0.0)).rgb;
    vec3 d = texture2D(uTex, uv + vec2(0.0, px.y)).rgb;
    vec3 e = texture2D(uTex, uv - vec2(0.0, px.y)).rgb;
    vec3 lo = min(c, min(min(a, b), min(d, e)));
    vec3 hi = max(c, max(max(a, b), max(d, e)));
    return clamp(c + uSharp * (c - (a + b + d + e) * 0.25), lo, hi);
}
// 这个方向（世界坐标：x 右、y 朝看的人、z 上，同 chess/view3d.mjs）在全景图上的哪一点；t = 竖向（0 顶 1 底，可以出界）
vec2 dirUV(vec3 dir, out float t) {
    float theta = atan(dir.x, -dir.y + 1e-6);
    float el = atan(dir.z, length(dir.xy) + 1e-6);
    t = 0.5 - el / uV;
    return vec2(theta / 6.2831853 + 0.5, clamp(t, 0.001, 0.999));
}
void main() {
    vec2 p = vec2(gl_FragCoord.x, uCanvasH - gl_FragCoord.y) / uDpr;
    float xc = (p.x - uCenter.x) / uF;
    float yc = (p.y - uCenter.y) / uF;
    // 这个像素的视线（往前 1、往右 xc、往下 yc）：先跟着相机往下看 uPitch（绕右手边那根轴），再按朝向转过去。
    // fwd / up = 视线在水平正前方、竖直向上的分量；端平（uPitch = (1, 0)）时 fwd = 1、up = -yc，和原来逐像素一样
    float fwd = uPitch.x - yc * uPitch.y;
    float up = -(uPitch.y + yc * uPitch.x);
    vec3 dir = vec3(uYaw.y * fwd + uYaw.x * xc, uYaw.y * xc - uYaw.x * fwd, up);
    float t;
    vec2 uv = dirUV(dir, t);
    vec3 c = uHigh > 0.5 ? crisp(uv) : texture2D(uTex, uv).rgb;
    // 天底：离它 NADIR_ZONE 以内渐渐换成球面上柔过的那张小图（uSoft，离 NADIR_INNER 以内全换），最中间一小圈（NADIR_CORE）融成下半圈的平均色。
    // 全景图在天底捏成一点、自拍的 360° 照片脚下有三脚架或拼接痕，往下看时就在棋盘四周；柔过以后只剩明暗起伏，跟着背景一起转。
    // 只在往下看时有（uNadir 按背景往下看多少给，端平时 0，这一段整个跳过）
    if (uNadir > 0.0) {
        float n = 1.5707963 + atan(dir.z, length(dir.xy) + 1e-6);
        float k = uNadir * (1.0 - smoothstep(${V}, ${Y}, n));
        if (k > 0.0) {
            c = mix(c, texture2D(uSoft, uv).rgb, k);
            c = mix(c, uBottom, uNadir * (1.0 - smoothstep(${O}, ${O} * 2.5, n)));
        }
    }
    float over = max(t - 1.0, -t) * uV;
    vec3 edge = t > 0.5 ? uBottom : uTop;
    gl_FragColor = vec4(mix(c, edge, smoothstep(0.0, 0.35, over)), 1.0);
}`,B=t=>{const u=2**Math.max(6,Math.ceil(Math.log2(Math.max(64,t))));return u>64&&t<=u/2*1.1?u/2:u};function H(t,u,e){const c=t.createShader(u);if(t.shaderSource(c,e),t.compileShader(c),!t.getShaderParameter(c,t.COMPILE_STATUS))throw new Error(t.getShaderInfoLog(c)||"shader");return c}function Q(t){for(let u=3;u<t.length;u+=4)if(t[u]>0)return!0;return!1}function z(t,u,e){let c=0,d=0,m=0,T=0;for(const I of e)for(let o=0;o<u;o++){const g=(I*u+o)*4;c+=t[g],d+=t[g+1],m+=t[g+2],T++}return T?[c/T/255,d/T/255,m/T/255]:[.5,.5,.5]}function j(t,u,e,c){const d=W/360*u,m=new Float32Array(u*3),T=new Float32Array(Math.max(u,e)*3),I=(o,g,a,i,n)=>{const l=Math.min(Math.floor(a/2)-1,Math.max(0,Math.round(i)));if(!(l<=0))for(let E=0;E<2;E++){for(let f=0;f<a;f++)o(f,m,f*3);for(let f=0;f<3;f++){let _=0,S=0;const p=h=>n?(h%a+a)%a:Math.max(0,Math.min(a-1,h));for(let h=-l;h<=l;h++)_+=m[p(h)*3+f],S++;for(let h=0;h<a;h++)T[h*3+f]=_/S,_+=m[p(h+l+1)*3+f]-m[p(h-l)*3+f]}for(let f=0;f<a;f++)g(f,T,f*3)}};for(let o=0;o<e;o++){const g=(.5-(o+.5)/e)*c,a=o*u*4;I((i,n,l)=>{n[l]=t[a+i*4],n[l+1]=t[a+i*4+1],n[l+2]=t[a+i*4+2]},(i,n,l)=>{t[a+i*4]=n[l],t[a+i*4+1]=n[l+1],t[a+i*4+2]=n[l+2]},u,Math.min(u/2,d/Math.max(.02,Math.cos(g))),!0)}for(let o=0;o<u;o++)I((g,a,i)=>{const n=(g*u+o)*4;a[i]=t[n],a[i+1]=t[n+1],a[i+2]=t[n+2]},(g,a,i)=>{const n=(g*u+o)*4;t[n]=a[i],t[n+1]=a[i+1],t[n+2]=a[i+2]},e,d*e/u*(Math.PI*2/c),!1)}function q(t,{maxSide:u=4096}={}){let e=null;try{e=t.getContext("webgl",{alpha:!1,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!1})||t.getContext("experimental-webgl")}catch{e=null}if(!e)return null;let c,d,m,T;try{if(c=e.createProgram(),e.attachShader(c,H(e,e.VERTEX_SHADER,Z)),e.attachShader(c,H(e,e.FRAGMENT_SHADER,K)),e.linkProgram(c),!e.getProgramParameter(c,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(c)||"link")}catch(r){return console.warn("[sky] 着色器建不起来",r),null}e.useProgram(c),d=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,d),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);const I=e.getAttribLocation(c,"a");e.enableVertexAttribArray(I),e.vertexAttribPointer(I,2,e.FLOAT,!1,0,0);const o={};for(const r of["uTex","uCanvasH","uDpr","uCenter","uF","uYaw","uV","uTop","uBottom","uTexSize","uHigh","uSharp","uPitch","uNadir","uSoft"])o[r]=e.getUniformLocation(c,r);const g=Math.min(u,e.getParameter(e.MAX_TEXTURE_SIZE)||2048);let a=!0;try{const r=e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT);a=!!r&&r.precision>0}catch{a=!1}let i=!1,n=!1,l=!1,E=!1,f=!1,_=null,S=[1,1],p={v:Math.PI,top:[.5,.5,.5],bottom:[.5,.5,.5]};const h=r=>{r.preventDefault(),n=!0,i=!1,E=!1,f=!1,_=null};t.addEventListener("webglcontextlost",h);const k=()=>{if(E||f||!_||n)return E;try{const r=document.createElement("canvas");r.width=F,r.height=C;const s=r.getContext("2d");if(!s)return f=!0,!1;s.imageSmoothingQuality="high",s.drawImage(_,0,0,F,C),s.globalCompositeOperation="destination-over",s.fillStyle="#fff",s.fillRect(0,0,F,C),s.globalCompositeOperation="source-over";const w=s.getImageData(0,0,F,C);j(w.data,F,C,p.v),s.putImageData(w,0,0),T||(T=e.createTexture()),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,T),e.texImage2D(e.TEXTURE_2D,0,e.RGB,e.RGB,e.UNSIGNED_BYTE,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0),E=e.getError()===e.NO_ERROR,E||(f=!0),r.width=0}catch{e.activeTexture(e.TEXTURE0),E=!1,f=!0}return E};return{get ready(){return i&&!n},get lost(){return n},get ground(){return i&&!n?p.bottom.map(r=>r*255):null},get blank(){return l},setImage(r){if(n)return!1;const s=r.naturalWidth||r.width,w=r.naturalHeight||r.height;if(!(s>0&&w>0))return!1;l=!1;const X=(y,R)=>{const D=document.createElement("canvas");D.width=y,D.height=R;const x=D.getContext("2d");if(!x)return!1;try{x.imageSmoothingQuality="high",x.drawImage(r,0,0,y,R);const v=document.createElement("canvas");v.width=128,v.height=64;const P=v.getContext("2d");if(P.drawImage(D,0,0,128,64),!Q(P.getImageData(0,0,128,64).data))return v.width=0,x.fillStyle="#fff",x.fillRect(y-1,R-1,1,1),x.getImageData(y-1,R-1,1,1).data[3]===255&&(l=!0),!1;x.globalCompositeOperation="destination-over",x.fillStyle="#fff",x.fillRect(0,0,y,R),x.globalCompositeOperation="source-over",P.clearRect(0,0,128,64),P.drawImage(D,0,0,128,64);const N=P.getImageData(0,0,128,64).data;v.width=0,m||(m=e.createTexture()),e.bindTexture(e.TEXTURE_2D,m),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1);for(let U=0;U<8&&e.getError()!==e.NO_ERROR;U++);if(e.texImage2D(e.TEXTURE_2D,0,e.RGB,e.RGB,e.UNSIGNED_BYTE,D),e.getError()!==e.NO_ERROR||e.isContextLost())return!1;e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR);const b=2*Math.PI*w/s;return E=!1,f=!1,_=r,p={v:b,top:z(N,128,[0,1,2,3]),bottom:z(N,128,[60,61,62,63])},!0}catch{return!1}finally{D.width=0}};let A=Math.min(g,B(s)),M=Math.min(g,B(w*A/s));for(;!X(A,M);){if(l||n||A<=2048)return i=!1,!1;A/=2,M=Math.max(64,M/2)}return S=[A,M],i=!0,!0},render({width:r,height:s,dpr:w,cx:X,cy:A,f:M,yaw:y,pitch:R=0,quality:D="fast"}){if(!i||n)return!1;const x=Math.max(1,Math.round(r*w)),v=Math.max(1,Math.round(s*w));t.width!==x&&(t.width=x),t.height!==v&&(t.height=v);const P=R*180/Math.PI,N=Math.max(0,Math.min(1,(P-G)/($-G)));N>0&&!E&&!f&&k(),e.viewport(0,0,x,v),e.useProgram(c),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,m),e.uniform1i(o.uTex,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,E?T:m),e.uniform1i(o.uSoft,1),e.activeTexture(e.TEXTURE0),e.uniform1f(o.uCanvasH,v),e.uniform1f(o.uDpr,x/r),e.uniform2f(o.uCenter,X,A),e.uniform1f(o.uF,M),e.uniform2f(o.uYaw,Math.cos(y),Math.sin(y)),e.uniform2f(o.uPitch,R?Math.cos(R):1,R?Math.sin(R):0),e.uniform1f(o.uNadir,E?N*N*(3-2*N):0),e.uniform1f(o.uV,p.v),e.uniform3f(o.uTop,...p.top),e.uniform3f(o.uBottom,...p.bottom);const b=M*(x/r)/(S[0]/(Math.PI*2)),U=D==="high"&&a&&b>.9,L=Math.max(0,Math.min(1.2,(b-.7)*1.4));return e.uniform2f(o.uTexSize,S[0],S[1]),e.uniform1f(o.uHigh,U?1:0),e.uniform1f(o.uSharp,U?b>2?Math.max(.5,L-(b-2)*.45):L:0),e.drawArrays(e.TRIANGLE_STRIP,0,4),!0},dispose(){t.removeEventListener("webglcontextlost",h);try{m&&e.deleteTexture(m),T&&e.deleteTexture(T),d&&e.deleteBuffer(d),e.deleteProgram(c);const r=e.getExtension("WEBGL_lose_context");r&&r.loseContext()}catch{}i=!1,E=!1,f=!1,_=null}}}export{q as createSkySphere};

/* A dependency-free, static WebGL diorama. Rendering is on-demand, not an
   idle animation, so keyboard, reduced-motion and low-power use stay usable. */
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const v3=(x=0,y=0,z=0)=>[x,y,z];
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n)};
const add=(a,b)=>a.map((x,i)=>x+b[i]);
const scale=(a,k)=>a.map(x=>x*k);
const hex=c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255];
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
function multiply(a,b){let d=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)d[c*4+r]+=a[k*4+r]*b[c*4+k];return d;}
function transform(m,v){return [0,1,2,3].map(r=>v.reduce((s,x,i)=>s+m[i*4+r]*x,0));}
function perspective(fov,aspect,near,far){let f=1/Math.tan(fov/2),n=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*n,-1,0,0,2*far*near*n,0]);}
function lookAt(eye,target){const z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x);
return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);}
const marks={
  qujing:[-2.95,1.80,.98],
  'visual-tutor':[.04,2.60,-2.32],
  'collection-wiki':[-3.62,3.37,-1.89],
  ros2:[2.16,1.16,1.08],
  'validation-lab':[2.95,2.63,-2.48],
  future:[3.72,1.70,2.38],
};

function buildRoom(){
 const solid=[],shadow=[],texturePlanes=[];
 const vertex=(list,p,n,c,e=0,a=1)=>list.push(...p,...n,...c,e,a);
 const triangle=(p1,p2,p3,n,c,e=0,a=1,list=solid)=>[p1,p2,p3].forEach(p=>vertex(list,p,n,c,e,a));
 const quad=(p1,p2,p3,p4,n,c,e=0,list=solid)=>{triangle(p1,p2,p3,n,c,e,1,list);triangle(p1,p3,p4,n,c,e,1,list);};
 const box=(x,y,z,w,h,d,c,e=0,ry=0)=>{
   const p=(i,j,k)=>[x+i*w/2*Math.cos(ry)+k*d/2*Math.sin(ry),y+j*h/2,z+k*d/2*Math.cos(ry)-i*w/2*Math.sin(ry)];
   const n=(i,j,k)=>[i*Math.cos(ry)+k*Math.sin(ry),j,k*Math.cos(ry)-i*Math.sin(ry)];
   const C=hex(c);
   const q=(a,b,c,d,normal)=>quad(p(...a),p(...b),p(...c),p(...d),n(...normal),C,e);
   q([-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1],[0,1,0]);q([-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1],[0,-1,0]);
   q([-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],[0,0,1]);q([1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1],[0,0,-1]);
   q([1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1],[1,0,0]);q([-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,0,0]);
 };
 const cyl=(x,y,z,r1,r2,h,c,axis='y',e=0,seg=24)=>{
   const origin=[x,y,z],ax=axis==='x'?[1,0,0]:axis==='z'?[0,0,1]:[0,1,0],
         u=axis==='x'?[0,0,1]:[1,0,0],v=cross(ax,u),C=hex(c);
   const pt=(t,s,r)=>add(add(origin,scale(ax,t*h/2)),add(scale(u,Math.cos(s)*r),scale(v,Math.sin(s)*r)));
   for(let i=0;i<seg;i++){const a=i*Math.PI*2/seg,b=(i+1)*Math.PI*2/seg;
     const n=norm(add(scale(u,Math.cos((a+b)/2)),scale(v,Math.sin((a+b)/2))));
     quad(pt(-1,a,r1),pt(-1,b,r1),pt(1,b,r2),pt(1,a,r2),n,C,e);
     triangle(add(origin,scale(ax,h/2)),pt(1,a,r2),pt(1,b,r2),ax,C,e);
     triangle(add(origin,scale(ax,-h/2)),pt(-1,b,r1),pt(-1,a,r1),scale(ax,-1),C,e);
   }
 };
 const line=(a,b,thick,c,e=0)=>{
   // A bevel-free rectangular rod, aligned in 3D (used for plant stems and lamp).
   const axis=norm(sub(b,a)),tmp=Math.abs(axis[1])>.85?[1,0,0]:[0,1,0],u=norm(cross(axis,tmp)),v=norm(cross(axis,u));
   const corner=(p,i,j)=>add(p,add(scale(u,i*thick/2),scale(v,j*thick/2)));
   const c0=hex(c);
   for(const [i,j,k,l,n] of [[1,1,-1,1,v],[-1,1,-1,-1,scale(u,-1)],[-1,-1,1,-1,scale(v,-1)],[1,-1,1,1,u]]){
     quad(corner(a,i,j),corner(a,k,l),corner(b,k,l),corner(b,i,j),n,c0,e);
   }
 };
 const floorShadow=(x,z,rx,rz,a=.28,y=.052)=>{
   const col=hex(0x040910),N=30;
   for(let i=0;i<N;i++){const a0=i*Math.PI*2/N,a1=(i+1)*Math.PI*2/N;
     const p=(t,r)=>[x+Math.cos(t)*rx*r,y,z+Math.sin(t)*rz*r];
     vertex(shadow,[x,y,z],[0,1,0],col,1,a);vertex(shadow,p(a0,1),[0,1,0],col,1,0);vertex(shadow,p(a1,1),[0,1,0],col,1,0);}
 };
 const screen=(x,y,z,w,h,url,accent=0x89f5de)=>{
   box(x,y,z,w+.16,h+.16,.11,0x182331);box(x,y,z+.071,w,h,.015,0x26394d,.4);
   box(x,y-h/2-.035,z+.079,w*.86,.025,.009,accent,1);
   texturePlanes.push({x,y,z:z+.085,w,h,url});
 };
 const plant=(x,y,z,s=1)=>{
   cyl(x,y+.15*s,z,.17*s,.23*s,.3*s,0x556f83);
   for(let i=0;i<8;i++){let a=i*2.399,tip=[x+Math.cos(a)*(.22+.08*(i%3))*s,y+(.48+.17*(i%3))*s,z+Math.sin(a)*.26*s];
     line([x,y+.25*s,z],tip,.018*s,0x75a89c);
     const n=norm([Math.cos(a),.5,Math.sin(a)]),u=norm(cross(n,[0,1,0]));
     const mid=add(tip,[0,.09*s,0]),outer=add(tip,scale(n,.18*s));quad(tip,add(mid,scale(u,.09*s)),outer,sub(mid,scale(u,.09*s)),norm([n[0],.8,n[2]]),hex(i%2?0x5fb88f:0x83caa9));
   }
 };
 // Dais and timber-toned technical floor with brass front edge.
 box(0,-.18,-.05,9.62,.34,7.82,0x182333);
 box(0,-.01,-.05,9.50,.075,7.70,0x7b6965);
 box(0,-.12,3.81,9.38,.035,.018,0x79e8d7,.7);
 for(let i=0;i<16;i++){
   const x=-4.45+i*.585;
   for(let j=0;j<4;j++){
     let z=-2.92+j*1.90+(i%2?0.1:0);
     box(x,.037,z,.57,.018,1.875,[0x686f7d,0x626c7a,0x657081,0x5c6674][(i*7+j*5)%4]);
   }
 }
 // Open cutaway, back + left walls. Wall paneling and luminous cornice.
 box(0,1.83,-3.80,9.55,3.65,.16,0x26394a);
 box(-4.72,1.83,.0,.16,3.65,7.75,0x2a394d);
 box(0,3.62,-3.68,9.35,.035,.045,0x8df3dd,.95);
 box(-4.59,3.62,.05,.045,.035,7.54,0x8df3dd,.95);
 box(0,.15,-3.68,9.35,.18,.06,0x142536);
 box(-4.59,.15,.05,.06,.18,7.54,0x142536);
 for(let i=0;i<7;i++){
   box(-4.1+i*1.36,1.88,-3.70,.018,3.32,.012,0x506576);
 }
 for(let i=0;i<6;i++){box(-4.62,1.88,-3.1+i*1.22,.012,3.32,.018,0x506576);}
 // Left wall tall window, exterior stars / skyline represented geometrically.
 box(-4.60,2.32,.45,.12,1.65,2.36,0x14232f);
 box(-4.52,2.32,.45,.025,1.48,2.18,0x243e63,.30);
 for(let i=0;i<8;i++){
   const h=.28+(i%4)*.17;
   box(-4.495,1.60+h/2,-.48+i*.23,.02,h,.15,0x233047,.08);
   for(let k=0;k<2;k++)for(let l=0;l<2;l++)box(-4.481,1.65+k*.13,-.53+i*.23+l*.068,.012,.032,.034,0x9ee0d8,.7);
 }
 box(-4.49,2.32,.45,.035,1.48,.035,0x8a9bae);
 box(-4.49,2.32,.45,.035,.035,2.18,0x718aa4);
 for(let n=0;n<9;n++)box(-4.476,2.48+((n*123)%8)*.072,-.51+((n*91)%24)*.082,.014,.012,.012,0xc2efe6,.95);
 box(-4.48,1.54,.45,.16,.09,2.44,0x73889a);
 // Left rear BOOKSHELF and knowledge archive exhibit.
 box(-3.62,1.52,-2.53,1.8,2.96,.66,0x334252);
 box(-4.44,1.51,-2.10,.10,2.96,.79,0x657480);box(-2.81,1.51,-2.10,.10,2.96,.79,0x657480);
 for(let i=0;i<5;i++)box(-3.62,.22+i*.67,-2.10,1.70,.07,.79,0x927c69);
 for(let r=0;r<3;r++){
   for(let j=0;j<7;j++){
     let x=-4.27+j*.21,hh=.28+((j*3+r*7)%5)*.05,y=.27+r*.67+hh/2,z=-1.96;
     box(x,y,z,.15,hh,.23,[0x789cbb,0xad9ac9,0x5ea49f,0xd3ab78,0x8d879f][(j+r)%5]);
     box(x,y+hh*.22,z+.122,.12,.016,.006,0xdbd7c4,.25);
   }
 }
 for(let j=0;j<3;j++){
   box(-4.03+j*.4,2.43,-2.05,.34,.32,.48,0x304259);
   box(-4.03+j*.4,2.47,-1.805,.11,.025,.012,0x80e3d3,.6);
 }
 plant(-3.62,2.98,-2.17,.66);
 floorShadow(-3.62,-2.15,1.3,.9);
 // Center teaching workstation. Walnut desktop, monitor (actual public screenshot).
 box(.18,1.04,-2.57,3.10,.14,1.36,0xad8f75);
 for(const x of [-1.15,1.51])for(const z of [-3.08,-2.02])box(x,.53,z,.12,1.00,.12,0x223043);
 box(.22,.38,-3.06,2.67,.08,.08,0x304259);
 screen(.04,1.92,-2.91,1.66,.96,'/images/tutor/kepler.webp');
 box(.04,1.29,-2.96,.17,.41,.13,0x27394b);box(.04,1.145,-2.84,.62,.09,.45,0x35485b);
 box(.0,1.14,-2.23,.73,.045,.26,0x182532);
 for(let r=0;r<4;r++)for(let c=0;c<12;c++)box(-.32+c*.058,1.170,-2.325+r*.050,.044,.010,.032,0x547286);
 box(.60,1.17,-2.21,.14,.075,.21,0x303f5b);
 cyl(-1.07,1.18,-2.33,.12,.12,.11,0x8dc4c2);
 cyl(-1.07,1.26,-2.33,.10,.095,.06,0xb7d5d1);
 plant(1.39,1.12,-2.89,.66);
 // Desk lamp and pools of warm light.
 cyl(-1.20,1.16,-2.92,.20,.20,.06,0x374b5e);
 line([-1.20,1.20,-2.92],[-1.22,1.94,-2.91],.042,0x7894a8);
 line([-1.22,1.94,-2.91],[-.91,2.22,-2.78],.042,0x7894a8);
 cyl(-.85,2.20,-2.74,.22,.10,.18,0xc6a08d);
 cyl(-.85,2.10,-2.74,.215,.215,.02,0xffd8ad,1);
 floorShadow(.18,-2.60,1.91,.86);
 // Desk chair with rounded seat, column and wheels.
 cyl(.07,.7,-1.24,.43,.43,.14,0x536486);cyl(.07,.40,-1.24,.065,.065,.52,0x77899f);
 box(.07,1.13,-.92,.79,.72,.14,0x566a8b);
 box(.07,1.13,-.838,.61,.47,.03,0x7285a3);
 for(let j=0;j<5;j++){
   const a=j*2*Math.PI/5;line([.07,.18,-1.24],[.07+.43*Math.cos(a),.11,-1.24+.43*Math.sin(a)],.06,0x678092);
   cyl(.07+.43*Math.cos(a),.08,-1.24+.43*Math.sin(a),.075,.075,.09,0x142434,'x');
 }
 floorShadow(.07,-1.24,.61,.67,.22);
 // Project display camera on a sculptural pedestal.
 cyl(-2.95,.35,1.02,.48,.48,.62,0x31475a);
 cyl(-2.95,.67,1.02,.61,.61,.10,0x7997a7);
 cyl(-2.95,.735,1.02,.57,.57,.02,0x75e4d5,'y',.9);
 box(-2.95,1.04,1.02,.80,.51,.40,0x252e41);
 box(-3.23,1.04,1.06,.18,.53,.47,0x46516b);
 box(-2.91,1.32,.99,.33,.11,.26,0x526782);
 cyl(-2.89,1.07,1.31,.17,.17,.26,0x69798a,'z');
 cyl(-2.89,1.07,1.47,.23,.23,.16,0x263446,'z');
 cyl(-2.89,1.07,1.56,.17,.17,.02,0x77e5df,'z',.65);
 cyl(-2.89,1.07,1.58,.12,.12,.02,0x416b9f,'z',.25);
 box(-2.62,1.20,1.235,.09,.05,.015,0xeac1a4,.9);
 floorShadow(-2.95,1.02,.83,.83,.35);
 // Right rear verification rack and bench.
 box(3.07,.96,-2.62,2.28,.13,1.21,0x8095a3);
 for(const x of [2.07,4.08])for(const z of [-2.16,-3.04])box(x,.50,z,.12,.96,.12,0x263b4f);
 screen(2.95,1.76,-2.89,1.53,.85,'/images/diagrams/validation.svg',0xbaa2ff);
 box(2.95,1.20,-2.9,.13,.34,.10,0x37495f);
 box(2.95,1.06,-2.78,.44,.06,.31,0x27394b);
 for(let j=0;j<3;j++){
   box(3.94,1.10+j*.15,-2.87,.37,.12,.45,0x2e4257);
   box(3.94,1.10+j*.15,-2.638,.28,.028,.008,0x8cf4df,.9);
 }
 box(2.30,1.06,-2.17,.45,.05,.22,0x223247);
 for(let j=0;j<6;j++)box(2.13+j*.067,1.095,-2.19,.044,.009,.14,j%2?0x7592a3:0x607992);
 floorShadow(3.07,-2.65,1.45,.78);
 // Robotics exhibit on a round circular display with differential tracks.
 cyl(2.18,.26,1.05,.84,.84,.43,0x3c536b,'y',0,48);
 cyl(2.18,.505,1.05,.94,.94,.07,0x93a4b5,'y',0,48);
 cyl(2.18,.55,1.05,.9,.9,.023,0x90d8d7,'y',.6,48);
 box(2.18,.74,1.05,.82,.21,.65,0xb0d8da);
 box(2.18,.89,1.05,.58,.11,.48,0x526b85);
 for(const x of [1.70,2.66])for(const z of [.78,1.32]){
   cyl(x,.73,z,.20,.20,.14,0x172637,'x');
   cyl(x+(x<2.18?-.08:.08),.73,z,.105,.105,.021,0x9ab3c4,'x');
 }
 box(2.18,.78,1.395,.37,.12,.045,0x24435c);
 for(const x of [2.05,2.31])cyl(x,.80,1.43,.045,.045,.02,0x94fff2,'z',.9);
 cyl(2.18,.97,1.05,.055,.055,.19,0x8197ac);
 cyl(2.18,1.09,1.05,.15,.15,.075,0xe4e1d9);
 cyl(2.18,1.145,1.05,.10,.10,.03,0x4bbbc6,'y',.65);
 floorShadow(2.18,1.05,1.2,1.1,.38);
 // A low round rug with nested rings and intentionally empty future bay.
 cyl(.05,.071,.85,1.37,1.37,.036,0x414b71,'y',0,60);
 cyl(.05,.092,.85,1.22,1.22,.008,0x4d587d,'y',0,60);
 cyl(.05,.098,.85,1.10,1.10,.005,0x414f73,'y',0,60);
 // Gallery frames on back wall: existing project diagrams, genuine public media.
 screen(-1.68,2.94,-3.57,1.25,.76,'/images/diagrams/qujing.svg',0x83edda);
 screen(.40,2.96,-3.57,1.25,.72,'/images/diagrams/collection.svg',0x83edda);
 screen(2.43,2.96,-3.57,1.40,.72,'/images/diagrams/ros2.svg',0xb6a2fb);
 // Future exhibition module: empty intentionally, no fabricated projects.
 box(3.72,.19,2.31,1.10,.27,.93,0x33485f);
 box(3.72,.37,2.31,1.21,.10,1.02,0x788ba4);
 box(3.72,1.18,2.31,1.21,.08,1.02,0x788ba4);
 box(3.72,.76,1.84,1.14,.77,.08,0x40536c);
 for(const x of [3.14,4.30])box(x,.78,2.31,.07,.80,1.02,0x798aa1);
 for(const y of [.43,1.23])box(3.72,y,2.82,1.10,.023,.024,0xbfa9f1,.9);
 box(3.72,.82,2.31,1.12,.045,.92,0x526781);
 floorShadow(3.72,2.31,.92,.77,.35);
 // Intentional ambient life: potted plant, notebooks and floor edge lighting.
 plant(-4.18,.06,2.62,1.37);
 box(-.85,.24,2.52,.68,.37,.58,0x495c71);box(-.85,.43,2.52,.72,.045,.60,0x7894a9);
 box(-.89,.48,2.51,.38,.045,.26,0xa49ac6,0,.12);
 box(-.88,.526,2.49,.32,.045,.22,0xdabf94,0,-.12);
 box(4.58,.062,.0,.022,.028,7.02,0x84edda,.74);
 box(0,.062,3.65,8.98,.028,.022,0x84edda,.74);
 return {solid:new Float32Array(solid),shadow:new Float32Array(shadow),texturePlanes};
}

const vertexSource=`
attribute vec3 aPos; attribute vec3 aNormal; attribute vec3 aColor;
attribute float aEmission; attribute float aAlpha;
uniform mat4 uMatrix; varying vec3 vNormal; varying vec3 vColor;
varying vec3 vPos; varying float vEmission; varying float vAlpha;
void main(){gl_Position=uMatrix*vec4(aPos,1.0);vNormal=aNormal;vColor=aColor;vPos=aPos;vEmission=aEmission;vAlpha=aAlpha;}`;
const fragSource=`
precision mediump float;
varying vec3 vNormal;varying vec3 vColor;varying vec3 vPos;varying float vEmission;varying float vAlpha;
void main(){
 vec3 n=normalize(vNormal);
 float diffuse=max(dot(n,normalize(vec3(0.7,1.4,0.9))),0.0);
 float rim=max(dot(n,normalize(vec3(-0.8,0.7,-0.35))),0.0);
 float ao=0.78+0.22*smoothstep(0.0,1.3,vPos.y);
 float lamp=0.20*exp(-0.75*dot(vPos-vec3(-0.85,1.95,-2.74),vPos-vec3(-0.85,1.95,-2.74)));
 vec3 lit=vColor*(vec3(0.57,0.63,0.75)+diffuse*vec3(0.65,0.59,0.50)+rim*vec3(0.09,0.15,0.19)+lamp*vec3(1.0,0.65,0.32))*ao;
 vec3 outColor=mix(lit,vColor,vEmission);
 if(vAlpha<0.999) outColor=vColor;
 gl_FragColor=vec4(clamp(outColor,0.0,1.0),vAlpha);
}`;
const texVS=`attribute vec3 aPos;attribute vec2 aUV;uniform mat4 uMatrix;varying vec2 vUV;void main(){gl_Position=uMatrix*vec4(aPos,1.0);vUV=aUV;}`;
const texFS=`precision mediump float;varying vec2 vUV;uniform sampler2D uTex;void main(){vec4 c=texture2D(uTex,vUV);gl_FragColor=vec4(mix(vec3(0.09,0.16,0.23),c.rgb,c.a)*0.94,1.0);}`;
function program(gl,vs,fs){
 const get=(kind,code)=>{const s=gl.createShader(kind);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s)||'shader compile');return s;};
 const p=gl.createProgram(),v=get(gl.VERTEX_SHADER,vs),f=get(gl.FRAGMENT_SHADER,fs);
 gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);gl.deleteShader(v);gl.deleteShader(f);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p)||'link');return p;
}
function buffer(gl,data){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return b;}

export function initRoom(root){
 if(root.dataset.roomReady)return;
 root.dataset.roomReady='initializing';
 const stage=root.querySelector('[data-room-stage]'),canvas=root.querySelector('[data-room-canvas]'),
       markers=root.querySelector('[data-room-markers]'),controls=root.querySelector('[data-room-controls]'),
       coordinate=root.querySelector('[data-room-coordinate]'),fallback=root.querySelector('[data-room-fallback]');
 root.querySelectorAll('[data-room-hotspot],[data-room-quick]').forEach(anchor=>anchor.addEventListener('click',event=>{
   const selected=anchor.dispatchEvent(new CustomEvent('room:select',{detail:{id:anchor.dataset.project,source:anchor},bubbles:true,cancelable:true}));
   if(!selected)event.preventDefault();
 }));
 const showFallback=()=>{
   canvas.hidden=true;markers.hidden=true;controls.hidden=true;coordinate.hidden=true;fallback.hidden=false;
   root.dataset.roomReady='fallback';
 };
 let gl;
 try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:false,powerPreference:'low-power'});}
 catch{showFallback();return;}
 if(!gl){showFallback();return;}
 let draw;
 try{
   const {solid,shadow,texturePlanes}=buildRoom();
   const p=program(gl,vertexSource,fragSource),pt=program(gl,texVS,texFS);
   const opaqueBuffer=buffer(gl,solid),shadowBuffer=buffer(gl,shadow),texBuffers=[];
   const matrixLoc=gl.getUniformLocation(p,'uMatrix'),texMatrix=gl.getUniformLocation(pt,'uMatrix');
   const attributes=[['aPos',3,0],['aNormal',3,12],['aColor',3,24],['aEmission',1,36],['aAlpha',1,40]].map(([n,s,o])=>[gl.getAttribLocation(p,n),s,o]);
   const texPos=gl.getAttribLocation(pt,'aPos'),texUV=gl.getAttribLocation(pt,'aUV'),texSampler=gl.getUniformLocation(pt,'uTex');
   const defaults={yaw:.55,elevation:.58,zoom:1};
   let yaw=defaults.yaw,elevation=defaults.elevation,zoom=1,queued=false,drag=null;
   const request=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;draw?.()});};
   const a=(pos,uv)=>[...pos,...uv];
   texturePlanes.forEach(({x,y,z,w,h,url})=>{
     const b=buffer(gl,new Float32Array([...a([x-w/2,y-h/2,z],[0,1]),...a([x+w/2,y-h/2,z],[1,1]),...a([x+w/2,y+h/2,z],[1,0]),...a([x-w/2,y-h/2,z],[0,1]),...a([x+w/2,y+h/2,z],[1,0]),...a([x-w/2,y+h/2,z],[0,0])]));
     const img=new Image();img.decoding='async';
     img.addEventListener('load',()=>{
       if(gl.isContextLost())return;
       const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
       // Pure viewBox SVGs may lack intrinsic dimensions in WebGL.
       // Rasterize locally to a bounded canvas, preserving the published image.
       const raster=document.createElement('canvas');raster.width=640;raster.height=Math.round(640*h/w);
       const ctx=raster.getContext('2d');
       if(!ctx)return;
       ctx.fillStyle='#142031';ctx.fillRect(0,0,raster.width,raster.height);
       ctx.drawImage(img,0,0,raster.width,raster.height);
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,raster);
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
       texBuffers.push({b,t});request();
     });
     img.src=url;
   });
   const hold=(b,count)=>{
     gl.bindBuffer(gl.ARRAY_BUFFER,b);attributes.forEach(([i,s,o])=>{if(i>=0){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,44,o)}});
     gl.drawArrays(gl.TRIANGLES,0,count);attributes.forEach(([i])=>{if(i>=0)gl.disableVertexAttribArray(i)});
   };
   const hot=[...root.querySelectorAll('[data-room-hotspot]')];
   const updateMarkers=(viewProjection,width,height)=>{
     const points=hot.map(el=>{
       const p=marks[el.dataset.project],clip=transform(viewProjection,[...p,1]);
       const x=(clip[0]/clip[3]+1)*.5*width,y=(1-clip[1]/clip[3])*.5*height;
       return {el,x,y,visible:clip[3]>0&&x>10&&x<width-10&&y>30&&y<height-30};
     });
     // Keep overlapping visible markers readable. A small offset maps to the
     // same feature, but prevents pill labels fighting each other on narrow screens.
     const gap=width<600?38:94;
     for(let i=0;i<points.length;i++)for(let j=0;j<i;j++){
       if(!points[i].visible||!points[j].visible)continue;
       if(Math.abs(points[i].x-points[j].x)<gap&&Math.abs(points[i].y-points[j].y)<36){
         points[i].y=clamp(points[j].y+39,36,height-40);
       }
     }
     points.forEach(({el,x,y,visible})=>{
       el.hidden=!visible;
       if(visible){el.style.left=clamp(x,20,width-20)+'px';el.style.top=y+'px';}
     });
   };
   draw=()=>{
     if(gl.isContextLost())return;
     const {width,height}=stage.getBoundingClientRect();if(width<2||height<2)return;
     const dpr=Math.min(window.devicePixelRatio||1,width<650?1.65:2);
     const w=Math.round(width*dpr),h=Math.round(height*dpr);
     if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
     gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
     gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
     const aspect=width/height,dist=(15.5*Math.max(1,1.20/aspect))/zoom,target=[.0,1.06,-.10];
     const eye=add(target,[dist*Math.sin(yaw)*Math.cos(elevation),dist*Math.sin(elevation),dist*Math.cos(yaw)*Math.cos(elevation)]);
     const vp=multiply(perspective(39*Math.PI/180,aspect,.2,100),lookAt(eye,target));
     gl.useProgram(p);gl.uniformMatrix4fv(matrixLoc,false,vp);hold(opaqueBuffer,solid.length/11);
     gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);hold(shadowBuffer,shadow.length/11);gl.depthMask(true);gl.disable(gl.BLEND);
     gl.useProgram(pt);gl.uniformMatrix4fv(texMatrix,false,vp);gl.uniform1i(texSampler,0);
     texBuffers.forEach(({b,t})=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(texPos);gl.vertexAttribPointer(texPos,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(texUV);gl.vertexAttribPointer(texUV,2,gl.FLOAT,false,20,12);
       gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.drawArrays(gl.TRIANGLES,0,6);gl.disableVertexAttribArray(texPos);gl.disableVertexAttribArray(texUV);});
     updateMarkers(vp,width,height);
     coordinate.textContent='CAM / '+String(Math.round(yaw*180/Math.PI)).padStart(3,'0')+'° · '+Math.round(zoom*100)+'%';
   };
   const adjust=(key)=>{
     if(key==='left')yaw=clamp(yaw-.12,-.08,1.18);
     if(key==='right')yaw=clamp(yaw+.12,-.08,1.18);
     if(key==='up')elevation=clamp(elevation+.075,.35,.88);
     if(key==='down')elevation=clamp(elevation-.075,.35,.88);
     if(key==='in')zoom=clamp(zoom*1.10,.76,1.38);
     if(key==='out')zoom=clamp(zoom/1.10,.76,1.38);
     if(key==='reset'){yaw=defaults.yaw;elevation=defaults.elevation;zoom=defaults.zoom;}
     request();
   };
   controls.querySelectorAll('[data-camera]').forEach(el=>el.addEventListener('click',()=>adjust(el.dataset.camera)));
   canvas.addEventListener('keydown',ev=>{
     const key=({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','=':'in','-':'out',Home:'reset'})[ev.key];
     if(key){ev.preventDefault();adjust(key);}
   });
   canvas.addEventListener('pointerdown',ev=>{
     if(ev.button!==0&&ev.pointerType!=='touch')return;
     drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,yaw,elevation};
     if(ev.pointerType!=='touch')canvas.setPointerCapture(ev.pointerId);
   });
   canvas.addEventListener('pointermove',ev=>{
     if(!drag||drag.id!==ev.pointerId)return;
     const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
     if(ev.pointerType==='touch'&&!canvas.hasPointerCapture(ev.pointerId)&&Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>7){canvas.setPointerCapture(ev.pointerId);}
     yaw=clamp(drag.yaw-dx*.0053,-.08,1.18);elevation=clamp(drag.elevation+dy*.0043,.35,.88);request();
   });
   const end=ev=>{if(drag?.id===ev.pointerId)drag=null;};
   canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
   canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();showFallback();},{once:true});
   const ro='ResizeObserver' in window?new ResizeObserver(request):null;
   if(ro)ro.observe(stage);else window.addEventListener('resize',request,{passive:true});
   canvas.hidden=false;markers.hidden=false;controls.hidden=false;coordinate.hidden=false;fallback.hidden=true;
   draw();
   root.dataset.roomReady='webgl';
 }catch(err){
   console.warn('Interactive studio uses static fallback:',err);
   showFallback();
 }
}

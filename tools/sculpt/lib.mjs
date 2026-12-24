// SDF modelling kit for BioShip creatures. Units match the game rigs (creatures face -x, y up).
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
export const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>x<a?a:x>b?b:x,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
export const hex=h=>{const n=parseInt(h.replace('#',''),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
// ---- noise ----
function hash(x,y,z){let h=(x*374761393+y*668265263+z*1274126177)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
export function noise(p){const x=Math.floor(p[0]),y=Math.floor(p[1]),z=Math.floor(p[2]);let fx=p[0]-x,fy=p[1]-y,fz=p[2]-z;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);fz=fz*fz*(3-2*fz);
 const c=(i,j,k)=>hash(x+i,y+j,z+k);return lerp(lerp(lerp(c(0,0,0),c(1,0,0),fx),lerp(c(0,1,0),c(1,1,0),fx),fy),lerp(lerp(c(0,0,1),c(1,0,1),fx),lerp(c(0,1,1),c(1,1,1),fx),fy),fz)}
export function fbm(p,o=4){let a=0,w=.5,f=1;for(let i=0;i<o;i++){a+=w*noise([p[0]*f+i*7.1,p[1]*f+i*3.3,p[2]*f+i*5.7]);f*=2.03;w*=.5}return a}
export const ridge=(p,o=3)=>{let a=0,w=.5,f=1;for(let i=0;i<o;i++){a+=w*(1-Math.abs(noise([p[0]*f,p[1]*f,p[2]*f])*2-1));f*=2.1;w*=.5}return a};
// ---- primitives (each returns p=>distance) ----
export const sphere=(c,r)=>p=>Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])-r;
export const ellipsoid=(c,r)=>p=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k0=Math.hypot(x,y,z),k1=Math.hypot(x/r[0],y/r[1],z/r[2]);return k1<1e-9?-Math.min(...r):k0*(k0-1)/k1};
export function cone(a,b,r1,r2){const ba=sub(b,a),l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1/l2;
 return p=>{const pa=sub(p,a),y=dot(pa,ba),z=y-l2,v=sub(mul(pa,l2),mul(ba,y)),x2=dot(v,v),y2=y*y*l2,z2=z*z*l2,k=Math.sign(rr)*rr*rr*x2;
  if(Math.sign(z)*a2*z2>k)return Math.sqrt(x2+z2)*il2-r2;if(Math.sign(y)*a2*y2<k)return Math.sqrt(x2+y2)*il2-r1;return(Math.sqrt(x2*a2*il2)+y*rr)*il2-r1}}
export const capsule=(a,b,r)=>cone(a,b,r,r);
// chain of points with radii -> smooth tube
export function tube(pts,rs,k=.05){const segs=[];for(let i=0;i<pts.length-1;i++)segs.push(cone(pts[i],pts[i+1],rs[i],rs[i+1]));return smin(k,...segs)}
export function box(c,h,r=0){return p=>{const q=[Math.abs(p[0]-c[0])-h[0]+r,Math.abs(p[1]-c[1])-h[1]+r,Math.abs(p[2]-c[2])-h[2]+r];return Math.hypot(Math.max(q[0],0),Math.max(q[1],0),Math.max(q[2],0))+Math.min(Math.max(q[0],q[1],q[2]),0)-r}}
export const torus=(c,R,r)=>p=>{const x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2];return Math.hypot(Math.hypot(x,z)-R,y)-r};
// ---- transforms ----
export const rot=(axis,ang,f,c=[0,0,0])=>{const s=Math.sin(-ang),co=Math.cos(-ang);return p=>{let x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2];
 if(axis==='x'){const y2=y*co-z*s;z=y*s+z*co;y=y2}else if(axis==='y'){const x2=x*co+z*s;z=-x*s+z*co;x=x2}else{const x2=x*co-y*s;y=x*s+y*co;x=x2}return f([x+c[0],y+c[1],z+c[2]])}};
export const mirrorZ=f=>p=>f([p[0],p[1],Math.abs(p[2])]);
// ---- operators ----
export function smin(k,...fs){fs=fs.flat();return p=>{let d=fs[0](p);for(let i=1;i<fs.length;i++){const b=fs[i](p),h=clamp(.5+.5*(b-d)/k,0,1);d=lerp(b,d,h)-k*h*(1-h)}return d}}
export const union=(...fs)=>{fs=fs.flat();return p=>{let d=1e9;for(const f of fs){const v=f(p);if(v<d)d=v}return d}};
export const cut=(k,a,b)=>p=>{const d2=a(p),d1=b(p),h=clamp(.5-.5*(d2+d1)/k,0,1);return lerp(d2,-d1,h)+k*h*(1-h)};
export const inter=(a,b)=>p=>Math.max(a(p),b(p));
export const disp=(f,amp,freq,o=3)=>typeof amp==='function'?p=>f(p)+amp(p):p=>f(p)+amp*(fbm(mul(p,freq),o)-.5);
export const shell=(f,t)=>p=>Math.abs(f(p))-t;

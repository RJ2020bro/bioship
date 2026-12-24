// node build.mjs <key> [key...]   (or "all")  -> writes ../../sculpt/<key>.json in the format sculptDecode() reads.
// Pipeline per part: SDF -> surface nets (narrow band) -> Newton projection -> gradient normals -> SDF ambient occlusion
// (against every part, so parts shade each other) -> vertex colour -> skin weights from bone segments -> meshopt simplify
// -> vertex/index reorder -> 24-byte quantized vertices -> meshopt encode -> base64.
// authored colours are sRGB; the game reads vertex colours as linear
const toLin=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer';
import {sub,dot,norm,len,clamp} from './lib.mjs';
const here=new URL('.',import.meta.url).pathname,out=here+'../../sculpt/';
await MeshoptEncoder.ready;await MeshoptSimplifier.ready;

function grad(f,p,e){const x=f([p[0]+e,p[1],p[2]])-f([p[0]-e,p[1],p[2]]),y=f([p[0],p[1]+e,p[2]])-f([p[0],p[1]-e,p[2]]),z=f([p[0],p[1],p[2]+e])-f([p[0],p[1],p[2]-e]);return norm([x,y,z])}
function mesh(f,bb,h){const[mn,mx]=bb,nx=Math.ceil((mx[0]-mn[0])/h)+2,ny=Math.ceil((mx[1]-mn[1])/h)+2,nz=Math.ceil((mx[2]-mn[2])/h)+2;
 const idx=(i,j,k)=>(k*ny+j)*nx+i,G=new Float32Array(nx*ny*nz).fill(1e3),P=(i,j,k)=>[mn[0]+i*h,mn[1]+j*h,mn[2]+k*h];
 // narrow band: coarse samples every 4 cells, fine samples only near the surface
 const C=4,band=C*h*1.9,F=new Uint8Array(nx*ny*nz);
 for(let k=0;k<nz;k+=C)for(let j=0;j<ny;j+=C)for(let i=0;i<nx;i+=C){const d=f(P(i,j,k));
  if(Math.abs(d)>band){for(let c=0;c<C&&k+c<nz;c++)for(let b=0;b<C&&j+b<ny;b++)for(let a=0;a<C&&i+a<nx;a++){const q=idx(i+a,j+b,k+c);if(G[q]===1e3)G[q]=d}continue}
  for(let c=-C+1;c<C&&k+c<nz;c++)for(let b=-C+1;b<C&&j+b<ny;b++)for(let a=-C+1;a<C&&i+a<nx;a++){const I=i+a,J=j+b,K=k+c;if(I<0||J<0||K<0)continue;const q=idx(I,J,K);if(F[q])continue;F[q]=1;G[q]=f(P(I,J,K))}}
 const vid=new Int32Array(nx*ny*nz).fill(-1),pos=[],tri=[];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0,cnt=0,sx=0,sy=0,sz=0;const v=[];
  for(let c=0;c<8;c++){const d=G[idx(i+(c&1),j+(c>>1&1),k+(c>>2&1))];v.push(d);if(d<0)m|=1<<c}
  if(m===0||m===255)continue;
  const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(const[a,b]of E){if((v[a]<0)===(v[b]<0))continue;const t=v[a]/(v[a]-v[b]);const pa=[a&1,a>>1&1,a>>2&1],pb=[b&1,b>>1&1,b>>2&1];
   sx+=pa[0]+(pb[0]-pa[0])*t;sy+=pa[1]+(pb[1]-pa[1])*t;sz+=pa[2]+(pb[2]-pa[2])*t;cnt++}
  vid[idx(i,j,k)]=pos.length;pos.push([mn[0]+(i+sx/cnt)*h,mn[1]+(j+sy/cnt)*h,mn[2]+(k+sz/cnt)*h])}
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const d0=G[idx(i,j,k)];
  const quad=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;if(flip)tri.push(a,c,b,a,d,c);else tri.push(a,b,c,a,c,d)};
  if(i<nx-1&&(d0<0)!==(G[idx(i+1,j,k)]<0))quad(vid[idx(i,j-1,k-1)],vid[idx(i,j,k-1)],vid[idx(i,j,k)],vid[idx(i,j-1,k)],d0<0);
  if(j<ny-1&&(d0<0)!==(G[idx(i,j+1,k)]<0))quad(vid[idx(i-1,j,k-1)],vid[idx(i-1,j,k)],vid[idx(i,j,k)],vid[idx(i,j,k-1)],d0<0);
  if(k<nz-1&&(d0<0)!==(G[idx(i,j,k+1)]<0))quad(vid[idx(i-1,j-1,k)],vid[idx(i,j-1,k)],vid[idx(i,j,k)],vid[idx(i-1,j,k)],d0<0)}
 // project onto the surface
 // (steps are clamped to one cell so a discontinuous SDF can't throw a vertex across the scene)
 for(const p of pos)for(let s=0;s<2;s++){const d=clamp(f(p),-h,h),n=grad(f,p,h*.5);p[0]-=n[0]*d;p[1]-=n[1]*d;p[2]-=n[2]*d}
 return{pos,tri}}
function segDist(p,a,b){const ab=sub(b,a),t=clamp(dot(sub(p,a),ab)/Math.max(1e-9,dot(ab,ab)),0,1);return len(sub(p,[a[0]+ab[0]*t,a[1]+ab[1]*t,a[2]+ab[2]*t]))}

export async function build(key){const fig=(await import(here+'figures/'+key+'.mjs')).default;
 const rig=JSON.parse(readFileSync(here+'rigs/'+(fig.rig||key)+'.json','utf8'));const bones=fig.bones||rig.bones;
 const bpos={},bix={};bones.forEach(([n,par,p],i)=>{bpos[n]=p;bix[n]=i});
 const kids={};bones.forEach(([n,par])=>{if(par>=0){const pn=bones[par][0];(kids[pn]=kids[pn]||[]).push(n)}});
 const seg=n=>{const c=(kids[n]||[])[0];return[bpos[n],c?bpos[c]:bpos[n]]};
 const all=p=>{let d=1e9;for(const pt of fig.parts){const v=pt.sdf(p);if(v<d)d=v}return d};
 const h=fig.h||.02,parts=[];let tv=0,tt=0;
 for(const pt of fig.parts){const t0=Date.now();const bb=pt.bb||fig.bb;let{pos,tri}=mesh(pt.sdf,bb,pt.h||h);
  if(!tri.length){console.warn(' empty part',pt.m);continue}
  // simplify, then compact
  const P32=new Float32Array(pos.flat());let I=new Uint32Array(tri);const target=Math.min(I.length,(pt.tris||8000)*3);
  if(target<I.length){I=MeshoptSimplifier.simplify(I,P32,3,target,.02)[0]}
  const [remap,nu]=MeshoptEncoder.reorderMesh(I,true,true);const npos=new Array(nu);for(let v=0;v<remap.length;v++)if(remap[v]!==0xffffffff)npos[remap[v]]=pos[v];
  pos=npos;const n=pos.length;
  // attributes
  const cands=(pt.bones||bones.map(b=>b[0])).filter(b=>b in bix);
  const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];pos.forEach(p=>{for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],p[i]);mx[i]=Math.max(mx[i],p[i])}});
  const sc=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])/32767||1e-6;
  const buf=new Uint8Array(n*24),dv=new DataView(buf.buffer),aoS=fig.ao||.06;
  for(let v=0;v<n;v++){const p=pos[v],o=v*24,nr=grad(pt.sdf,p,(pt.h||h)*.6);
   let ao=1;for(let s=1;s<=5;s++){const d=s*aoS;ao-=clamp((d-all([p[0]+nr[0]*d,p[1]+nr[1]*d,p[2]+nr[2]*d]))/d,0,1)*.11*(1.25-s*.05)}ao=clamp(ao,pt.aoMin??fig.aoMin??.45,1);ao=Math.pow(ao,fig.aoPow||1.2);
   const c=pt.color(p,nr);
   for(let i=0;i<3;i++){dv.setInt16(o+i*2,Math.round((p[i]-mn[i])/sc),true);dv.setInt8(o+8+i,Math.round(clamp(nr[i],-1,1)*127));dv.setUint8(o+12+i,Math.round(clamp((fig.linear?c[i]:toLin(c[i]))*ao,0,1)*255))}
   const wOf=bs=>{const r={};bs.filter(b=>b in bix).forEach(b=>{const[a,e]=seg(b);const d=segDist(p,a,e);r[bix[b]]=1/Math.pow(d*d+1e-4,pt.fall||2)});const t=Object.values(r).reduce((x,y)=>x+y,0);for(const k in r)r[k]/=t;return r};
   let W;if(pt.bone)W=[[bix[pt.bone],1]];else if(pt.regions){const ds=pt.regions.map(r=>r.sdf(p));let i1=0,i2=-1;ds.forEach((d,i)=>{if(d<ds[i1])i1=i});ds.forEach((d,i)=>{if(i!==i1&&(i2<0||d<ds[i2]))i2=i});
    const t=i2<0?1:clamp((ds[i2]-ds[i1])/(pt.blend||.03),0,1),w1=wOf(pt.regions[i1].bones),acc={};for(const k in w1)acc[k]=w1[k]*(.5+.5*t);
    if(t<1){const w2=wOf(pt.regions[i2].bones);for(const k in w2)acc[k]=(acc[k]||0)+w2[k]*.5*(1-t)}
    W=Object.entries(acc).map(([k,v])=>[+k,v]).sort((x,y)=>y[1]-x[1]).slice(0,4)}
   else{W=cands.map(b=>{const[a,e]=seg(b);const d=segDist(p,a,e);return[bix[b],1/Math.pow(d*d+1e-4,pt.fall||2)]}).sort((x,y)=>y[1]-x[1]).slice(0,4);
    const s=W.reduce((a,w)=>a+w[1],0);W=W.map(w=>[w[0],w[1]/s])}
   {W=W.filter(w=>w[1]>.04);const s2=W.reduce((a,w)=>a+w[1],0);W=W.map(w=>[w[0],w[1]/s2])}
   let rem=255;W.forEach((w,i)=>{const q=i===W.length-1?rem:Math.round(w[1]*255);rem-=q;dv.setUint8(o+16+i,w[0]);dv.setUint8(o+20+i,q)})}
  const ib=MeshoptEncoder.encodeIndexBuffer(new Uint8Array(I.buffer,I.byteOffset,I.byteLength),I.length,4),vb=MeshoptEncoder.encodeVertexBuffer(buf,n,24);
  parts.push({nv:n,ni:I.length,q:[mn[0],mn[1],mn[2],sc],v:Buffer.from(vb).toString('base64'),i:Buffer.from(ib).toString('base64'),m:pt.m});
  tv+=n;tt+=I.length/3;console.log(`  ${key}/${pt.m}: ${n} verts, ${I.length/3} tris, ${Date.now()-t0} ms`)}
 const meta=Object.assign({},rig.meta,fig.meta||{},{key});const json={bones,mats:fig.mats||{},parts,meta};
 writeFileSync(out+key+'.json',JSON.stringify(json));console.log(`${key}: ${tv} verts, ${tt} tris, ${(JSON.stringify(json).length/1024).toFixed(0)} KB`)}
function remapIdx(I,r){const o=new Uint32Array(I.length);for(let i=0;i<I.length;i++)o[i]=r[I[i]];return o}
const args=process.argv.slice(2);const keys=args[0]==='all'?readdirSync(here+'figures').map(f=>f.replace('.mjs','')):args;
for(const k of keys)await build(k);

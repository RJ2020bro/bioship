// The Kraken: a colossal squid. A heavy head with two huge, lidded eyes, a long ribbed mantle swept up and back
// with fins at its tip, and eight tapering arms lined with suckers along their undersides.
import fs from 'fs';
import {sphere,ellipsoid,cone,capsule,tube,torus,smin,cut,union,hex,mix3,fbm,ridge,smooth,disp,add,sub,lerp,mul} from '../lib.mjs';
const rig=JSON.parse(fs.readFileSync(new URL('../rigs/kraken.json',import.meta.url)));
const P=n=>rig.bones.find(b=>b[0]===n)[2];
const arms=[],suck=[],regions=[];
for(let i=0;i<8;i++){const pts=[0,1,2,3,4,5,6,7].map(k=>P('t'+i+k));const rs=pts.map((_,k)=>lerp(.78,.12,Math.pow(k/7,1.4)));
 const arm=tube(pts,rs,.1);arms.push(arm);regions.push({sdf:arm,bones:pts.map((_,k)=>'t'+i+k)});
 const S=[];for(let k=0;k<7;k++)for(let t=.15;t<1;t+=.3){const a=pts[k],b=pts[k+1],c=[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];const r=lerp(rs[k],rs[k+1],t);
  if(r<.08)continue;S.push(torus([c[0],c[1]-r*.85,c[2]],r*.28,r*.1))}
 suck.push(union(...S))}
// head at the arm hub; the mantle rises up and back (+x) towards the mantle bone and beyond
const head=smin(.2,ellipsoid([-.3,.55,0],[1.1,.8,1.0]),ellipsoid([-.9,.5,0],[.5,.45,.8]));
const mantle=disp(smin(.3,cone([.2,1.0,0],[2.8,3.8,0],1.1,.45),sphere([2.85,3.85,0],.45)),p=>.03*(ridge([p[0]*2,p[1]*6,p[2]*2],2)-.5));
const fins=p=>{const q=[p[0]-2.5,p[1]-3.4,p[2]];const u=(q[0]+q[1])*.707,v=(q[1]-q[0])*.707;return Math.max(ellipsoid([0,0,0],[.5,.1,1.3])([u,v,q[2]]),-1)};
const eyeSock=p=>sphere([-.75,.85,.78],.3)([p[0],p[1],Math.abs(p[2])]);
const lids=p=>Math.max(torus([0,0,0],.3,.07)([p[0]+.75,p[2]>0?p[2]-.78:-p[2]-.78,p[1]-.85]),-1);
const body=cut(.05,smin(.25,head,mantle,fins,...arms.map(a=>p=>Math.max(a(p),Math.hypot(p[0]+.3,p[2])-1.6))),eyeSock);
const eyes=p=>sphere([-.72,.85,.76],.26)([p[0],p[1],Math.abs(p[2])]);
const regAll=[{sdf:head,bones:['body']},{sdf:p=>Math.min(mantle(p),fins(p)),bones:['mantle']},...regions];
const A=hex('#3e161a'),B=hex('#6e2e2a'),pale=hex('#b89080');
export default {meta:{bright:.77,scale:1},h:.035,ao:.12,bb:[[-9.2,-1.6,-9.2],[9.2,4.5,9.2]],parts:[
 {m:'wet',sdf:union(body,...arms,lids),tris:34000,regions:regAll,blend:.08,fall:1,color:(p,n)=>{let c=mix3(A,B,fbm([p[0]*1.5,p[1]*1.5,p[2]*1.5],3));
   c=mix3(c,pale,smooth(.1,.8,-n[1])*.6);return mix3(c,hex('#3a1014'),smooth(.62,.8,fbm([p[0]*6,p[1]*6,p[2]*6],2))*.5)}},
 {m:'wet',sdf:union(...suck),h:.02,tris:9000,regions,blend:.01,fall:1,bb:[[-9.2,-1.6,-9.2],[9.2,.6,9.2]],color:()=>hex('#d8b8a8')},
 {m:'eye',sdf:eyes,h:.012,tris:900,bone:'body',bb:[[-1.1,.5,-1.1],[-.4,1.2,1.1]],color:()=>hex('#e0c070')}]};

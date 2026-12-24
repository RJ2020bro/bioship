// The Serpent of Punt, from the Tale of the Shipwrecked Sailor: thirty cubits long, scales of gold,
// eyebrows of real lapis lazuli and a beard two cubits long. Neck raised from coils in the water.
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp,add} from '../lib.mjs';
import {rigPos} from './_quad.mjs';
const B=rigPos('punt');
const nk=['n00','n01','n02','n03','n04','n05','n06','n0h'].map(k=>B[k]);
const neck=tube(nk,[.55,.52,.48,.44,.4,.36,.33,.3],.15);
const coils=tube([[-.5,-.4,0],B.c0,[4.2,.1,.6],B.c1,[7,.1,-.6],B.c2,[9.4,-.3,0]],[.6,.55,.5,.45,.38,.25,.08],.2);
const H=B.n0h;const head=smin(.12,ellipsoid(add(H,[.05,.05,0]),[.45,.32,.34]),cone(add(H,[0,0,0]),add(B.n0e,[-.15,-.05,0]),.28,.14));
const jaw=cut(.04,cone(add(H,[0,-.18,0]),add(B.n0e,[-.1,-.2,0]),.2,.1),p=>p[1]-(H[1]-.12));
const brows=mirrorZ(ellipsoid(add(H,[-.25,.24,.2]),[.25,.07,.08]));
const beard=disp(cone(add(H,[-.3,-.3,0]),add(H,[-.2,-1.2,0]),.14,.04),.03,10);
const eyes=mirrorZ(sphere(add(H,[-.32,.14,.2]),.07));
const scales=p=>.01*Math.abs(Math.sin(p[1]*14+Math.sin(p[0]*14)*1.5)*Math.sin(Math.atan2(p[2],p[0])*14));
const skin=disp(smin(.12,neck,coils,head),scales);
const regs=nk.slice(0,-1).map((a,i)=>({sdf:tube([a,nk[i+1]],[.55,.5],.1),bones:['n0'+i,'n0'+(i+1)].map(k=>k==='n07'?'n0h':k)})).concat([{sdf:head,bones:['n0h']},{sdf:jaw,bones:['n0j']},{sdf:coils,bones:['body','c0','c1','c2']}]);
export default {meta:{bright:.8,scale:1},h:.03,ao:.12,bb:[[-1.2,-1.1,-1.4],[10,4.6,1.4]],parts:[
 {m:'gold',sdf:smin(.06,skin,jaw),tris:24000,regions:regs,blend:.25,color:(p)=>mix3(mix3(hex('#9a7030'),hex('#c89a40'),fbm([p[0]*3,p[1]*3,p[2]*3],3)),hex('#e8d8a8'),smooth(.0,-.3,Math.min(p[1]-0,0))*.0)},
 {m:'jade',sdf:brows,h:.015,tris:1200,bone:'n0h',bb:[[-.85,3.95,-.35],[-.1,4.4,.35]],color:()=>hex('#26449a')},
 {m:'hair',sdf:beard,tris:2500,bone:'n0j',bb:[[-.8,2.6,-.25],[.1,3.9,.25]],color:()=>hex('#1a2a6a')},
 {m:'eye',sdf:eyes,h:.012,tris:400,bone:'n0h',bb:[[-.5,3.95,-.35],[-.15,4.3,.35]],color:()=>hex('#f0e0a0')}]};

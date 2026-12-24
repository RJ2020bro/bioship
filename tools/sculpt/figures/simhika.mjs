// Simhika, the shadow-seizer of the Ramayana: a sea demoness who caught flyers by their shadows. A dark
// blue-black torso rising from the water, reaching arms with long nails, wild hair, fangs, and gold ornaments.
import {sphere,ellipsoid,cone,capsule,tube,torus,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp,add} from '../lib.mjs';
import {rigPos} from './_quad.mjs';
const B=rigPos('simhika');
const torso=smin(.2,ellipsoid([0,.1,0],[.55,.75,.95]),mirrorZ(ellipsoid([-.3,.45,.35],[.25,.25,.35])),ellipsoid([0,-.6,0],[.5,.5,.8]));
const neck=cone([0,.6,0],B.head,.32,.26);
const H=B.head;const head=smin(.08,ellipsoid(add(H,[0,.1,0]),[.4,.45,.38]),ellipsoid(add(H,[-.15,-.12,0]),[.3,.22,.3]),mirrorZ(ellipsoid(add(H,[-.32,.22,.14]),[.08,.05,.15])));
const face=cut(.03,cut(.02,head,mirrorZ(sphere(add(H,[-.38,.14,.14]),.08))),ellipsoid(add(H,[-.42,-.12,0]),[.05,.04,.18]));
const arm=s=>{const a=B['arm'+s],e=B['elbow'+s],h=B['hand'+s],sg=s==='L'?1:-1;
 const nails=union(...[0,1,2,3].map(i=>{const b=add(h,[-.15,-.05+i*.05,sg*(-.1+i*.06)]);return cone(b,add(b,[-.3,-.1,0]),.035,.004)}));
 return{limb:smin(.1,tube([a,e,h],[.3,.22,.16],.08),ellipsoid(add(h,[-.08,0,0]),[.2,.08,.17])),nails}};
const AL=arm('L'),AR=arm('R');
const body=smin(.15,torso,neck,face,AL.limb,AR.limb);
const hair=disp(smin(.1,ellipsoid(add(H,[.12,.2,0]),[.45,.5,.48]),ellipsoid(add(H,[.4,-.3,0]),[.35,.7,.6])),p=>.08*(fbm([p[0]*5,p[1]*5,p[2]*5],3)-.5));
const fangs=mirrorZ(cone(add(H,[-.43,-.1,.07]),add(H,[-.45,-.26,.08]),.03,.004));
const orn=union(torus([0,.55,0],.42,.04),mirrorZ(torus(add(H,[0,-.05,.38]),.07,.02)));
const eyes=mirrorZ(sphere(add(H,[-.36,.14,.14]),.06));
export default {meta:{bright:1.35,scale:3.4},h:.025,ao:.1,bb:[[-2.3,-1.2,-2.8],[1.1,2.1,2.8]],parts:[
 {m:'skin',sdf:body,tris:20000,regions:[{sdf:torso,bones:['chest']},{sdf:neck,bones:['neck']},{sdf:face,bones:['head']},{sdf:AL.limb,bones:['armL','elbowL','handL']},{sdf:AR.limb,bones:['armR','elbowR','handR']}],blend:.15,color:(p)=>mix3(hex('#1e2234'),hex('#343a52'),fbm([p[0]*3,p[1]*3,p[2]*3],3))},
 {m:'hair',sdf:hair,tris:7000,bone:'head',bb:[[-.4,.3,-.75],[1.0,2.0,.75]],color:(p)=>mix3(hex('#0c0c10'),hex('#22222a'),fbm([p[0]*8,p[1]*8,p[2]*8],2))},
 {m:'bone',sdf:union(fangs,AL.nails,AR.nails),h:.012,tris:2500,regions:[{sdf:fangs,bones:['head']},{sdf:AL.nails,bones:['handL']},{sdf:AR.nails,bones:['handR']}],color:()=>hex('#e0d8c0')},
 {m:'gold',sdf:orn,tris:3000,regions:[{sdf:torus([0,.55,0],.42,.04),bones:['chest']},{sdf:p=>orn(p)+(p[1]<1?1:0),bones:['head']}],color:()=>hex('#c49535')},
 {m:'eye',sdf:eyes,h:.01,tris:400,bone:'head',bb:[[-.5,1.34,-.25],[-.38,1.54,.25]],color:()=>hex('#ff4020')}]};

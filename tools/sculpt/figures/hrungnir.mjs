// Hrungnir, the stone giant of the Prose Edda: a head and three-horned heart of stone, granite slab body
// with lichen in the cracks, a whetstone club and a flat stone shield.
import {sphere,ellipsoid,cone,capsule,tube,box,smin,cut,union,mirrorZ,hex,mix3,fbm,ridge,smooth,disp,rot} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
import {handR,handL} from './_kit.mjs';
const H=human({armW:.08,mus:1.4,girth:1.25,headS:1.1,jaw:1.4,brow:1.8});const S=H.S;
const facet=p=>{const q=[p[0]*9,p[1]*9,p[2]*9];return .022*(Math.abs(Math.sin(q[0]+Math.sin(q[1]*1.3))*Math.cos(q[2]*1.1+q[1]))-.4)};
const stone=disp(H.body,p=>facet(p)+.012*(ridge([p[0]*14,p[1]*14,p[2]*14],3)-.5));
const heart=smin(.01,...[0,1,2].map(i=>{const a=i*2.094;return cone([-.15,1.32,0],[-.2,1.32+.06*Math.cos(a),.06*Math.sin(a)],.035,.004)}));
const h=handR(H);
const whet=disp(box([h[0]-.05,h[1]-.24,h[2]-.04],[.05,.3,.05],.02),.02,12);
const hl=handL(H);
const shield=disp(rot('z',.1,box([hl[0]-.06,hl[1]+.05,hl[2]+.06],[.02,.22,.18],.03),[hl[0],hl[1],hl[2]]),.02,10);
const eyes=mirrorZ(sphere(S([-.1,1.7,.035]),.016));
const g1=hex('#3e3c3a'),g2=hex('#5e5a54'),lich=hex('#5e6a3a');
export default {meta:{bright:.8,scale:5},h:.0085,ao:.035,bb:[[-.36,-.02,-.5],[.3,2.02,.5]],parts:[
 {m:'stone',sdf:stone,tris:22000,regions:H.regions,blend:.03,color:(p)=>{const v=fbm([p[0]*12,p[1]*12,p[2]*12],3),c=ridge([p[0]*20,p[1]*20,p[2]*20],2);return mix3(mix3(g1,g2,v),lich,smooth(.78,.95,c)*.6)}},
 {m:'stone',sdf:heart,tris:1200,bone:'chest',bb:[[-.28,1.2,-.1],[-.1,1.44,.1]],color:()=>hex('#9a3020')},
 {m:'stone',sdf:whet,tris:2500,bone:'handR',bb:[[-.25,.1,-.5],[.1,1.0,-.15]],color:(p)=>mix3(hex('#4a4640'),hex('#6e6a60'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'stone',sdf:shield,tris:2500,bone:'handL',bb:[[-.2,.4,.15],[.1,1.1,.65]],color:(p)=>mix3(hex('#56524c'),hex('#7a766c'),fbm([p[0]*20,p[1]*20,p[2]*20],2))},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.14,1.66,-.08],[-.06,1.75,.08]],color:()=>hex('#80c8ff')}]};

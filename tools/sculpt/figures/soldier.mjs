// One of the Jade Emperor's heavenly host: a celestial soldier in gilded lamellar armour, shoulder guards,
// a winged helmet with a red tassel, a long red sash, and a spear.
import {sphere,ellipsoid,cone,capsule,tube,box,torus,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
import {handR,pole} from './_kit.mjs';
const H=human({mus:1.0,girth:.98,headS:1.0,jaw:1,brow:1.1});const S=H.S;
const trunk=smin(.045,H.torso,mirrorZ(H.legL));
const lam=disp(p=>Math.max(trunk(p)-.032,Math.max(p[1]-1.46,.62-p[1])),p=>.004*Math.abs(Math.sin(p[1]*120))+.003*Math.abs(Math.sin(Math.atan2(p[2],p[0])*30)));
const pauld=mirrorZ(cut(.01,ellipsoid([.0,1.42,.21],[.09,.06,.08]),p=>p[1]-1.37));
const helm=smin(.01,ellipsoid(S([-.0,1.735,0]),[.112,.11,.1]),mirrorZ(box(S([.04,1.76,.12]),[.03,.05,.006],.004)),cone(S([0,1.83,0]),S([0,1.9,0]),.015,.004));
const tassel=disp(cone(S([.0,1.9,0]),S([.06,1.82,0]),.006,.03),.006,40);
const sash=disp(p=>Math.max(trunk(p)-.045,Math.abs(p[1]-1.02)-.025),.004,30);
const h=handR(H);const spear=smin(.01,capsule([h[0]+.01,.02,h[2]],[h[0]-.03,h[1]+.85,h[2]],.012),cone([h[0]-.03,h[1]+.85,h[2]],[h[0]-.035,h[1]+1.0,h[2]],.025,.001));
const eyes=mirrorZ(sphere(S([-.1,1.7,.035]),.014));
export default {meta:{bright:.8,scale:2.2},h:.008,ao:.03,bb:[[-.32,-.02,-.46],[.3,2.6,.46]],parts:[
 {m:'skin',sdf:H.body,tris:12000,regions:H.regions,blend:.03,color:(p)=>mix3(hex('#a87a5a'),hex('#c08e6a'),fbm([p[0]*10,p[1]*10,p[2]*10],3))},
 {m:'gold',sdf:union(lam,pauld),tris:7000,regions:[{sdf:lam,bones:['hips','spine','chest']},{sdf:p=>pauld(p),bones:['armL','armR']}],blend:.06,color:(p)=>mix3(hex('#9a7a3a'),hex('#c8a050'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'metal',sdf:helm,tris:2500,bone:'head',bb:[[-.16,1.6,-.18],[.15,1.95,.18]],color:()=>hex('#b08a40')},
 {m:'cloth',sdf:union(tassel,sash),tris:2500,regions:[{sdf:tassel,bones:['head']},{sdf:sash,bones:['hips']}],color:()=>hex('#a41e18')},
 {m:'metal',sdf:spear,tris:1500,bone:'handR',bb:[[-.2,-.05,-.45],[.1,1.95,-.2]],color:(p)=>p[1]>h[1]+.84?hex('#b8b8c0'):hex('#5a2a18')},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.14,1.66,-.07],[-.07,1.74,.07]],color:()=>hex('#2a1a10')}]};

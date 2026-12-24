// Ryūjin, the Dragon King under the sea: an old king in layered court robes (blue-green with a wave hem),
// a dragon crown with antlers, long whiskers and white beard, and the tide jewel in his hand.
import {sphere,ellipsoid,cone,capsule,tube,box,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
import {robe,hairCap,handR,horns} from './_kit.mjs';
const H=human({armW:.04,mus:.9,girth:1.0,belly:.3,headS:1.05,jaw:1.1,brow:1.4});const S=H.S;
const gown=robe(1.1,.0,.2,.3,{fold:.012});
const upper=p=>Math.max(H.torso(p)-.035,Math.max(p[1]-1.48,1.0-p[1]));
const sleeves=disp(mirrorZ(cone(at(H.arm,H.elbow,.2),[H.wrist[0]+.03,H.wrist[1]-.06,H.wrist[2]+.03],.075,.13)),.006,20);
const antler=horns(S,[[.0,1.8,.05],[.0,1.9,.09],[.05,1.98,.12],[.1,2.02,.12]],[.018,.014,.01,.003]);
const crown=smin(.01,box(S([.0,1.79,0]),[.09,.035,.085],.02),antler);
const beard=disp(cone(S([-.09,1.6,0]),S([-.12,1.38,0]),.065,.02),.012,30);
const whisk=mirrorZ(tube([S([-.125,1.65,.02]),S([-.17,1.62,.09]),S([-.15,1.5,.16])],[.006,.005,.002],.006));
const hair=hairCap(S,{back:.2});
const h=handR(H);const jewel=sphere([h[0]-.04,h[1]-.04,h[2]],.045);
const eyes=mirrorZ(sphere(S([-.1,1.7,.035]),.015));
export default {meta:{bright:.78,scale:4.6},h:.0085,ao:.03,bb:[[-.36,-.02,-.48],[.3,2.08,.48]],parts:[
 {m:'scale',sdf:H.body,tris:16000,regions:H.regions,blend:.03,color:(p)=>mix3(hex('#6a8a76'),hex('#8aa88a'),fbm([p[0]*14,p[1]*14,p[2]*14],3))},
 {m:'cloth',sdf:union(gown,upper),tris:8000,regions:[{sdf:gown,bones:['hips']},{sdf:upper,bones:['spine','chest']}],blend:.05,color:(p)=>{const w=Math.sin(Math.atan2(p[2],p[0])*10)*.03+.12;return p[1]<w?mix3(hex('#e8e0c8'),hex('#3a6a9a'),smooth(w-.02,w,p[1])):mix3(hex('#2a7080'),hex('#3a9090'),fbm([p[0]*15,p[1]*30,p[2]*15],2))}},
 {m:'cloth',sdf:sleeves,tris:4000,regions:H.regions.filter(r=>/^arm/.test(r.bones[0])),blend:.04,color:(p)=>mix3(hex('#2a7080'),hex('#c49535'),smooth(.86,.84,p[1]))},
 {m:'gold',sdf:crown,tris:3500,bone:'head',bb:[[-.2,1.68,-.22],[.2,2.1,.22]],color:()=>hex('#c49535')},
 {m:'hair',sdf:union(beard,whisk,hair),tris:6000,bone:'head',bb:[[-.24,1.3,-.22],[.22,1.9,.22]],color:(p)=>mix3(hex('#dedad0'),hex('#9e9a90'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'jade',sdf:jewel,tris:800,bone:'handR',bb:[[-.2,.6,-.45],[.05,.85,-.2]],color:()=>hex('#60e0d0')},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.14,1.66,-.07],[-.07,1.74,.07]],color:()=>hex('#f0c040')}]};

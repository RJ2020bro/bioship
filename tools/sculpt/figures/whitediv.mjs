// The White Div of Mazandaran (Shahnameh): a towering white demon, chalk skin with grey veining,
// curled ram horns, a mane of white hair, leopard-spotted loin hide and a boulder in hand.
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
import {handR,hairCap} from './_kit.mjs';
const H=human({armW:.07,mus:1.35,girth:1.15,belly:.2,headS:1.1,jaw:1.3,brow:1.7});const S=H.S;
const ram=mirrorZ(tube([[.0,1.77,.07],[.05,1.83,.12],[.08,1.76,.17],[.03,1.68,.17],[-.04,1.7,.14]].map(S),[.034,.03,.024,.016,.006],.012));
const ridges=p=>.004*Math.sin(Math.atan2(p[1]-1.75,p[0])*40);
const horns=disp(ram,ridges);
const mane=hairCap(S,{back:.42,w:1.2});
const beard=disp(cone(S([-.09,1.6,0]),S([-.11,1.44,0]),.06,.02),.012,30);
const trunk=smin(.045,H.torso,mirrorZ(H.legL));
const hide=disp(p=>Math.max(trunk(p)-.028,Math.max(p[1]-1.0,.68-p[1])),.008,25);
const h=handR(H);const rock=disp(sphere([h[0]-.02,h[1]-.06,h[2]-.03],.12),.05,9);
const eyes=mirrorZ(sphere(S([-.1,1.7,.035]),.016));
export default {meta:{bright:.66,scale:5},h:.0085,ao:.035,bb:[[-.36,-.02,-.5],[.32,2.05,.5]],parts:[
 {m:'skin',sdf:H.body,tris:22000,regions:H.regions,blend:.03,color:(p)=>{const v=fbm([p[0]*9,p[1]*9,p[2]*9],3),vein=smooth(.6,.75,fbm([p[0]*30,p[1]*30,p[2]*30],3));return mix3(mix3(hex('#a8a69e'),hex('#c4c2ba'),v),hex('#8a8c94'),vein*.35)}},
 {m:'bone',sdf:horns,h:.005,tris:2000,bone:'head',bb:[[-.18,1.6,-.28],[.18,1.95,.28]],color:(p)=>mix3(hex('#3a342c'),hex('#7a6e5a'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'hair',sdf:union(mane,beard),tris:6000,bone:'head',bb:[[-.24,1.2,-.2],[.25,1.92,.2]],color:(p)=>mix3(hex('#cfccc2'),hex('#8e8c84'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'fur',sdf:hide,tris:4500,regions:H.regions.filter(r=>!/^arm/.test(r.bones[0])),blend:.06,color:(p)=>fbm([p[0]*40,p[1]*40,p[2]*40],2)>.62?hex('#2a1e14'):hex('#b8904a')},
 {m:'stone',sdf:rock,tris:2500,bone:'handR',bb:[[-.25,.5,-.5],[.12,.9,-.15]],color:(p)=>mix3(hex('#4e4a44'),hex('#726c62'),fbm([p[0]*20,p[1]*20,p[2]*20],2))},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.14,1.66,-.08],[-.06,1.75,.08]],color:()=>hex('#c02818')}]};

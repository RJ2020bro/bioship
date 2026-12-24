// Kumbhakarna: the colossal sleeping rakshasa of the Ramayana. Dark blue-grey skin, enormous gut,
// small tusks, a gold crown (mukuta), heavy gold armlets and belt, an ochre dhoti, and an iron mace.
import {sphere,ellipsoid,cone,capsule,tube,torus,box,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
const H=human({armW:.15,mus:1.1,girth:1.3,belly:1.4,headS:1.15,jaw:1.25,brow:1.5});
const S=H.S;
const trunk=smin(.045,H.torso,mirrorZ(H.legL));
const dhoti=disp(p=>Math.max(trunk(p)-.03,Math.max(p[1]-.98,.4-p[1])),p=>.01*(fbm([p[0]*12,p[1]*40,p[2]*12],2)-.5));
const belt=p=>Math.max(trunk(p)-.045,Math.abs(p[1]-1.0)-.03);
const crown=smin(.01,cone(S([.0,1.78,0]),S([.0,1.98,0]),.1,.035),torus(S([-.005,1.79,0]),.1,.018),sphere(S([0,2.0,0]),.03));
const tusks=mirrorZ(cone(S([-.115,1.61,.035]),S([-.14,1.67,.05]),.012,.003));
const hand=[H.hand[0],H.hand[1],-H.hand[2]];
const armlets=mirrorZ(union(torus(at(H.arm,H.elbow,.55),.055,.012),torus(at(H.elbow,H.wrist,.8),.042,.01)));
const eyes=mirrorZ(sphere(S([-.098,1.7,.035]),.017));
const mace=smin(.02,capsule([hand[0],hand[1]+.08,hand[2]],[hand[0]-.06,.3,hand[2]-.05],.022),
 disp(sphere([hand[0]-.08,.18,hand[2]-.06],.11),p=>.015*Math.abs(Math.sin(p[0]*80)*Math.sin(p[1]*80)*Math.sin(p[2]*80))));
const skinA=hex('#2b3548'),skinB=hex('#3d4a5e');
export default {meta:{bright:.77,scale:5.6},h:.009,ao:.03,bb:[[-.4,-.02,-.48],[.3,2.08,.48]],parts:[
 {m:'skin',sdf:H.body,tris:20000,regions:H.regions,blend:.02,color:(p)=>mix3(skinA,skinB,fbm([p[0]*8,p[1]*8,p[2]*8],3))},
 {m:'cloth',sdf:dhoti,tris:5000,regions:H.regions.filter(r=>!/^arm/.test(r.bones[0])),blend:.06,color:(p)=>mix3(hex('#9a6418'),hex('#c08a2a'),fbm([p[0]*15,p[1]*40,p[2]*15],2))},
 {m:'gold',sdf:union(belt,armlets),tris:3500,regions:H.regions,blend:.01,color:()=>hex('#b8892e')},
 {m:'gold',sdf:crown,tris:3000,bone:'head',bb:[[-.2,1.7,-.18],[.16,2.12,.18]],color:()=>hex('#c49535')},
 {m:'bone',sdf:tusks,h:.004,tris:400,bone:'head',bb:[[-.2,1.55,-.1],[-.08,1.72,.1]],color:()=>hex('#e0d6be')},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.14,1.65,-.08],[-.06,1.75,.08]],color:()=>hex('#e0a040')},
 {m:'metal',sdf:mace,tris:3000,bone:'handR',bb:[[-.3,.0,-.5],[.06,.88,-.15]],color:()=>hex('#2e2e32')}]};

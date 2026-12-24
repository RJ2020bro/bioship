// Circe of Aeaea: the sorceress of the Odyssey. Long dark hair, a gold diadem, a saffron and purple peplos,
// a wand of cornel wood in the right hand and the drugged cup in the left.
import {sphere,ellipsoid,cone,capsule,tube,torus,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
import {robe,hairCap,handR,handL} from './_kit.mjs';
const H=human({mus:.4,girth:.84,headS:1.02,jaw:.82,brow:.8});const S=H.S;
const hair=hairCap(S,{back:.5,w:1.04});
const diadem=torus(S([-.005,1.775,0]),.1,.008);
const peplos=robe(1.08,.0,.17,.27,{fold:.014});
const top=p=>Math.max(H.torso(p)-.022,Math.max(p[1]-1.42,1.0-p[1]));
const shawl=disp(p=>Math.max(smin(.04,H.torso,mirrorZ(H.armL))(p)-.03,Math.max(p[1]-1.47,1.28-p[1])),.006,25);
const h=handR(H);const wand=capsule([h[0],h[1]+.1,h[2]],[h[0]-.06,h[1]-.3,h[2]-.02],.008);
const hl=handL(H);const cup=smin(.01,cut(.005,ellipsoid([hl[0]-.04,hl[1]-.06,hl[2]+.02],[.04,.025,.04]),sphere([hl[0]-.04,hl[1]-.04,hl[2]+.02],.034)),capsule([hl[0]-.04,hl[1]-.12,hl[2]+.02],[hl[0]-.04,hl[1]-.08,hl[2]+.02],.008));
const eyes=mirrorZ(sphere(S([-.1,1.7,.035]),.014));
export default {meta:{bright:.8,scale:4.3},h:.008,ao:.03,bb:[[-.34,-.02,-.44],[.3,2.0,.44]],parts:[
 {m:'skin',sdf:H.body,tris:18000,regions:H.regions,blend:.03,color:(p)=>mix3(hex('#a87a5e'),hex('#c09074'),fbm([p[0]*10,p[1]*10,p[2]*10],3))},
 {m:'cloth',sdf:union(peplos,top),tris:7000,regions:[{sdf:peplos,bones:['hips']},{sdf:top,bones:['spine','chest']}],blend:.05,color:(p)=>{const b=Math.abs(p[1]-.15)<.03||Math.abs(p[1]-.25)<.012;return b?hex('#c49535'):mix3(hex('#4a1e4e'),hex('#6a2e6a'),fbm([p[0]*15,p[1]*25,p[2]*15],2))}},
 {m:'cloth',sdf:shawl,tris:3500,regions:H.regions.filter(r=>!/^(hip|knee)/.test(r.bones[0])),blend:.05,color:(p)=>mix3(hex('#c88a2a'),hex('#e0a848'),fbm([p[0]*20,p[1]*20,p[2]*20],2))},
 {m:'hair',sdf:hair,tris:6000,bone:'head',bb:[[-.2,1.0,-.18],[.22,1.9,.18]],color:(p)=>mix3(hex('#1e1410'),hex('#3a261a'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'gold',sdf:union(diadem,cup),tris:2500,regions:[{sdf:diadem,bones:['head']},{sdf:cup,bones:['handL']}],color:()=>hex('#c49535')},
 {m:'wood',sdf:wand,h:.004,tris:600,bone:'handR',bb:[[-.2,.3,-.45],[.1,1.0,-.15]],color:()=>hex('#5a3a22')},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.14,1.66,-.07],[-.07,1.74,.07]],color:()=>hex('#3a2a20')}]};

// Izanami, Queen of Yomi: the creator goddess after death. A white burial kimono with a left-over-right
// collar, a black obi, waist-length black hair, ash-grey skin, and a paper triangle (hitaikakushi) on the brow.
import {sphere,ellipsoid,cone,capsule,tube,box,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp,rot} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
import {robe,hairCap} from './_kit.mjs';
const H=human({mus:.35,girth:.84,headS:1.0,jaw:.82,brow:.8});const S=H.S;
const hair=hairCap(S,{back:.75,w:1.1});
const kimono=robe(1.05,.0,.17,.25,{fold:.008});
const upper=p=>Math.max(H.torso(p)-.028,Math.max(p[1]-1.46,1.0-p[1]));
const sleeves=disp(mirrorZ(cone(at(H.arm,H.elbow,.3),[H.wrist[0]+.02,H.wrist[1]-.04,H.wrist[2]+.02],.07,.11)),.006,20);
const obi=p=>Math.max(H.torso(p)-.04,Math.abs(p[1]-1.06)-.055);
const tri=rot('z',0,cone(S([-.1,1.77,0]),S([-.105,1.74,0]),.03,.002));
const eyes=mirrorZ(sphere(S([-.1,1.7,.035]),.014));
const white=hex('#dcd8cc');
export default {meta:{bright:.75,scale:4.4},h:.008,ao:.03,bb:[[-.34,-.02,-.46],[.3,2.0,.46]],parts:[
 {m:'skin',sdf:H.body,tris:16000,regions:H.regions,blend:.03,color:(p)=>mix3(hex('#8a8a86'),hex('#a8a6a0'),fbm([p[0]*10,p[1]*10,p[2]*10],3))},
 {m:'cloth',sdf:union(kimono,upper),tris:7000,regions:[{sdf:kimono,bones:['hips']},{sdf:upper,bones:['spine','chest']}],blend:.05,color:(p)=>mix3(white,hex('#9c9890'),smooth(.25,0,p[1])*.8+.2*fbm([p[0]*20,p[1]*20,p[2]*20],2))},
 {m:'cloth',sdf:sleeves,tris:4000,regions:H.regions.filter(r=>/^arm/.test(r.bones[0])),blend:.04,color:(p)=>mix3(white,hex('#b0aca2'),fbm([p[0]*20,p[1]*20,p[2]*20],2))},
 {m:'cloth',sdf:obi,tris:1500,bone:'spine',bb:[[-.3,.98,-.3],[.3,1.14,.3]],color:()=>hex('#18161a')},
 {m:'hair',sdf:hair,tris:7000,bone:'head',bb:[[-.2,.7,-.2],[.26,1.9,.2]],color:(p)=>mix3(hex('#0e0c10'),hex('#24202a'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'cloth',sdf:tri,h:.004,tris:300,bone:'head',bb:[[-.15,1.72,-.05],[-.07,1.8,.05]],color:()=>hex('#eeeae0')},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.14,1.66,-.07],[-.07,1.74,.07]],color:()=>hex('#d0e8ff')}]};

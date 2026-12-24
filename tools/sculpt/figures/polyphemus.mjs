// Polyphemus: a hulking, weathered shepherd-cyclops. One deep-set eye under a single heavy brow ridge,
// matted beard, pot belly over a sheepskin wrap, and a rough pine-trunk club in the right hand.
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,hex,mix3,fbm,ridge,smooth,disp} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
const H=human({armW:.05,mus:.9,girth:1.25,belly:1,headS:1.25,jaw:1.3,brow:1.8,eye1:true});
const S=H.S;
// gnarled skin: veins and folds
const skin=disp(H.body,p=>.004*ridge([p[0]*18,p[1]*18,p[2]*18],3));
// sheepskin wrap around hips, tied over the left shoulder
const trunk=smin(.045,H.torso,mirrorZ(H.legL));
const wrap=p=>Math.max(trunk(p)-.03,Math.abs(p[1]-.86)-.13+.025*Math.sin(Math.atan2(p[2],p[0])*5));
const wrapS=disp(wrap,p=>.014*(fbm([p[0]*30,p[1]*30,p[2]*30],3)-.5));
// hair and beard
const beard=disp(smin(.03,ellipsoid(S([-.08,1.58,0]),[.07,.1,.085]),cone(S([-.08,1.6,0]),S([-.1,1.45,0]),.07,.03)),p=>.01*fbm([p[0]*40,p[1]*25,p[2]*40],3));
const hair=disp(cut(.03,ellipsoid(S([.01,1.73,0]),[.115,.12,.105]),p=>Math.min(p[0]+.04,p[1]-S([0,1.64,0])[1])),p=>.012*fbm([p[0]*35,p[1]*35,p[2]*35],3));
const eye=sphere(S([-.1,1.71,0]),.028);
// club: tapered, knotted pine trunk from the right hand to the ground
const hand=[H.hand[0],H.hand[1],-H.hand[2]];
const club=disp(tube([[hand[0],hand[1]+.1,hand[2]-.01],[hand[0]-.03,hand[1]-.15,hand[2]-.04],[hand[0]-.08,.25,hand[2]-.06],[hand[0]-.12,.02,hand[2]-.07]],[.03,.035,.055,.075],.03),
 p=>.008*ridge([p[0]*25,p[1]*6,p[2]*25],2));
const tan=hex('#6a584c'),sun=hex('#7d6a5c'),dirt=hex('#3e3029');
export default {meta:{bright:.77,scale:4.6},h:.0085,ao:.03,bb:[[-.32,-.02,-.46],[.28,2.0,.46]],parts:[
 {m:'skin',sdf:skin,tris:20000,regions:H.regions,blend:.04,color:(p)=>{const v=fbm([p[0]*9,p[1]*9,p[2]*9],3);return mix3(mix3(tan,sun,v),dirt,smooth(.45,.1,p[1])*.6)}},
 {m:'fur',sdf:wrapS,tris:6000,regions:H.regions.filter(r=>!/^arm/.test(r.bones[0])),blend:.05,color:(p)=>mix3(hex('#b8ab90'),hex('#7d705c'),fbm([p[0]*20,p[1]*20,p[2]*20],3))},
 {m:'hair',sdf:union(beard,hair),tris:6000,bone:'head',bb:[[-.24,1.38,-.17],[.18,1.95,.17]],color:(p)=>mix3(hex('#4a3d32'),hex('#6e6052'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'eye',sdf:eye,h:.004,tris:400,bone:'head',bb:[[-.16,1.66,-.05],[-.06,1.78,.05]],color:()=>hex('#d8c48a')},
 {m:'wood',sdf:club,tris:3000,bone:'handR',bb:[[-.3,-.08,-.5],[.08,.92,-.18]],color:(p)=>mix3(hex('#4a3422'),hex('#6e5236'),fbm([p[0]*30,p[1]*8,p[2]*30],3))}]};

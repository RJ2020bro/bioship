// Geryon of Erytheia: three warrior bodies joined at one waist, each in a bronze crested helmet,
// a crimson herdsman's kilt over the shared hips, and a herding club in the middle body's hand.
import {sphere,ellipsoid,cone,capsule,tube,box,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp,rot} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
import {handR,robe} from './_kit.mjs';
const H=human({armW:.04,mus:1.3,girth:1.1,headS:1.02,jaw:1.2,brow:1.3});const S=H.S;
const P=[0,.98,0],TILT={A:-.6,B:0,C:.6};
const neck=cone([0,1.44,0],[-.01,1.62,0],.085,.062);
const upper=smin(.045,H.torso,neck,mirrorZ(H.armL),H.head);
const helm=smin(.02,cut(.02,ellipsoid(S([.0,1.735,0]),[.112,.1,.1]),p=>Math.max(-(p[1]-S([0,1.69,0])[1]),-(p[0]+.04))),
 ellipsoid(S([.02,1.815,0]),[.07,.03,.03]));
const crest=ellipsoid(S([.03,1.835,0]),[.1,.05,.016]);
const bodyOf=k=>TILT[k]?rot('x',TILT[k],upper,P):upper;
const helmOf=k=>TILT[k]?rot('x',TILT[k],helm,P):helm;
const crestOf=k=>TILT[k]?rot('x',TILT[k],crest,P):crest;
const legs=mirrorZ(H.legL);
const body=smin(.05,legs,bodyOf('A'),bodyOf('B'),bodyOf('C'));
const ren=(bones,k)=>bones.map(b=>/^(hip|knee|ankle|toe)/.test(b)||b==='hips'?b:b+k);
const regions=[];
for(const k of ['A','B','C'])for(const r of H.regions){if(/^(hip[LR]|knee|ankle|toe)/.test(r.bones[0]))continue;
 regions.push({sdf:TILT[k]?rot('x',TILT[k],r.sdf,P):r.sdf,bones:ren(r.bones,k)})}
for(const r of H.regions)if(/^(hip[LR]|knee|ankle|toe)/.test(r.bones[0]))regions.push(r);
const kilt=robe(1.02,.7,.16,.2,{fold:.012,dx:0});
const h=handR(H);
const club=disp(tube([[h[0]+.02,h[1]-.06,h[2]],[h[0]-.04,h[1]+.25,h[2]-.03],[h[0]-.09,h[1]+.5,h[2]-.06]],[.022,.034,.055],.03),p=>.008*(fbm([p[0]*30,p[1]*30,p[2]*30],2)-.5));
const eyesB=mirrorZ(sphere(S([-.1,1.7,.035]),.015));
const eyes=union(eyesB,rot('x',TILT.A,eyesB,P),rot('x',TILT.C,eyesB,P));
const skin=hex('#9a6436'),skin2=hex('#b88050');
export default {meta:{bright:.8,scale:4.6},h:.0085,ao:.032,bb:[[-.36,-.02,-.9],[.32,2.0,.9]],parts:[
 {m:'skin',sdf:body,tris:26000,regions,blend:.03,color:(p)=>mix3(skin,skin2,fbm([p[0]*14,p[1]*14,p[2]*14],3))},
 {m:'gold',sdf:union(helmOf('A'),helmOf('B'),helmOf('C')),tris:4500,regions:[{sdf:helmOf('A'),bones:['headA']},{sdf:helmOf('B'),bones:['headB']},{sdf:helmOf('C'),bones:['headC']}],
  color:(p)=>mix3(hex('#8a5a22'),hex('#c89040'),fbm([p[0]*24,p[1]*24,p[2]*24],2))},
 {m:'hide',sdf:union(crestOf('A'),crestOf('B'),crestOf('C')),tris:2400,regions:[{sdf:crestOf('A'),bones:['headA']},{sdf:crestOf('B'),bones:['headB']},{sdf:crestOf('C'),bones:['headC']}],
  color:(p)=>mix3(hex('#8a1a14'),hex('#c02a1c'),fbm([p[0]*40,p[1]*40,p[2]*40],2))},
 {m:'hide',sdf:kilt,tris:5000,bone:'hips',bb:[[-.32,.55,-.34],[.32,1.08,.34]],color:(p)=>mix3(hex('#7a1410'),hex('#a8241a'),fbm([p[0]*20,p[1]*40,p[2]*20],2))},
 {m:'wood',sdf:club,tris:2500,bone:'handRB',bb:[[-.25,.55,-.5],[.12,1.35,-.12]],color:(p)=>mix3(hex('#4a3020'),hex('#6a4a30'),fbm([p[0]*30,p[1]*60,p[2]*30],2))},
 {m:'eye',sdf:eyes,h:.004,tris:600,regions:[{sdf:eyesB,bones:['headB']},{sdf:rot('x',TILT.A,eyesB,P),bones:['headA']},{sdf:rot('x',TILT.C,eyesB,P),bones:['headC']}],color:()=>hex('#ffb040')}]};

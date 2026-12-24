// The Jinni of the Brass Bottle: a smokeless-fire spirit, blue-violet skin, a topknot, gold cuffs and an
// earring, bare chest over a sash, and below the waist a tail of smoke that pours back into the bottle.
import {sphere,ellipsoid,cone,capsule,tube,torus,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
const H=human({armW:.08,mus:1.2,girth:1.05,headS:1.05,jaw:1.15,brow:1.2});const S=H.S;
const tailPts=[[0,.98,0],[.03,.78,0],[.05,.63,0],[.15,.23,0],[.1,-.07,0],[-.02,-.15,0]];
const tail=disp(tube(tailPts,[.15,.17,.14,.09,.05,.02],.06),p=>.025*(fbm([p[0]*12,p[1]*6+1,p[2]*12],3)-.5));
const upper=smin(.045,H.torso,cone([0,1.44,0],[-.01,1.62,0],.085,.07),mirrorZ(H.armL));
const body=smin(.03,upper,H.head,tail);
const topknot=smin(.02,sphere(S([.02,1.83,0]),.04),cone(S([.02,1.85,0]),S([.06,1.96,0]),.025,.004));
const sash=disp(p=>Math.max(H.torso(p)-.04,Math.abs(p[1]-1.02)-.04),.006,30);
const cuffs=mirrorZ(union(torus(at(H.elbow,H.wrist,.78),.044,.014),torus(at(H.arm,H.elbow,.5),.058,.01)));
const ear=mirrorZ(torus(S([-.0,1.63,.095]),.016,.004));
const eyes=mirrorZ(sphere(S([-.1,1.7,.035]),.015));
const tailR=[{sdf:upper,bones:['hips','spine','chest']},{sdf:H.head,bones:['head']},{sdf:p=>H.regions[3].sdf(p),bones:['armL','elbowL','wristL','handL']},{sdf:p=>H.regions[4].sdf(p),bones:['armR','elbowR','wristR','handR']},
 {sdf:tube(tailPts.slice(1,4),[.17,.14,.09],.04),bones:['tail1','tail2']},{sdf:tube(tailPts.slice(3),[.09,.05,.02],.03),bones:['tail2','tail3']}];
export default {meta:{bright:.8,scale:4.8},h:.0085,ao:.03,bb:[[-.36,-.24,-.48],[.34,2.02,.48]],parts:[
 {m:'skin',sdf:body,tris:22000,regions:tailR,blend:.05,color:(p)=>{const s=mix3(hex('#3a4a9a'),hex('#5a64b8'),fbm([p[0]*9,p[1]*9,p[2]*9],3));return mix3(s,hex('#b0b8e8'),smooth(.8,.1,p[1])*.8)}},
 {m:'hair',sdf:topknot,tris:1500,bone:'head',bb:[[-.06,1.76,-.07],[.12,2.0,.07]],color:()=>hex('#14121c')},
 {m:'cloth',sdf:sash,tris:2500,bone:'hips',bb:[[-.3,.94,-.32],[.3,1.1,.32]],color:(p)=>mix3(hex('#a42a1e'),hex('#c84a2a'),fbm([p[0]*20,p[1]*20,p[2]*20],2))},
 {m:'gold',sdf:union(cuffs,ear),tris:2500,regions:H.regions,blend:.01,color:()=>hex('#c49535')},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.14,1.66,-.07],[-.07,1.74,.07]],color:()=>hex('#f0e070')}]};

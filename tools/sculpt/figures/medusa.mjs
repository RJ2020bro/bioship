// Medusa: the gorgon of the far west. Green-bronze scaled skin, a crown of living snakes, a pleated
// chiton gathered at the waist, gold armbands, and pale eyes that glow (the game adds the gaze).
import {sphere,ellipsoid,cone,capsule,tube,torus,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
import {robe} from './_kit.mjs';
const H=human({mus:.55,girth:.86,headS:1.02,jaw:.85,brow:.9});const S=H.S;
const scales=disp(H.body,p=>.003*Math.abs(Math.sin(p[0]*150+Math.sin(p[1]*150)*1.5)*Math.sin(p[2]*150)));
const snakes=[];for(let i=0;i<11;i++){const a=-1.6+i*.32,base=S([.02*Math.cos(a)+.02,1.75+.03*Math.cos(a),.09*Math.sin(a)]);
 const out=[base[0]+.06+.03*Math.cos(a*3),base[1]+.06+.05*Math.sin(i*1.7),base[2]+.11*Math.sin(a)];const tip=[out[0]-.06,out[1]+.03*Math.cos(i),out[2]+.05*Math.sin(a)];
 snakes.push(tube([base,[(base[0]+out[0])/2,out[1]+.03,(base[2]+out[2])/2],out,tip],[.016,.014,.012,.009],.01),ellipsoid([tip[0]-.01,tip[1],tip[2]],[.022,.012,.014]))}
const hair=union(...snakes);
const chiton=robe(1.04,.0,.17,.24,{fold:.01});
const top=p=>Math.max(smin(.04,H.torso)(p)-.02,Math.max(p[1]-1.37,1.0-p[1]));
const bands=mirrorZ(union(torus(at(H.arm,H.elbow,.5),.05,.01),torus(at(H.elbow,H.wrist,.85),.038,.009)));
const eyes=mirrorZ(sphere(S([-.1,1.7,.035]),.016));
export default {meta:{bright:.78,scale:4.4},h:.008,ao:.03,bb:[[-.32,-.02,-.44],[.3,2.0,.44]],parts:[
 {m:'scale',sdf:scales,tris:20000,regions:H.regions,blend:.03,color:(p)=>mix3(mix3(hex('#3e5a3a'),hex('#6a7e4a'),fbm([p[0]*12,p[1]*12,p[2]*12],3)),hex('#a08a4a'),smooth(.7,.85,fbm([p[0]*40,p[1]*40,p[2]*40],2))*.4)},
 {m:'cloth',sdf:union(chiton,top),tris:7000,regions:[{sdf:chiton,bones:['hips']},{sdf:top,bones:['spine','chest']}],blend:.05,color:(p)=>mix3(hex('#c8c0aa'),hex('#8e8470'),smooth(.2,.0,p[1])+.3*fbm([p[0]*20,p[1]*20,p[2]*20],2))},
 {m:'scale',sdf:hair,tris:7000,bone:'head',bb:[[-.2,1.62,-.3],[.3,2.02,.3]],color:(p)=>mix3(hex('#2e4a24'),hex('#7a8a3a'),fbm([p[0]*40,p[1]*40,p[2]*40],2))},
 {m:'gold',sdf:bands,tris:2000,regions:H.regions,blend:.01,color:()=>hex('#b8892e')},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.14,1.66,-.07],[-.07,1.74,.07]],color:()=>hex('#e8f0a0')}]};

// Leviathan (Job 41): a vast armoured sea-serpent. A thick neck rises from the water ending in a crested,
// long-jawed head; three coils of its body break the surface behind it, each with a row of dorsal spines.
import fs from 'fs';
import {ellipsoid,cone,tube,smin,union,hex,mix3,fbm,ridge,smooth,disp,add,lerp,len} from '../lib.mjs';
import {beastHead} from './_heads.mjs';
const rig=JSON.parse(fs.readFileSync(new URL('../rigs/leviathan.json',import.meta.url)));
const P=n=>rig.bones.find(b=>b[0]===n)[2];
const pts=[0,1,2,3,4,5,6].map(k=>P('n0'+k)).concat([P('n0h')]);const H=pts[7];
const neck=tube(pts.slice(0,7).concat([add(H,[.2,-.1,0])]),pts.map((_,k)=>lerp(.85,.42,k/7)),.1);
const h=beastHead(H,1.7,{horns:true,crest:true});
// dorsal frill along the back of the neck (+x side)
const frill=p=>{const r=lerp(.85,.42,(p[1]+.4)/5.2);return Math.max(Math.abs(p[2])-.03,Math.hypot(p[0],p[2])-(r+.35+.12*Math.sin(p[1]*9)),r*.5-p[0])};
const frillC=p=>Math.max(frill(p),.2-p[1],p[1]-4.6);
const coil=c=>{const arc=p=>{const q=[p[0]-c[0],p[1]-c[1],p[2]-c[2]];return Math.hypot(Math.hypot(q[0],q[1])-1.15,q[2])-.62};return p=>Math.max(arc(p),-.9-p[1])};
const spines=c=>union(...[-.9,-.45,0,.45,.9].map(a=>{const b=[c[0]+Math.sin(a)*1.7,c[1]+Math.cos(a)*1.7,0];return cone([c[0]+Math.sin(a)*1.5,c[1]+Math.cos(a)*1.5,0],[c[0]+Math.sin(a)*2.25,c[1]+Math.cos(a)*2.25,0],.14,.01)}));
const C=[0,1,2].map(i=>P('c'+i));
const coils=C.map(coil),sp=C.map(spines);
const base=ellipsoid([.3,-.6,0],[1.4,.6,1.1]);
const body=disp(smin(.3,neck,base,frillC),p=>.025*(ridge([p[0]*5,p[1]*5,p[2]*5],2)-.5));
const regions=[{sdf:base,bones:['body']},{sdf:neck,bones:[0,1,2,3,4,5,6].map(k=>'n0'+k)},{sdf:frillC,bones:[0,1,2,3,4,5,6].map(k=>'n0'+k)},{sdf:h.head,bones:['n0h']},{sdf:h.jaw,bones:['n0j']},...C.map((c,i)=>({sdf:p=>Math.min(coils[i](p),sp[i](p)),bones:['c'+i]}))];
const A=hex('#16252b'),B=hex('#2c4a52'),belly=hex('#8a9488');
const col=(p,n)=>{let c=mix3(A,B,fbm([p[0]*1.4,p[1]*1.4,p[2]*1.4],3));c=mix3(c,belly,smooth(.2,.9,-n[0])*smooth(.5,-.5,n[1])*.4);
 return mix3(c,hex('#4f7a80'),smooth(.72,.85,ridge([p[0]*7,p[1]*7,p[2]*7],2))*.4)};
export default {meta:{bright:.77,scale:1},h:.04,ao:.14,bb:[[-2.2,-1.3,-1.6],[11.6,6.4,1.6]],parts:[
 {m:'scale',sdf:union(body,h.head,h.jaw,...coils),tris:32000,regions,blend:.08,color:col},
 {m:'horn',sdf:union(...sp),h:.02,tris:2500,regions,blend:.01,bb:[[1.4,.5,-.2],[11.6,2.6,.2]],color:()=>hex('#2a2a26')},
 {m:'bone',sdf:h.teeth,h:.008,tris:1800,bone:'n0h',bb:[[-1.8,4.3,-.4],[-.3,5.0,.4]],color:()=>hex('#d8d0b8')},
 {m:'eye',sdf:h.eye,h:.01,tris:600,bone:'n0h',bb:[[-.8,4.8,-.4],[-.3,5.2,.4]],color:()=>hex('#a8e0ff')}]};

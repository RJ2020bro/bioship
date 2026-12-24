// The Lernaean Hydra: a heavy, low-slung swamp serpent-body with nine thick necks, each ending in a horned,
// long-jawed head. Scales darken to bronze-green with a pale ridged throat.
import fs from 'fs';
import {ellipsoid,tube,smin,union,hex,mix3,fbm,ridge,smooth,disp,add,lerp} from '../lib.mjs';
import {beastHead} from './_heads.mjs';
const rig=JSON.parse(fs.readFileSync(new URL('../rigs/hydra.json',import.meta.url)));
const P=n=>rig.bones.find(b=>b[0]===n)[2];
const necks=[],heads=[],jaws=[],teeth=[],eyes=[],regions=[];
for(let i=0;i<9;i++){const pts=[0,1,2,3,4,5,6].map(k=>P('n'+i+k)).concat([P('n'+i+'h')]);const H=pts[7];
 const neck=disp(tube(pts.slice(0,7).concat([add(H,[.15,-.05,0])]),pts.map((_,k)=>lerp(.5,.24,k/7)),.08),p=>.03*(ridge([p[0]*4,p[1]*4,p[2]*4],2)-.5));
 const h=beastHead(H,1.15,{horns:true});
 necks.push(neck);heads.push(h.head);jaws.push(h.jaw);teeth.push(h.teeth);eyes.push(h.eye);
 regions.push({sdf:neck,bones:[0,1,2,3,4,5,6].map(k=>'n'+i+k)},{sdf:h.head,bones:['n'+i+'h']},{sdf:h.jaw,bones:['n'+i+'j']});}
const mass=disp(smin(.5,ellipsoid([2.4,.4,0],[2.4,1.1,3.4]),ellipsoid([4.6,.0,0],[1.6,.6,1.0]),...necks.map(n=>p=>Math.max(n(p),p[1]-1.8))),
 p=>.08*(ridge([p[0]*1.2,p[1]*1.2,p[2]*1.2],3)-.5));
const regAll=[{sdf:mass,bones:['body']},...regions];
const A=hex('#1c2a1e'),B=hex('#3d4a2a'),throat=hex('#8a8462');
export default {meta:{bright:.77,scale:1.25},h:.04,ao:.14,bb:[[-.3,-.8,-8.3],[6.4,7.0,8.3]],parts:[
 {m:'scale',sdf:union(smin(.3,mass,...necks),...heads,...jaws),tris:34000,regions:regAll,blend:.06,
  color:(p,n)=>{let c=mix3(A,B,fbm([p[0]*1.5,p[1]*1.5,p[2]*1.5],3));c=mix3(c,throat,smooth(.1,.8,-n[0])*smooth(1.5,3,p[1])*.45);return mix3(c,hex('#6a6040'),smooth(.7,.85,ridge([p[0]*6,p[1]*6,p[2]*6],2))*.4)}},
 {m:'bone',sdf:union(...teeth),h:.009,tris:7000,regions,blend:.005,bb:[[-.2,5.3,-8.0],[2.0,6.4,8.0]],color:()=>hex('#d8ceb2')},
 {m:'eye',sdf:union(...eyes),h:.012,tris:1500,regions,blend:.005,bb:[[.1,5.6,-7.6],[1.6,6.4,7.6]],color:()=>hex('#d8a030')}]};

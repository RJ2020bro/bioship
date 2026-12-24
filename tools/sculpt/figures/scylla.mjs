// Scylla (Odyssey XII): a sea-nymph from the waist up, and below it a dark, barnacled sea-beast
// from which six long necks rise, each ending in a lean, long-jawed head with rows of teeth.
import fs from 'fs';
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,hex,mix3,fbm,ridge,smooth,disp,add,sub,mul,lerp} from '../lib.mjs';
import {human} from './_human.mjs';
const rig=JSON.parse(fs.readFileSync(new URL('../rigs/scylla.json',import.meta.url)));
const P=n=>rig.bones.find(b=>b[0]===n)[2];
// the woman: anatomy builder scaled onto the w_ bones (hips .94, head top 3.54, at x -1.2)
const WS=3.2,WO=[-1.2,.94-.98*WS,0];
const Hm=human({mus:.2,girth:.85,headS:1.05});
const toW=f=>p=>f([(p[0]-WO[0])/WS,(p[1]-WO[1])/WS,(p[2]-WO[2])/WS])*WS;
const womanTorso=toW(smin(.03,Hm.torso,Hm.head,cone([0,1.44,0],[-.01,1.62,0],.05,.045)));
const womanArms=toW(mirrorZ(Hm.armL));
const breast=toW(mirrorZ(ellipsoid([-.1,1.3,.07],[.05,.055,.055])));
const womanU=smin(.08,womanTorso,womanArms,breast),woman=p=>Math.max(womanU(p),1.0-p[1]);
const hair=disp(toW(smin(.02,cut(.01,ellipsoid([.0,1.71,0],[.11,.13,.1]),p=>p[0]+.06),capsule([.05,1.66,0],[.1,1.3,0],.07))),p=>.02*(fbm([p[0]*8,p[1]*3,p[2]*8],3)-.5));
// six necks and heads
const necks=[],heads=[],jaws=[],teeth=[],eyes=[],regions=[];
for(let i=0;i<6;i++){const pts=[0,1,2,3,4,5,6].map(k=>P('n'+i+k)).concat([P('n'+i+'h')]);const H=pts[7];
 const rs=pts.map((_,k)=>lerp(.42,.2,k/7));
 const neck=tube(pts.slice(0,7).concat([add(H,[.15,-.05,0])]),rs,.08);
 const o=v=>add(H,v);
 let head;
 head=smin(.06,ellipsoid(o([.0,.05,0]),[.36,.28,.3]),cone(o([-.15,.0,0]),o([-.95,-.04,0]),.22,.09),
  p=>{const q=[p[0],p[1],H[2]+Math.abs(p[2]-H[2])];return ellipsoid(o([-.28,.16,.16]),[.2,.06,.07])(q)}); // brow ridges
 head=cut(.03,head,p=>p[1]-(H[1]-.08)+.03*(p[0]-H[0]));          // open the mouth (upper jaw only above the cut)
 head=cut(.02,head,p=>{const q=[p[0],p[1],H[2]+Math.abs(p[2]-H[2])];return sphere(o([-.32,.1,.17]),.06)(q)}); // eye sockets
 const jaw=cut(.02,cone(o([-.05,-.2,0]),o([-.85,-.27,0]),.17,.06),p=>(H[1]-.16)-p[1]-.02*(p[0]-H[0]));
 const tooth=[];for(let k=0;k<6;k++)for(const s of[-1,1]){const x=-.3-k*.1,z=s*(.16-k*.016);
  tooth.push(cone(o([x,-.06,z]),o([x-.01,-.2,z*.95]),.018,.004),cone(o([x+.02,-.2,z*.9]),o([x+.01,-.08,z*.88]),.016,.003))}
 const eye=p=>{const q=[p[0],p[1],H[2]+Math.abs(p[2]-H[2])];return sphere(o([-.31,.1,.16]),.045)(q)};
 necks.push(neck);heads.push(head);jaws.push(jaw);teeth.push(union(...tooth));eyes.push(eye);
 regions.push({sdf:neck,bones:[0,1,2,3,4,5,6].map(k=>'n'+i+k)},{sdf:head,bones:['n'+i+'h']},{sdf:jaw,bones:['n'+i+'j']});}
// the beast: a low, ridged mass at the waterline, merging into the woman's hips and every neck base
const mass=disp(smin(.35,ellipsoid([.4,.3,0],[1.4,.8,3.0]),ellipsoid([-1.15,.75,0],[.55,.6,.65]),...necks.map(n=>p=>Math.max(n(p),p[1]-1.6))),
 p=>.06*(ridge([p[0]*1.6,p[1]*1.6,p[2]*1.6],3)-.5));
const beast=smin(.25,mass,...necks);
const regAll=[{sdf:mass,bones:['body']},{sdf:p=>woman(p),bones:['w_hips','w_spine','w_chest']},...regions];
const hide=union(beast,...heads,...jaws);
const dark=hex('#1d2622'),mid=hex('#34433c'),belly=hex('#6b6a58');
export default {meta:{bright:.77,scale:1.5},h:.03,ao:.12,bb:[[-2.2,-.7,-6.9],[2.1,6.6,6.9]],parts:[
 {m:'hide',sdf:hide,h:.035,tris:30000,regions:regAll,blend:.06,color:(p,n)=>{const v=fbm([p[0]*2,p[1]*2,p[2]*2],3);let c=mix3(dark,mid,v);
   c=mix3(c,belly,smooth(.2,.9,-n[1])*.5);return mix3(c,hex('#8a8a78'),smooth(.72,.82,ridge([p[0]*5,p[1]*5,p[2]*5],2))*.5)}},
 {m:'skin',sdf:woman,h:.02,tris:9000,bb:[[-2.1,.9,-1.3],[-.4,3.7,1.3]],regions:[{sdf:womanTorso,bones:['w_spine','w_chest','w_neck','w_head']},{sdf:p=>p[2]>0?womanArms(p):1e3,bones:['w_armL','w_elbowL','w_wristL','w_handL']},{sdf:p=>p[2]<0?womanArms(p):1e3,bones:['w_armR','w_elbowR','w_wristR','w_handR']}],blend:.05,
  color:(p)=>mix3(hex('#9fa69a'),hex('#7d8a84'),fbm([p[0]*3,p[1]*3,p[2]*3],2))},
 {m:'hair',sdf:hair,h:.02,tris:3000,bone:'w_head',bb:[[-1.7,2.5,-.6],[-.5,3.8,.6]],color:(p)=>mix3(hex('#1a2420'),hex('#2e3d36'),fbm([p[0]*6,p[1]*2,p[2]*6],2))},
 {m:'bone',sdf:union(...teeth),h:.008,tris:6000,regions,blend:.005,bb:[[-.3,5.5,-6.3],[1.2,6.2,6.3]],color:()=>hex('#d8d0b8')},
 {m:'eye',sdf:union(...eyes),h:.01,tris:1200,regions,blend:.005,bb:[[-.1,5.9,-6.3],[1.0,6.3,6.3]],color:()=>hex('#c8b048')}]};

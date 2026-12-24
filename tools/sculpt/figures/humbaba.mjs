// Humbaba, guardian of the Cedar Forest (Gilgamesh): a lion-clawed giant whose face is a coil of entrails,
// scaled skin, a mane of cedar fronds, and a cedar trunk torn up as a club.
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
import {handR} from './_kit.mjs';
const H=human({armW:.07,mus:1.35,girth:1.15,headS:1.12,jaw:1.2,brow:1.6});const S=H.S;
const coil=p=>{const q=[p[0]-S([-.1,1.68,0])[0],p[1]-S([0,1.68,0])[1],p[2]];const r=Math.hypot(q[1],q[2]);return .006*Math.sin(r*160+Math.atan2(q[2],q[1])*2)*smooth(-.04,-.1,q[0]+.0)};
const skin=disp(H.body,p=>coil(p)+.004*Math.sin(p[0]*180)*Math.sin(p[1]*180)*Math.sin(p[2]*180));
const fronds=[];for(let i=0;i<14;i++){const a=-1.3+i*.2;const b=S([.0,1.72+.06*Math.cos(a*1.4),0]);fronds.push(cone(b,S([.13*Math.cos(a)*0+.1,1.72+.2*Math.cos(a),.2*Math.sin(a)]),.03,.004))}
const mane=disp(smin(.03,...fronds),.01,40);
const claw=(hd,sg)=>union(...[0,1,2].map(i=>{const b=[hd[0]-.04+i*.014,hd[1]-.08,hd[2]+sg*(-.01+i*.012)];return cone(b,[b[0]-.04,b[1]-.05,b[2]],.008,.001)}));
const claws=union(claw(H.hand,1),claw([H.hand[0],H.hand[1],-H.hand[2]],-1));
const h=handR(H);
const cedar=disp(tube([[h[0],h[1]+.12,h[2]],[h[0]-.04,h[1]-.2,h[2]-.04],[h[0]-.1,.25,h[2]-.08],[h[0]-.14,.02,h[2]-.1]],[.03,.04,.06,.09],.03),.012,18);
const boughs=union(...[.45,.3,.15].map((y,i)=>disp(ellipsoid([h[0]-.12,y,h[2]-.09+(i%2?.08:-.08)],[.06,.03,.1]),.02,25)));
const eyes=mirrorZ(sphere(S([-.1,1.7,.035]),.016));
export default {meta:{bright:.78,scale:4.8},h:.0085,ao:.03,bb:[[-.34,-.02,-.48],[.3,2.02,.48]],parts:[
 {m:'skin',sdf:skin,tris:22000,regions:H.regions,blend:.03,color:(p)=>{const v=fbm([p[0]*10,p[1]*10,p[2]*10],3);return mix3(mix3(hex('#4a4232'),hex('#605440'),v),hex('#3a2e1a'),smooth(.55,.1,p[1])*.6)}},
 {m:'fur',sdf:mane,tris:5000,bone:'head',bb:[[-.12,1.5,-.3],[.28,2.0,.3]],color:(p)=>mix3(hex('#2e4220'),hex('#4c6430'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'bone',sdf:claws,h:.004,tris:1000,regions:[{sdf:claw(H.hand,1),bones:['handL']},{sdf:claw([H.hand[0],H.hand[1],-H.hand[2]],-1),bones:['handR']}],color:()=>hex('#2a2016')},
 {m:'wood',sdf:cedar,tris:3500,bone:'handR',bb:[[-.35,-.08,-.5],[.08,.95,-.1]],color:(p)=>mix3(hex('#5a3a24'),hex('#7e5636'),fbm([p[0]*30,p[1]*8,p[2]*30],3))},
 {m:'fur',sdf:boughs,tris:2500,bone:'handR',bb:[[-.3,.05,-.5],[.0,.55,-.1]],color:(p)=>mix3(hex('#22381a'),hex('#3c5428'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.14,1.66,-.08],[-.06,1.75,.08]],color:()=>hex('#f0b030')}]};

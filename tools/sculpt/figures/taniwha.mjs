// The Taniwha: the Māori guardian of deep water. A long shark-lizard body, ridged back, broad pectoral
// fins, a heavy jaw, dark sea-green skin painted with pale koru spirals along the flank.
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp,add} from '../lib.mjs';
import {rigPos} from './_quad.mjs';
const B=rigPos('taniwha');
const spine=[[-2.7,-.05,0],B.s0,B.s1,B.s2,B.s3,B.s4,B.s5,[6.0,.05,0]],rs=[.25,.55,.7,.62,.45,.3,.16,.05];
const body=tube(spine,rs,.2);
const head=smin(.2,ellipsoid([-1.9,.05,0],[.9,.45,.5]),cone([-2.0,.05,0],[-2.9,-.05,0],.4,.15));
const jaw=cut(.05,cone([-1.6,-.3,0],[-2.8,-.38,0],.32,.12),p=>p[1]+.25);
const ridge=union(...[0,1,2,3,4,5,6,7,8].map(i=>{const x=-.8+i*.65,r=.6-Math.abs(i-2)*.06;return cone([x,r+.05,0],[x+.25,r+.35-i*.025,0],.1,.01)}));
const dorsal=cone([.2,.6,0],[.8,1.5,0],.18,.02);
const pec=mirrorZ(smin(.05,cone([-.4,-.2,.45],[.4,-.45,1.5],.18,.03)));
const tailF=union(cone([5.7,0,0],[6.6,.9,0],.1,.02),cone([5.7,0,0],[6.5,-.6,0],.1,.02));
const all=smin(.15,body,head,ridge,dorsal,pec,tailF);
const skin=disp(all,p=>.012*(fbm([p[0]*6,p[1]*6,p[2]*6],2)-.5));
const teeth=[];for(let i=0;i<8;i++){const x=-1.75-i*.13;for(const s of[-1,1])teeth.push(cone([x,-.22,s*.28*(1-i*.07)],[x,-.36,s*.28*(1-i*.07)],.04,.005))}
const eyes=mirrorZ(sphere([-2.2,.25,.33],.07));
const seg=(a,b)=>tube([a,b],[.7,.6],.1);
const regs=[{sdf:smin(.1,head,ridge),bones:['s0']},{sdf:jaw,bones:['jaw']},{sdf:seg(B.s0,B.s1),bones:['s0','s1']},{sdf:seg(B.s1,B.s2),bones:['s1','s2']},{sdf:seg(B.s2,B.s3),bones:['s2','s3']},{sdf:seg(B.s3,B.s4),bones:['s3','s4']},{sdf:smin(.1,seg(B.s4,B.s5),tailF),bones:['s4','s5']}];
const koru=p=>{const q=[p[0]%1.1,p[1]];const r=Math.hypot(q[0]-.55,q[1]);return Math.abs(Math.sin(r*25-Math.atan2(q[1],q[0]-.55)*2))<.15&&r<.4&&Math.abs(p[2])>.35};
export default {meta:{bright:.8,scale:1},h:.03,ao:.12,bb:[[-3.1,-1.1,-1.8],[6.9,1.7,1.8]],parts:[
 {m:'wet',sdf:smin(.08,skin,jaw),tris:22000,regions:regs,blend:.3,color:(p)=>{const v=fbm([p[0]*2,p[1]*2,p[2]*2],3);const base=mix3(mix3(hex('#1e3a34'),hex('#2e5048'),v),hex('#8aa89a'),smooth(.0,-.45,p[1])*.7);return koru(p)&&p[0]>-1&&p[0]<4.5?hex('#b8d0c0'):base}},
 {m:'bone',sdf:union(...teeth),h:.015,tris:1600,bone:'jaw',bb:[[-2.9,-.45,-.4],[-1.6,-.12,.4]],color:()=>hex('#e8e0cc')},
 {m:'eye',sdf:eyes,h:.012,tris:400,bone:'s0',bb:[[-2.35,.12,-.45],[-2.05,.38,.45]],color:()=>hex('#e0c040')}]};

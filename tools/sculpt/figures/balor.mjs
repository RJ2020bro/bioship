// Balor of the evil eye, king of the Fomorians: a hulking giant with one great eye under a heavy lid
// (the lid has its own bone, the game opens it for the beam), a bronze torc, a wolfskin and a forked beard.
import {sphere,ellipsoid,cone,capsule,tube,torus,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp,shell} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
import {hairCap} from './_kit.mjs';
const H=human({armW:.08,mus:1.3,girth:1.25,belly:.8,headS:1.15,jaw:1.4,brow:1.3,eye1:true});const S=H.S;
const E=S([-.1,1.71,0]);
const eye=sphere(E,.034*1.15);
const lid=p=>Math.max(shell(sphere(E,.044*1.15),.008)(p),-(p[1]-E[1]+.004),p[0]-E[0]+.005);
const torc=torus([0,1.49,0],.085,.014);
const beard=disp(mirrorZ(cone(S([-.09,1.59,.02]),S([-.11,1.38,.05]),.06,.015)),.012,30);
const hair=hairCap(S,{back:.35,w:1.15});
const trunk=smin(.045,H.torso,mirrorZ(H.legL));
const wolf=disp(p=>Math.max(trunk(p)-.03,Math.max(p[1]-1.02,.62-p[1])),.012,25);
const pelt=disp(p=>Math.max(smin(.04,H.torso,mirrorZ(H.armL))(p)-.035,Math.max(p[1]-1.52,1.3-p[1],-p[0]-.02)),.012,25);
export default {meta:{bright:.78,scale:5.4},h:.009,ao:.03,bb:[[-.38,-.02,-.5],[.32,2.02,.5]],parts:[
 {m:'skin',sdf:H.body,tris:20000,regions:H.regions,blend:.03,color:(p)=>mix3(mix3(hex('#6a5a4c'),hex('#86705e'),fbm([p[0]*9,p[1]*9,p[2]*9],3)),hex('#3a2e26'),smooth(.5,.1,p[1])*.5)},
 {m:'fur',sdf:union(wolf,pelt),tris:7000,regions:[{sdf:wolf,bones:['hips','hipL','hipR']},{sdf:pelt,bones:['chest','spine']}],blend:.06,color:(p)=>mix3(hex('#4a4440'),hex('#7a726a'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'hair',sdf:union(beard,hair),tris:6000,bone:'head',bb:[[-.24,1.3,-.2],[.22,1.95,.2]],color:(p)=>mix3(hex('#5a2a14'),hex('#8a4a22'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'gold',sdf:torc,tris:1500,bone:'neck',bb:[[-.12,1.44,-.12],[.12,1.54,.12]],color:()=>hex('#a8783a')},
 {m:'skin',sdf:lid,h:.004,tris:900,bone:'lid',bb:[[-.2,1.62,-.08],[-.05,1.8,.08]],color:()=>hex('#5a4a3e')},
 {m:'eye',sdf:eye,h:.004,tris:900,bone:'head',bb:[[-.16,1.65,-.06],[-.05,1.77,.06]],color:(p)=>p[0]<E[0]-.03?hex('#200806'):hex('#e86a20')}]};

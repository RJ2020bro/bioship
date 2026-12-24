// Ao, the island-bearer: the giant sea turtle of Chinese myth (Ao) that carries the islands of the immortals.
// A high domed carapace with ridged scutes and barnacles, a wrinkled head and four broad flippers.
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp,add} from '../lib.mjs';
import {rigPos} from './_quad.mjs';
const B=rigPos('ao');
const scute=p=>{const a=Math.atan2(p[2],p[0]),r=Math.hypot(p[0],p[2]);return .06*Math.min(Math.abs(Math.sin(a*4)),Math.abs(Math.sin(r*1.4)))};
const shell=disp(cut(.2,ellipsoid([0,.2,0],[3.6,1.5,3.0]),p=>p[1]+.3),p=>-scute(p)+.05*(fbm([p[0]*1.5,p[1]*1.5,p[2]*1.5],3)-.5));
const plastron=ellipsoid([0,-.35,0],[3.2,.4,2.6]);
const neck=cone([-2.8,0,0],B.neck,.9,.7);
const head=smin(.2,ellipsoid(B.head,[.85,.65,.65]),cone(B.head,add(B.jaw,[-.3,.1,0]),.5,.3));
const flip=(s,front)=>{const p=B[(front?'fl':'bl')+s],sg=s==='L'?1:-1;return smin(.2,cone([p[0]*.7,-.1,p[2]*.6],p,.6,.4),ellipsoid(add(p,[front?-.4:.3,-.05,sg*.9]),[front?.8:.6,.15,front?1.4:.9]))};
const body=smin(.25,plastron,neck,head,flip('L',1),flip('R',1),flip('L',0),flip('R',0));
const skin=disp(body,p=>.04*(fbm([p[0]*3,p[1]*3,p[2]*3],3)-.5));
const barn=union(...Array.from({length:14},(_,i)=>{const a=i*2.4,r=1.2+(i%4)*.5;return sphere([Math.cos(a)*r,1.2-r*.25,Math.sin(a)*r*.8],.12)}));
const eyes=mirrorZ(sphere(add(B.head,[-.4,.2,.42]),.1));
export default {meta:{bright:.8,scale:.85},h:.06,ao:.25,bb:[[-6.2,-1.0,-4.4],[4.2,1.9,4.4]],parts:[
 {m:'shell',sdf:shell,tris:14000,bone:'body',color:(p)=>mix3(mix3(hex('#3a3424'),hex('#5a5034'),fbm([p[0]*.8,p[1]*.8,p[2]*.8],3)),hex('#2e4a2a'),smooth(.6,.9,fbm([p[0]*2,p[1]*2,p[2]*2],2))*.6)},
 {m:'skin',sdf:skin,tris:14000,regions:[{sdf:smin(.2,plastron,neck),bones:['body','neck']},{sdf:head,bones:['head']},{sdf:flip('L',1),bones:['flL']},{sdf:flip('R',1),bones:['flR']},{sdf:flip('L',0),bones:['blL']},{sdf:flip('R',0),bones:['blR']}],blend:.4,color:(p)=>mix3(hex('#4a5048'),hex('#7a7a68'),fbm([p[0]*2,p[1]*2,p[2]*2],3))},
 {m:'stone',sdf:barn,h:.04,tris:2500,bone:'body',bb:[[-3,.2,-2.6],[3,1.6,2.6]],color:()=>hex('#c8c0b0')},
 {m:'eye',sdf:eyes,h:.03,tris:400,bone:'head',bb:[[-5.6,.8,-.65],[-5.2,1.2,.65]],color:()=>hex('#c09030')}]};

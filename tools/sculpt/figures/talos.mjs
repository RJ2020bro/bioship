// Talos, the bronze guardian of Crete: an athletic bronze giant built in panels, with riveted joint rings,
// a Corinthian helmet with a horsehair crest, and the single ichor vein that ran from neck to ankle,
// sealed by a bronze nail.
import {sphere,ellipsoid,cone,capsule,tube,torus,smin,cut,union,inter,rot,mirrorZ,hex,mix3,fbm,smooth,box,add} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
const H=human({mus:1.35,girth:1.05,headS:1.0,brow:1.3});
// panel seams: thin grooves around the limbs and torso
const groove=(c,R)=>torus(c,R,.006);
const seams=union(groove([0,1.02,0],.19),groove([0,1.22,0],.17),groove(at(J.arm,J.elbow,.5).map((v,i)=>i==2?Math.abs(v):v),.05));
const skin=cut(.004,H.body,p=>{const q=[p[0],p[1],Math.abs(p[2])];return Math.min(
 Math.hypot(Math.hypot(q[0],q[2]-0)-.175,q[1]-1.03)-.005,                 // waist seam
 Math.abs(q[1]-1.21)+Math.max(0,Math.hypot(q[0],q[2])-.25)-.004,           // chest seam
 Math.abs(Math.hypot(q[0]-J.knee[0],q[2]-J.knee[2])-.058)+Math.abs(q[1]-.52)-.004+(q[1]>.6||q[1]<.44?1:0))});
// riveted rings at elbows and knees
const rings=mirrorZ(union(torus(J.elbow,.05,.012),torus([J.knee[0],J.knee[1]+.02,J.knee[2]],.064,.013),torus([J.wrist[0],J.wrist[1],J.wrist[2]],.036,.01),torus([J.ankle[0],J.ankle[1]+.03,J.ankle[2]],.042,.01)));
// helmet
const helm=cut(.01,smin(.02,ellipsoid([-.01,1.73,0],[.112,.125,.096]),cone([-.04,1.69,0],[-.1,1.6,0],.09,.07)),
 union(box([-.12,1.665,0],[.05,.012,.07],.008),box([-.13,1.62,0],[.04,.05,.018],.006),p=>p[1]-1.6+.0*p[0]));
const crest=smin(.01,tube([[.1,1.74,0],[.04,1.88,0],[-.06,1.9,0],[-.12,1.82,0]],[.02,.035,.035,.02],.02),box([-.0,1.83,0],[.1,.06,.008],.006));
const vein=tube([[.0,1.5,.07],[.03,1.3,.16],[.02,1.05,.15],[.01,.75,.11],[.04,.45,.12],[.04,.2,.12],[.03,.1,.12]],[.008,.008,.008,.008,.008,.008,.008],.01);
const nail=capsule([.06,.1,.12],[.0,.1,.12],.014);
const eyes=mirrorZ(sphere([-.1,1.7,.035],.016));
const bronze=hex('#8a5a2b'),dark=hex('#3d2814');
export default {meta:{bright:.77,scale:4.8},h:.0075,ao:.025,bb:[[-.28,-.02,-.42],[.24,1.96,.42]],parts:[
 {m:'metal',sdf:skin,tris:22000,regions:H.regions,blend:.035,color:(p,n)=>{const v=fbm([p[0]*40,p[1]*40,p[2]*40],3);return mix3(mix3(bronze,hex('#b07a3e'),v*.6),hex('#3c5e50'),smooth(.7,.85,fbm([p[0]*12,p[1]*12,p[2]*12]))*.25)}},
 {m:'metal',sdf:union(rings,nail),tris:4000,regions:H.regions,blend:.01,color:()=>dark},
 {m:'gold',sdf:helm,tris:5000,bone:'head',bb:[[-.2,1.55,-.15],[.15,1.9,.15]],color:()=>hex('#9a6a30')},
 {m:'hair',sdf:crest,tris:2500,bone:'head',bb:[[-.2,1.68,-.06],[.16,1.97,.06]],color:(p)=>mix3(hex('#7a1a14'),hex('#3a0c0a'),fbm([p[0]*30,p[1]*30,0]))},
 {m:'gold',sdf:vein,tris:1500,regions:H.regions,color:()=>hex('#e0a040')},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.13,1.67,-.06],[-.07,1.73,.06]],color:()=>hex('#ffb060')}]};

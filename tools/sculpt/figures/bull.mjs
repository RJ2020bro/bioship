// The Bull of Heaven (Epic of Gilgamesh): a colossal aurochs sent down by Anu. Massive shoulder hump, deep chest,
// heavy dewlap, lean hindquarters, and great forward-sweeping horns of lapis lazuli banded with gold.
import fs from 'fs';
import {sphere,ellipsoid,cone,capsule,tube,torus,smin,cut,union,mirrorZ,hex,mix3,fbm,ridge,smooth,disp,add,lerp} from '../lib.mjs';
const rig=JSON.parse(fs.readFileSync(new URL('../rigs/bull.json',import.meta.url)));
const P=n=>rig.bones.find(b=>b[0]===n)[2];const Z=v=>[v[0],v[1],Math.abs(v[2])];
const torso=smin(.12,ellipsoid([.15,1.02,0],[.78,.3,.27]),ellipsoid([-.45,1.0,0],[.4,.36,.3]),
 ellipsoid([-.42,1.33,0],[.32,.16,.18]),                       // shoulder hump
 ellipsoid([.62,1.02,0],[.25,.24,.24]),                        // hindquarters
 ellipsoid([-.68,.82,0],[.14,.18,.06]));                       // dewlap
const neck=cone([-.55,1.15,0],[-1.08,1.17,0],.24,.17);
const head=cut(.02,smin(.05,ellipsoid([-1.2,1.2,0],[.17,.15,.14]),cone([-1.22,1.16,0],[-1.5,1.05,0],.13,.09),mirrorZ(ellipsoid([-1.18,1.26,.1],[.06,.04,.05]))),
 mirrorZ(sphere([-1.52,1.07,.045],.02)));                       // nostrils
const jaw=cone([-1.25,1.08,0],[-1.47,1.0,0],.08,.06);
const leg=(a,b,c,d,r)=>smin(.04,tube([a,b,c,d],[r*1.25,r*.8,r*.55,r*.6],.03),ellipsoid(lerp3(a,b,.3),[r*1.25,r*1.9,r*1.0]));
const lerp3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const fore=leg(Z(P('shL')),Z(P('elL')),Z(P('wrL')),Z(P('pwL')),.09),hind=leg(Z(P('thL')),Z(P('knL')),Z(P('hoL')),Z(P('pbL')),.1);
const hooves=mirrorZ(union(ellipsoid(add(Z(P('pwL')),[0,.0,0]),[.07,.05,.06]),ellipsoid(add(Z(P('pbL')),[0,0,0]),[.07,.05,.06])));
const tail=tube([P('t1'),P('t2'),P('t3'),P('t4')],[.05,.03,.025,.02],.02);
const tuft=ellipsoid(add(P('t4'),[.03,-.08,0]),[.05,.1,.05]);
const horn=mirrorZ(tube([[-1.14,1.3,.1],[-1.1,1.4,.3],[-1.25,1.55,.45],[-1.45,1.62,.42],[-1.6,1.6,.33]],[.05,.045,.035,.022,.006],.03));
const band=c=>p=>torus([0,0,0],.05,.011)([p[0]-c[0],p[2]>0?p[1]-c[1]:p[1]-c[1],Math.abs(p[2])-c[2]]);
const goldB=union(band([-1.1,1.4,.3]),band([-1.25,1.55,.45]));
const hide=disp(smin(.06,torso,neck,mirrorZ(fore),mirrorZ(hind),tail),p=>.006*(ridge([p[0]*18,p[1]*18,p[2]*18],2)-.5));
const eyes=mirrorZ(sphere([-1.27,1.25,.115],.022));
const sideL=(f)=>p=>p[2]>0?f(Z(p)):1e3,sideR=(f)=>p=>p[2]<0?f(Z(p)):1e3;
const regions=[{sdf:torso,bones:['hips','spine','chest']},{sdf:neck,bones:['neck','chest']},{sdf:p=>Math.min(head(p),horn(p)),bones:['head']},{sdf:jaw,bones:['jaw']},
 {sdf:tail,bones:['t1','t2','t3','t4']},{sdf:sideL(fore),bones:['shL','elL','wrL','pwL']},{sdf:sideR(fore),bones:['shR','elR','wrR','pwR']},
 {sdf:sideL(hind),bones:['thL','knL','hoL','pbL']},{sdf:sideR(hind),bones:['thR','knR','hoR','pbR']}];
const A=hex('#2a2420'),B=hex('#46382c');
export default {meta:{bright:.77,scale:3.4},h:.009,ao:.035,bb:[[-1.75,-.05,-.7],[2.0,1.75,.7]],parts:[
 {m:'hide',sdf:union(hide,head,jaw,tuft),tris:26000,regions,blend:.03,color:(p,n)=>{let c=mix3(A,B,fbm([p[0]*6,p[1]*6,p[2]*6],3));return mix3(c,hex('#1a1512'),smooth(.6,.2,p[1])*.6)}},
 {m:'jade',sdf:horn,h:.006,tris:4000,bone:'head',bb:[[-1.7,1.25,-.55],[-1.0,1.7,.55]],color:(p)=>mix3(hex('#1f3a8a'),hex('#3a5ab0'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'gold',sdf:goldB,h:.005,tris:1500,bone:'head',bb:[[-1.35,1.3,-.55],[-1.0,1.65,.55]],color:()=>hex('#c8962e')},
 {m:'horn',sdf:hooves,h:.006,tris:1200,regions,blend:.01,bb:[[-.9,-.05,-.35],[.9,.12,.35]],color:()=>hex('#1a1714')},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-1.32,1.2,-.16],[-1.22,1.3,.16]],color:()=>hex('#d07030')}]};

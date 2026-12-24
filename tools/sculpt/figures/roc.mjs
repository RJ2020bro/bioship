// The Roc (rukh) of Sindbad's voyages: an eagle big enough to carry off elephants. Dark bronze-brown
// plumage with pale-tipped flight feathers, a hooked ivory beak, a fan tail and great taloned feet.
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp,add} from '../lib.mjs';
import {rigPos} from './_quad.mjs';
const B=rigPos('roc');
const body=smin(.25,ellipsoid([0,0,0],[1.2,.6,.6]),ellipsoid([-.9,.2,0],[.6,.5,.5]));
const neck=cone([-.9,.25,0],B.head,.42,.3);
const head=ellipsoid(add(B.head,[0,.05,0]),[.38,.32,.3]);
const beak=smin(.05,cone(add(B.head,[-.25,.0,0]),add(B.head,[-.75,-.08,0]),.17,.06),cone(add(B.head,[-.72,-.06,0]),add(B.head,[-.78,-.28,0]),.06,.01));
const wing=s=>{const a=B[s>0?'wingL':'wingR'],t=B[s>0?'wingTipL':'wingTipR'];const f=[];
 for(let i=0;i<12;i++){const u=i/11,b=[a[0]+(t[0]-a[0])*u,a[1]+(t[1]-a[1])*u,a[2]+(t[2]-a[2])*u];f.push(cone(b,[b[0]+.9+.5*(1-Math.abs(u-.6)),b[1]-.05,b[2]+s*.35*u],.12-.05*u,.02))}
 return smin(.15,tube([a,[a[0]+.1,a[1]+.15,a[2]+s*1.8],t],[.3,.18,.06],.1),...f)};
const tail=union(...[-2,-1,0,1,2].map(i=>cone([1.0,0,i*.08],[2.4,-.15,i*.35],.18,.06)));
const leg=s=>{const l=B[s>0?'legL':'legR'];return smin(.05,cone(l,add(l,[-.1,-.6,0]),.18,.08),...[-1,0,1].map(k=>cone(add(l,[-.1,-.6,0]),add(l,[-.45,-.75,k*.15]),.05,.01)))};
const plumage=disp(smin(.2,body,neck,head,tail),.04,4);
const wL=wing(1),wR=wing(-1);
const eyes=mirrorZ(sphere(add(B.head,[-.18,.1,.2]),.06));
export default {meta:{bright:.8,scale:.75},h:.03,ao:.15,bb:[[-3.1,-1.5,-4.8],[2.6,1.8,4.8]],parts:[
 {m:'fur',sdf:plumage,tris:14000,regions:[{sdf:smin(.2,body,tail),bones:['body','tail']},{sdf:neck,bones:['neck']},{sdf:head,bones:['head']}],blend:.3,color:(p)=>mix3(mix3(hex('#3a2a1c'),hex('#5a4228'),fbm([p[0]*3,p[1]*3,p[2]*3],3)),hex('#c8b890'),smooth(-1.4,-2.0,p[0]))},
 {m:'fur',sdf:union(wL,wR),tris:14000,regions:[{sdf:wL,bones:['wingL','wingTipL']},{sdf:wR,bones:['wingR','wingTipR']}],blend:.4,color:(p)=>mix3(mix3(hex('#3a2a1c'),hex('#56402a'),fbm([p[0]*3,p[1]*3,p[2]*3],3)),hex('#d8ccb0'),smooth(.5,1.3,p[0]))},
 {m:'horn',sdf:union(beak,leg(1),leg(-1)),h:.02,tris:3500,regions:[{sdf:beak,bones:['head']},{sdf:leg(1),bones:['legL']},{sdf:leg(-1),bones:['legR']}],color:(p)=>p[1]>0?hex('#e0d0a0'):hex('#c89a30')},
 {m:'eye',sdf:eyes,h:.012,tris:400,bone:'head',bb:[[-2.5,.7,-.35],[-2.2,1.1,.35]],color:()=>hex('#f0a020')}]};

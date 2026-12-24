// Parametric human anatomy fitted to the BioShip "titan" rig (faces -x, about 1.8 units tall).
// o: {mus: muscle size 0..1.5, belly: 0..1, girth: limb thickness scale, headS: head scale, jaw, brow, eye1 (cyclops)}
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,add,sub,mul,lerp} from '../lib.mjs';
export const J={hips:[0,.98,0],spine:[0,1.15,0],chest:[0,1.35,0],neck:[0,1.51,0],head:[-.01,1.59,0],headEnd:[-.02,1.79,0],
 arm:[.01,1.42,.2],elbow:[.03,1.14,.27],wrist:[0,.89,.3],hand:[-.01,.73,.32],hip:[0,.93,.1],knee:[-.01,.5,.1],ankle:[.01,.08,.11],toe:[-.14,.02,.12]};
export const at=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
export function human(o={}){const m=o.mus??1,g=o.girth??1,bl=o.belly??0,hs=o.headS??1,W=o.armW??0;
 const arm=[J.arm[0],J.arm[1],J.arm[2]+W],elbow=[J.elbow[0],J.elbow[1],J.elbow[2]+W],wrist=[J.wrist[0],J.wrist[1],J.wrist[2]+W],hand=[J.hand[0],J.hand[1],J.hand[2]+W];
 const torso=smin(.06,
  ellipsoid([0,.95,0],[.13*g,.12,.18*g]),                                   // pelvis
  ellipsoid([-.005,1.1,0],[.12*g+.1*bl,.15+.04*bl,.15*g+.06*bl]),           // abdomen / belly
  ellipsoid([-.03*bl,1.06,0],[.11*bl+.001,.12*bl+.001,.15*bl+.001]),       // pot belly
  ellipsoid([.01,1.3,0],[.14*g,.17,.2*g]),                                  // rib cage
  mirrorZ(ellipsoid([-.08,1.34,.085],[.055+.02*m,.065+.01*m,.09+.01*m])),  // pectorals
  mirrorZ(ellipsoid([.04,1.32,.1],[.06,.13,.08+.02*m])),                    // lats
  mirrorZ(ellipsoid([.03,1.45,.09],[.07,.05+.015*m,.1])),                   // trapezius
  mirrorZ(ellipsoid([-.06,1.14,.06],[.03+.01*m,.12,.05])),                  // abs columns
  mirrorZ(ellipsoid([.08,.9,.08],[.07,.08,.08])));                          // glutes
 const neck=cone([0,1.44,0],[-.01,1.62,0],.068*g+.015*m,.056*g);
 const S=v=>[J.head[0]+(v[0]-J.head[0])*hs,J.head[1]+(v[1]-J.head[1])*hs,v[2]*hs];
 let head=smin(.025,
  ellipsoid(S([-.015,1.7,0]),[.1*hs,.12*hs,.086*hs]),
  ellipsoid(S([-.06,1.625,0]),[.072*hs,.052*hs*(o.jaw??1),.066*hs*(o.jaw??1)]),  // jaw
  ellipsoid(S([-.092,1.73,0]),[.03*hs,.02*hs*(o.brow??1),.075*hs]),              // brow
  mirrorZ(ellipsoid(S([-.08,1.675,.05]),[.03*hs,.025*hs,.03*hs])),               // cheekbones
  cone(S([-.105,1.71,0]),S([-.13,1.665,0]),.012*hs,.022*hs),                     // nose
  mirrorZ(ellipsoid(S([0,1.69,.086]),[.02*hs,.03*hs,.012*hs])));                 // ears
 head=o.eye1?cut(.012,head,ellipsoid(S([-.1,1.71,0]),[.035*hs,.03*hs,.045*hs])):cut(.01,head,mirrorZ(ellipsoid(S([-.1,1.7,.035]),[.025*hs,.016*hs,.022*hs])));
 head=cut(.006,head,ellipsoid(S([-.122,1.625,0]),[.01,.006,.035*hs]));         // mouth line
 const limb=(pts,rs)=>tube(pts,rs,.02);
 const armL=smin(.03,limb([arm,elbow],[.058*g+.012*m,.044*g]),ellipsoid(at(arm,elbow,.45),[.045+.015*m,.1,.05+.012*m]),       // biceps/triceps
  ellipsoid(add(arm,[0,-.01,0]),[.07+.012*m,.07,.075+.012*m]),                                                                 // deltoid
  limb([elbow,wrist],[.046*g,.032*g]),ellipsoid(at(elbow,wrist,.25),[.045+.01*m,.08,.045+.01*m]),
  smin(.02,ellipsoid(at(wrist,hand,.55),[.035,.065,.022]),capsule(at(wrist,hand,.9),[hand[0]-.03,hand[1]-.07,hand[2]],.02)));  // hand
 const legL=smin(.03,limb([J.hip,J.knee],[.095*g+.01*m,.058*g]),ellipsoid(at(J.hip,J.knee,.4),[.075+.015*m,.18,.08+.01*m]),
  limb([J.knee,J.ankle],[.055*g,.034*g]),ellipsoid([J.knee[0]+.035,.36,J.knee[1]>0?.105:.105],[.05+.01*m,.11,.045+.008*m]),   // calf
  smin(.02,capsule(J.ankle,[J.toe[0],J.toe[1]+.015,J.toe[2]],.035),ellipsoid([-.07,.03,.115],[.08,.03,.045])));
 const body=smin(.045,torso,neck,mirrorZ(armL),mirrorZ(legL));
 const side=(f,sg)=>p=>(p[2]*sg>0?f([p[0],p[1],Math.abs(p[2])]):1e3);
 const regions=[{sdf:torso,bones:['hips','spine','chest']},{sdf:neck,bones:['neck','chest']},{sdf:head,bones:['head']},
  {sdf:p=>side(armL,1)(p)+.03,bones:['armL','elbowL','wristL','handL']},{sdf:p=>side(armL,-1)(p)+.03,bones:['armR','elbowR','wristR','handR']},
  {sdf:side(legL,1),bones:['hipL','kneeL','ankleL','toeL']},{sdf:side(legL,-1),bones:['hipR','kneeR','ankleR','toeR']}];
 return{body:smin(.02,body,head),head,J,S,arm,elbow,wrist,hand,regions,torso,armL,legL}}

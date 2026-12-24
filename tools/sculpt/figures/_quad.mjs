// Parametric four-legged body fitted to a "beast" rig (hips/spine/chest/neck/head/jaw/headEnd, legs sh-el-wr-pw and
// th-kn-ho-pb, tail t1-t4). Returns the skin SDF, its skinning regions, and the bone positions for details.
import {readFileSync} from 'fs';
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,add,lerp} from '../lib.mjs';
export function rigPos(key){const r=JSON.parse(readFileSync(new URL('../rigs/'+key+'.json',import.meta.url),'utf8'));const B={};r.bones.forEach(b=>B[b[0]]=b[2]);return B}
export const mid=(a,b,t=.5)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
// o: chestR, hipR, legF [r at shoulder, elbow, wrist, paw], legH, neckR, headR, snout [len scale, r], tailR [base, tip], tail:false
export function quad(key,o={}){const B=rigPos(key);
 const cR=o.chestR??[.26,.28,.24],hR=o.hipR??[.24,.26,.22];
 const torso=smin(.12,ellipsoid(add(B.chest,[0,.02,0]),cR),ellipsoid(B.spine,[.32,(cR[1]+hR[1])/2*.92,(cR[2]+hR[2])/2*.95]),ellipsoid(add(B.hips,[-.02,.02,0]),hR));
 const nR=o.neckR??[.17,.13];const neck=cone(B.chest,B.head,nR[0],nR[1]);
 const hd=o.headR??[.15,.13,.12],sn=o.snout??[1,.07];
 const snoutEnd=mid(B.head,B.headEnd,sn[0]);
 const skull=smin(.05,ellipsoid(add(B.head,[.02,.03,0]),hd),cone(B.head,add(snoutEnd,[0,-.02,0]),hd[1]*.75,sn[1]));
 const jaw=cone(add(B.head,[0,-.05,0]),add(snoutEnd,[.02,-.08,0]),hd[1]*.55,sn[1]*.8);
 const lf=o.legF??[.11,.075,.05,.06],lh=o.legH??[.14,.08,.05,.06];
 const legF=s=>smin(.04,tube([B['sh'+s],B['el'+s],B['wr'+s]],[lf[0],lf[1],lf[2]],.03),ellipsoid(add(B['pw'+s],[-.03,.02,0]),[lf[3]*1.4,lf[3]*.7,lf[3]]),ellipsoid(mid(B['sh'+s],B['el'+s],.3),[lf[0]*1.3,.16,lf[0]*1.05]));
 const legH=s=>smin(.04,tube([B['th'+s],B['kn'+s],B['ho'+s],B['pb'+s]],[lh[0],lh[1],lh[2],lh[2]],.03),ellipsoid(add(B['pb'+s],[-.03,.02,0]),[lh[3]*1.4,lh[3]*.7,lh[3]]),ellipsoid(mid(B['th'+s],B['kn'+s],.3),[lh[0]*1.5,.2,lh[0]*1.1]));
 const tr=o.tailR??[.08,.015];const tail=o.tail===false?null:tube([B.hips,B.t1,B.t2,B.t3,B.t4],[tr[0]*1.2,tr[0],lerp(tr[0],tr[1],.5),lerp(tr[0],tr[1],.8),tr[1]],.04);
 const parts=[torso,neck,skull,jaw,legF('L'),legF('R'),legH('L'),legH('R')];if(tail)parts.push(tail);
 const body=smin(.06,...parts);
 const regions=[{sdf:torso,bones:['hips','spine','chest']},{sdf:neck,bones:['neck','chest']},{sdf:skull,bones:['head']},{sdf:jaw,bones:['jaw']},
  {sdf:legF('L'),bones:['shL','elL','wrL','pwL']},{sdf:legF('R'),bones:['shR','elR','wrR','pwR']},{sdf:legH('L'),bones:['thL','knL','hoL','pbL']},{sdf:legH('R'),bones:['thR','knR','hoR','pbR']}];
 if(tail)regions.push({sdf:tail,bones:['t1','t2','t3','t4']});
 return{B,body,regions,torso,skull,jaw,snoutEnd,tail}}

// Zmey Gorynych, the three-headed dragon of Russian byliny: a heavy green-black body, three long necks
// with horned heads, bat wings, a ridged back and fiery throats.
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp,add} from '../lib.mjs';
import {rigPos} from './_quad.mjs';
const B=rigPos('zmey');
const body=smin(.4,ellipsoid([.2,.4,0],[1.6,1.1,1.3]),ellipsoid([-.4,.9,0],[.9,.8,1.6]));
const necks=[],heads=[],jaws=[],regs=[{sdf:body,bones:['body']}];
for(let n=0;n<3;n++){const ids=[0,1,2,3,4,5,6].map(i=>'n'+n+i).concat(['n'+n+'h']),P=ids.map(k=>B[k]);
 const nk=tube(P,[.42,.38,.34,.31,.28,.26,.24,.22],.12);necks.push(nk);
 const H=B['n'+n+'h'],E=B['n'+n+'e'];
 const hd=smin(.1,ellipsoid(add(H,[.05,.05,0]),[.36,.26,.26]),cone(H,add(E,[-.1,-.04,0]),.22,.1),
  mirrorZ(tube([add(H,[.15,.2,.12]),add(H,[.35,.38,.18]),add(H,[.6,.42,.2])],[.06,.04,.005],.03),[0,0,H[2]]?0:0));
 const hdz=p=>hd([p[0],p[1],H[2]+Math.abs(p[2]-H[2])]);
 const jw=cut(.03,cone(add(H,[0,-.15,0]),add(E,[-.05,-.18,0]),.16,.07),p=>p[1]-(H[1]-.1));
 heads.push(hdz);jaws.push(jw);
 ids.slice(0,-1).forEach((k,i)=>regs.push({sdf:tube([P[i],P[i+1]],[.42,.38],.1),bones:[k,ids[i+1]]}));regs.push({sdf:hdz,bones:['n'+n+'h']},{sdf:jw,bones:['n'+n+'j']})}
const spikes=union(...[0,1,2,3,4,5].map(i=>cone([.0+i*.3,1.3-i*.12,0],[.15+i*.3,1.7-i*.14,0],.1,.01)));
const tail=tube([[1.6,.3,0],[2.6,.0,.4],[3.6,-.1,-.3],[4.4,-.2,0]],[.5,.35,.2,.04],.15);
const wing=s=>{const a=B[s>0?'wingL':'wingR'],t=B[s>0?'wingTipL':'wingTipR'];const ribs=[0,1,2,3].map(i=>cone(t,[t[0]+.4+i*.35,t[1]-.9-i*.25,t[2]*(.9-i*.18)],.06,.02));
 const mem=p=>{const q=[p[0],p[1],s*p[2]];return Math.max(Math.abs(q[1]-(1.3+(q[2]-.9)*.75-(q[0]-.6)*.9))-.03,Math.hypot(q[0]-1.3,q[2]-1.6)-1.4,.5-q[2])};
 return smin(.05,tube([a,t],[.15,.06],.05),...ribs,mem)};
const wL=wing(1),wR=wing(-1);
regs[0]={sdf:smin(.3,body,spikes,tail),bones:['body']};
const skin=disp(smin(.25,body,...necks,...heads,spikes,tail,...jaws),p=>.012*(fbm([p[0]*5,p[1]*5,p[2]*5],2)-.5)+.006*Math.abs(Math.sin(p[0]*20)*Math.sin(p[1]*20)));
const eyes=union(...[0,1,2].map(n=>{const H=B['n'+n+'h'];return union(sphere(add(H,[-.2,.12,.17]),.05),sphere(add(H,[-.2,.12,-.17]),.05))}));
export default {meta:{bright:.85,scale:1},h:.03,ao:.15,bb:[[-1.7,-.9,-3.2],[4.7,5.9,3.2]],parts:[
 {m:'scale',sdf:skin,tris:28000,regions:regs,blend:.2,color:(p)=>mix3(mix3(hex('#1e3a24'),hex('#34502e'),fbm([p[0]*2,p[1]*2,p[2]*2],3)),hex('#8a7a3a'),smooth(.3,-.3,p[1]-(p[0]<0?.2:0))*.5)},
 {m:'hide',sdf:union(wL,wR),tris:8000,regions:[{sdf:wL,bones:['wingL','wingTipL']},{sdf:wR,bones:['wingR','wingTipR']}],blend:.2,color:(p)=>mix3(hex('#2a1e1a'),hex('#5a2a1e'),fbm([p[0]*3,p[1]*3,p[2]*3],2))},
 {m:'eye',sdf:eyes,h:.012,tris:900,regions:[0,1,2].map(n=>({sdf:p=>Math.hypot(p[0]-B['n'+n+'h'][0],p[1]-B['n'+n+'h'][1],p[2]-B['n'+n+'h'][2])-.3,bones:['n'+n+'h']})),color:()=>hex('#ff8020')}]};

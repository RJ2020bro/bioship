// The Nian: the New Year beast that fears red, firecrackers and noise. A lion-like body, a single horn,
// a curling mane in red and gold, a heavy jaw with fangs, a tufted tail.
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp,add} from '../lib.mjs';
import {quad,mid} from './_quad.mjs';
const Q=quad('nian',{chestR:[.27,.29,.25],hipR:[.24,.25,.22],legF:[.12,.08,.06,.075],legH:[.14,.09,.06,.075],headR:[.17,.15,.15],snout:[.75,.1],tailR:[.06,.03]});const B=Q.B;
const skin=disp(Q.body,p=>.004*(fbm([p[0]*30,p[1]*30,p[2]*30],2)-.5));
const mane=disp(smin(.06,ellipsoid(add(B.head,[.1,.02,0]),[.18,.26,.26]),ellipsoid(add(B.neck,[0,.05,0]),[.2,.24,.27])),p=>.04*Math.sin(Math.atan2(p[2],p[1]-B.head[1])*12+p[0]*20)*.5+.02*(fbm([p[0]*14,p[1]*14,p[2]*14],2)-.5));
const horn=tube([add(B.head,[-.02,.14,0]),add(B.head,[.0,.28,0]),add(B.head,[.08,.36,0])],[.04,.025,.004],.02);
const tuft=disp(sphere(B.t4,.08),.04,16);
const fangs=mirrorZ(cone(add(Q.snoutEnd,[.04,-.06,.05]),add(Q.snoutEnd,[.04,-.14,.055]),.018,.003));
const brows=mirrorZ(ellipsoid(add(B.head,[-.1,.1,.07]),[.05,.025,.04]));
const eyes=mirrorZ(sphere(add(B.head,[-.12,.07,.08]),.026));
export default {meta:{bright:.8,scale:3.4},h:.012,ao:.04,bb:[[-1.4,-.04,-.5],[1.62,1.65,.5]],parts:[
 {m:'skin',sdf:union(skin,brows),tris:20000,regions:Q.regions,blend:.05,color:(p)=>mix3(mix3(hex('#3a5a52'),hex('#5a7a6a'),fbm([p[0]*8,p[1]*8,p[2]*8],3)),hex('#c8b890'),smooth(.75,.45,p[1])*.4)},
 {m:'fur',sdf:union(mane,tuft),tris:7000,regions:[{sdf:mane,bones:['head','neck']},{sdf:tuft,bones:['t4']}],color:(p)=>mix3(hex('#a42a1a'),hex('#d4a040'),smooth(.45,.75,fbm([p[0]*12,p[1]*12,p[2]*12],2)))},
 {m:'horn',sdf:union(horn,fangs),h:.006,tris:1500,bone:'head',bb:[[-1.2,.9,-.15],[-.7,1.6,.15]],color:()=>hex('#e0d4b0')},
 {m:'eye',sdf:eyes,h:.005,tris:300,bone:'head',bb:[[-1.08,1.18,-.13],[-.96,1.32,.13]],color:()=>hex('#f0c030')}]};

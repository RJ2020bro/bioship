// The Gumiho: the nine-tailed fox of Korean legend. A slender white-gold fox with black-tipped ears and
// paws, nine plumed tails fanned behind, and the fox bead (yeowu guseul) glowing at its throat.
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp,add} from '../lib.mjs';
import {quad,mid} from './_quad.mjs';
const Q=quad('gumiho',{chestR:[.22,.22,.18],hipR:[.2,.2,.17],legF:[.07,.05,.035,.045],legH:[.1,.06,.035,.045],headR:[.13,.11,.11],snout:[1.05,.035],tail:false});const B=Q.B;
const skin=disp(Q.body,p=>.006*(fbm([p[0]*40,p[1]*40,p[2]*40],2)-.5));
const ears=mirrorZ(cone(add(B.head,[.04,.1,.06]),add(B.head,[.08,.28,.1]),.05,.004));
const tails=[],treg=[];for(let i=0;i<9;i++){const a=B['f'+i+'a'],b=B['f'+i+'b'],c=B['f'+i+'c'];
 const t=disp(tube([a,b,c,add(c,[.12,.12,(c[2]-b[2])*.4])],[.05,.11,.09,.01],.05),.02,18);tails.push(t);treg.push({sdf:t,bones:['f'+i+'a','f'+i+'b','f'+i+'c']})}
const tailU=union(...tails);
const bead=sphere(add(B.neck,[-.12,-.06,0]),.045);
const eyes=mirrorZ(sphere(add(B.head,[-.08,.06,.07]),.02));
const gold=hex('#d8b878'),white=hex('#f0e8d8'),blk=hex('#1e1612');
export default {meta:{bright:.78,scale:3.3},h:.012,ao:.04,bb:[[-1.45,-.04,-1.7],[1.9,2.7,1.7]],parts:[
 {m:'fur',sdf:union(skin,ears),tris:18000,regions:Q.regions.concat([{sdf:ears,bones:['head']}]),blend:.05,color:(p)=>{const v=fbm([p[0]*10,p[1]*10,p[2]*10],3);if(p[1]>B.head[1]+.2||p[1]<.12)return blk;return mix3(mix3(gold,hex('#c09858'),v),white,smooth(.95,.75,p[1])*.8)}},
 {m:'fur',sdf:tailU,tris:12000,regions:treg,blend:.04,color:(p)=>mix3(mix3(gold,white,smooth(1.4,2.2,p[1])),hex('#fff8f0'),smooth(2.2,2.45,p[1]))},
 {m:'jade',sdf:bead,tris:600,bone:'neck',bb:[[-.9,.95,-.08],[-.7,1.12,.08]],color:()=>hex('#80f0ff')},
 {m:'eye',sdf:eyes,h:.005,tris:300,bone:'head',bb:[[-1.06,1.34,-.12],[-.96,1.46,.12]],color:()=>hex('#f0b020')}]};

// Ammit, Devourer of Hearts (Egyptian Book of the Dead): crocodile head, lion forequarters with a mane,
// hippopotamus hindquarters, crouched by the scales of judgement. Scaled green head, tawny front, grey-brown rear.
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp,add} from '../lib.mjs';
import {quad,mid} from './_quad.mjs';
const Q=quad('ammit',{chestR:[.28,.3,.26],hipR:[.32,.32,.3],legF:[.12,.08,.06,.07],legH:[.17,.11,.08,.09],headR:[.13,.1,.11],snout:[1.15,.06],tailR:[.09,.02]});const B=Q.B;
const scutes=p=>p[0]<B.neck[0]-.05?.006*Math.abs(Math.sin(p[0]*90)*Math.sin(p[2]*90)):0;
const skin=disp(Q.body,p=>scutes(p)+.004*(fbm([p[0]*30,p[1]*30,p[2]*30],2)-.5));
const mane=disp(smin(.06,ellipsoid(add(B.neck,[.05,.02,0]),[.2,.24,.24]),ellipsoid(add(B.chest,[-.08,.05,0]),[.16,.22,.25])),.03,14);
const teeth=[];for(let i=0;i<7;i++){const t=.25+i*.1,c=mid(B.head,Q.snoutEnd,t);for(const s of[-1,1])teeth.push(cone([c[0],c[1]-.05,s*.045*(1.1-t*.4)],[c[0],c[1]-.085,s*.045*(1.1-t*.4)],.011,.002))}
const eyes=mirrorZ(sphere(add(B.head,[-.03,.1,.07]),.022));
const croc=hex('#3e4a2a'),lion=hex('#6e522c'),hippo=hex('#3e3632');
export default {meta:{bright:.8,scale:3.2},h:.012,ao:.04,bb:[[-1.55,-.04,-.5],[1.75,1.6,.5]],parts:[
 {m:'skin',sdf:skin,tris:22000,regions:Q.regions,blend:.05,color:(p)=>{const v=fbm([p[0]*8,p[1]*8,p[2]*8],3);const t=smooth(B.neck[0]-.1,B.neck[0]+.1,p[0]),r=smooth(B.spine[0]-.05,B.spine[0]+.15,p[0]);return mix3(mix3(mix3(croc,hex('#5a6a3a'),v),mix3(lion,hex('#86643a'),v),t),mix3(hippo,hex('#4e4540'),v),r)}},
 {m:'fur',sdf:mane,tris:5000,regions:[{sdf:mane,bones:['neck','chest']}],color:(p)=>mix3(hex('#4a3018'),hex('#7a5428'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'bone',sdf:union(...teeth),h:.005,tris:1200,bone:'head',bb:[[-1.45,1.0,-.15],[-.95,1.25,.15]],color:()=>hex('#e0d6be')},
 {m:'eye',sdf:eyes,h:.005,tris:300,bone:'head',bb:[[-1.12,1.28,-.12],[-1.0,1.4,.12]],color:()=>hex('#e0c030')}]};

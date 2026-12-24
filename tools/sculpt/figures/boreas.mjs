// Boreas, the North Wind: a winged old man with a frost-white beard and hair blown back, a short
// wind-whipped cloak over a belted tunic, and broad grey-white wings with dark tips.
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp,box} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
import {hairCap} from './_kit.mjs';
const H=human({armW:.05,mus:1.1,girth:1.0,headS:1.03,jaw:1.05,brow:1.4});const S=H.S;
const beard=disp(cone(S([-.09,1.6,0]),S([-.07,1.4,0]),.065,.02),.014,30);
const hair=disp(hairCap(S,{back:.2,w:1.1}),p=>.01*Math.sin(p[1]*60));
const trunk=smin(.045,H.torso,mirrorZ(H.legL));
const tunic=disp(p=>Math.max(trunk(p)-.028,Math.max(p[1]-1.44,.66-p[1])),.005,30);
const cloak=disp(p=>Math.max(Math.abs(ellipsoid([.06,1.18,0],[.12,.36,.24])(p))-.012,-(p[0]-.02),p[1]-1.48),.01,15);
// wing: fan of feather blades from the shoulder blade (wingL) out to the tip (wingTipL)
const wing=sg=>{const a=[.13,1.41,.08*sg],t=[.41,1.61,.68*sg];const f=[];
 for(let i=0;i<9;i++){const u=i/8,base=[a[0]+(t[0]-a[0])*u*.85,a[1]+(t[1]-a[1])*u*.85,a[2]+(t[2]-a[2])*u*.85],len=.25+.45*u;
  f.push(cone(base,[base[0]+.08+.05*u,base[1]-len,base[2]+.06*sg*u],.03-.01*u,.008))}
 return smin(.04,tube([a,[(a[0]+t[0])/2,(a[1]+t[1])/2+.06,(a[2]+t[2])/2],t],[.05,.04,.015],.03),...f)};
const wL=wing(1),wR=wing(-1);
const eyes=mirrorZ(sphere(S([-.1,1.7,.035]),.015));
export default {meta:{bright:.78,scale:4.6},h:.0085,ao:.03,bb:[[-.34,-.02,-.8],[.66,2.0,.8]],parts:[
 {m:'skin',sdf:H.body,tris:18000,regions:H.regions,blend:.03,color:(p)=>mix3(hex('#9a8a80'),hex('#b4a49a'),fbm([p[0]*10,p[1]*10,p[2]*10],3))},
 {m:'cloth',sdf:union(tunic,cloak),tris:6000,regions:[{sdf:tunic,bones:['hips','spine','chest']},{sdf:cloak,bones:['chest']}],blend:.06,color:(p)=>p[0]>.03?mix3(hex('#2e3e5a'),hex('#465a7a'),fbm([p[0]*20,p[1]*20,p[2]*20],2)):mix3(hex('#a8b0b8'),hex('#c8ccd0'),fbm([p[0]*20,p[1]*20,p[2]*20],2))},
 {m:'hair',sdf:union(beard,hair),tris:6000,bone:'head',bb:[[-.22,1.3,-.2],[.24,1.9,.2]],color:(p)=>mix3(hex('#e0e6ec'),hex('#a8b0b8'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'fur',sdf:union(wL,wR),tris:8000,regions:[{sdf:wL,bones:['wingL','wingTipL']},{sdf:wR,bones:['wingR','wingTipR']}],blend:.05,color:(p)=>mix3(hex('#d0d4d8'),hex('#3a3e46'),smooth(1.2,.9,p[1]))},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.14,1.66,-.07],[-.07,1.74,.07]],color:()=>hex('#a0d0ff')}]};

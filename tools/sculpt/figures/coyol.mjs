// Coyolxauhqui, the Mexica moon warrior: bells (the name means "painted with bells") on her cheeks,
// a quetzal-feather headdress, a quilted cotton cuirass, a short skirt, and a round shield.
import {sphere,ellipsoid,cone,capsule,tube,torus,box,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp,rot} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
import {hairCap,handL} from './_kit.mjs';
const H=human({mus:.7,girth:.9,headS:1.02,jaw:.88,brow:.9});const S=H.S;
const hair=hairCap(S,{back:.25,w:1.05});
const feathers=[];for(let i=0;i<13;i++){const a=-1.5+i*.25;feathers.push(cone(S([.02,1.78,.06*Math.sin(a)]),S([.12+.04*Math.cos(a),1.78+.26*Math.cos(a*.8),.24*Math.sin(a)]),.012,.03))}
const crest=smin(.01,torus(S([0,1.77,0]),.105,.016),...feathers);
const bells=mirrorZ(sphere(S([-.08,1.64,.075]),.016));
const trunk=smin(.045,H.torso,mirrorZ(H.legL));
const cuirass=disp(p=>Math.max(H.torso(p)-.03,Math.max(p[1]-1.44,.96-p[1])),p=>.004*Math.abs(Math.sin(p[1]*90)));
const skirt=p=>Math.max(trunk(p)-.035,Math.max(p[1]-1.0,.72-p[1]));
const hl=handL(H);const shield=rot('x',-.2,cut(.004,smin(.01,cone([hl[0]-.02,hl[1]+.02,hl[2]+.05],[hl[0]-.02,hl[1]+.02,hl[2]+.085],.17,.16)),torus([hl[0]-.02,hl[1]+.02,hl[2]+.09],.11,.006)),hl);
const eyes=mirrorZ(sphere(S([-.1,1.7,.035]),.014));
export default {meta:{bright:.8,scale:4.3},h:.008,ao:.03,bb:[[-.32,-.02,-.6],[.32,2.12,.6]],parts:[
 {m:'skin',sdf:H.body,tris:18000,regions:H.regions,blend:.03,color:(p)=>{const c=mix3(hex('#8a5a3c'),hex('#a06a48'),fbm([p[0]*10,p[1]*10,p[2]*10],3));return Math.abs(p[1]-S([0,1.7,0])[1])<.012&&p[0]<-.05?hex('#e8e4d8'):c}},
 {m:'cloth',sdf:union(cuirass,skirt),tris:6000,regions:[{sdf:cuirass,bones:['spine','chest']},{sdf:skirt,bones:['hips','hipL','hipR']}],blend:.05,color:(p)=>p[1]<1.0?mix3(hex('#1e3a5a'),hex('#2e5478'),fbm([p[0]*20,p[1]*40,p[2]*20],2)):mix3(hex('#d8ceb4'),hex('#b8ac90'),fbm([p[0]*20,p[1]*20,p[2]*20],2))},
 {m:'hair',sdf:hair,tris:5000,bone:'head',bb:[[-.2,1.3,-.18],[.22,1.9,.18]],color:()=>hex('#141010')},
 {m:'fur',sdf:crest,tris:6000,bone:'head',bb:[[-.15,1.65,-.35],[.3,2.1,.35]],color:(p)=>mix3(hex('#1a6a4a'),hex('#2e9a6a'),smooth(1.85,2.05,p[1]))},
 {m:'gold',sdf:bells,h:.004,tris:600,bone:'head',bb:[[-.12,1.6,-.1],[-.05,1.68,.1]],color:()=>hex('#d4a440')},
 {m:'hide',sdf:shield,tris:3000,bone:'handL',bb:[[-.25,.5,.2],[.25,1.05,.6]],color:(p)=>{const r=Math.hypot(p[0]-(hl[0]-.02),p[1]-(hl[1]+.02));return r<.06?hex('#e8e0c8'):r<.11?hex('#2a4a7a'):hex('#c89a3a')}},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.14,1.66,-.07],[-.07,1.74,.07]],color:()=>hex('#2a1a10')}]};

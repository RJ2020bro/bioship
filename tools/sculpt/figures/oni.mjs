// The Oni chief of Onigashima: red skin, two horns, wild black hair, a tiger-hide loincloth, iron kanabo with studs.
import {sphere,ellipsoid,cone,capsule,tube,torus,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp,inter} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
import {handR,horns,hairCap,pole} from './_kit.mjs';
const H=human({armW:.06,mus:1.3,girth:1.12,belly:.35,headS:1.08,jaw:1.3,brow:1.6});const S=H.S;
const trunk=smin(.045,H.torso,mirrorZ(H.legL));
const hide=disp(p=>Math.max(trunk(p)-.028,Math.max(p[1]-1.0,.66-p[1]-.08*Math.abs(Math.sin(Math.atan2(p[2],p[0])*5)))),p=>.008*(fbm([p[0]*25,p[1]*25,p[2]*25],2)-.5));
const horn=horns(S,[[.0,1.78,.06],[-.01,1.86,.085],[-.05,1.93,.09]],[.03,.02,.004]);
const hair=hairCap(S,{back:.18,w:1.12});
const brows=mirrorZ(ellipsoid(S([-.098,1.735,.04]),[.02,.014,.035]));
const fangs=mirrorZ(cone(S([-.12,1.62,.03]),S([-.125,1.665,.035]),.011,.002));
const eyes=mirrorZ(sphere(S([-.1,1.7,.035]),.016));
const h=handR(H);
const ka=[h[0],h[1]+.07,h[2]],kb=[h[0]-.1,.04,h[2]-.08];
const kanabo=smin(.03,capsule(ka,[h[0]-.02,h[1]-.12,h[2]-.02],.024),cone([h[0]-.02,h[1]-.12,h[2]-.02],kb,.035,.075));
const studs=p=>{const ax=[kb[0]-ka[0],kb[1]-ka[1],kb[2]-ka[2]],L=Math.hypot(...ax),u=ax.map(v=>v/L);
 const q=[p[0]-ka[0],p[1]-ka[1],p[2]-ka[2]],t=q[0]*u[0]+q[1]*u[1]+q[2]*u[2];const tc=Math.min(Math.max(Math.round(t/.065)*.065,.26),L-.05);
 const c=[ka[0]+u[0]*tc,ka[1]+u[1]*tc,ka[2]+u[2]*tc],r=[p[0]-c[0],p[1]-c[1],p[2]-c[2]],rt=r[0]*u[0]+r[1]*u[1]+r[2]*u[2],rp=[r[0]-u[0]*rt,r[1]-u[1]*rt,r[2]-u[2]*rt];
 const rad=.035+(.04)*((tc-.19)/(L-.19)),pl=Math.hypot(...rp);const ang=Math.atan2(rp[2],rp[0]),k=Math.round(ang/(Math.PI/3))*(Math.PI/3);
 const w=[Math.cos(k)*rad,0,Math.sin(k)*rad];return Math.hypot(rp[0]-w[0]*(pl>0?1:1),rp[1],rp[2]-w[2],rt)-.013};
const rings=mirrorZ(torus(at(H.elbow,H.wrist,.8),.042,.01));
const red=hex('#8e2a1c'),red2=hex('#b4402a');
export default {meta:{bright:.77,scale:4.8},h:.0085,ao:.03,bb:[[-.34,-.02,-.46],[.3,2.0,.46]],parts:[
 {m:'skin',sdf:H.body,tris:20000,regions:H.regions,blend:.03,color:(p)=>mix3(mix3(red,red2,fbm([p[0]*9,p[1]*9,p[2]*9],3)),hex('#4a1410'),smooth(.5,.1,p[1])*.5)},
 {m:'fur',sdf:hide,tris:5000,regions:H.regions.filter(r=>!/^arm/.test(r.bones[0])),blend:.06,color:(p)=>{const s=Math.sin(Math.atan2(p[2],p[0])*9+fbm([p[0]*12,p[1]*12,p[2]*12],2)*5);return s>.55?hex('#1b1410'):mix3(hex('#c88a2a'),hex('#e0aa48'),fbm([p[0]*30,p[1]*30,p[2]*30],2))}},
 {m:'bone',sdf:union(horn,fangs),h:.005,tris:1600,bone:'head',bb:[[-.2,1.55,-.14],[.08,2.02,.14]],color:(p)=>mix3(hex('#e8dcc0'),hex('#6a5a40'),smooth(1.9,1.8,p[1]))},
 {m:'hair',sdf:union(hair,brows),tris:5000,bone:'head',bb:[[-.2,1.35,-.18],[.22,1.9,.18]],color:(p)=>mix3(hex('#141110'),hex('#2c2622'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'metal',sdf:union(kanabo,studs,rings),tris:4500,regions:[{sdf:union(kanabo,studs),bones:['handR']},{sdf:rings,bones:['wristL','wristR']}],color:(p)=>mix3(hex('#26262a'),hex('#46444a'),fbm([p[0]*40,p[1]*40,p[2]*40],2))},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.14,1.66,-.07],[-.07,1.74,.07]],color:()=>hex('#f0c040')}]};

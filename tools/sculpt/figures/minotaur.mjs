// The Minotaur of Crete: a heavy man's body under a bull's head, dark hide fading to bare skin at the waist,
// a bronze-studded kilt and belt, a nose ring, and a Minoan double axe (labrys).
import {sphere,ellipsoid,cone,capsule,tube,torus,box,smin,cut,union,mirrorZ,hex,mix3,fbm,smooth,disp} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
import {handR,pole} from './_kit.mjs';
const H=human({armW:.05,mus:1.45,girth:1.12,headS:1,jaw:1,brow:1});
const hd=[-.02,1.66,0];const o=v=>[hd[0]+v[0],hd[1]+v[1],v[2]];
const bull=smin(.03,ellipsoid(o([.02,.04,0]),[.11,.11,.1]),cone(o([-.03,.02,0]),o([-.17,-.06,0]),.085,.065),ellipsoid(o([-.17,-.07,0]),[.05,.05,.07]),
 mirrorZ(ellipsoid(o([.03,.06,.1]),[.03,.018,.045])),cone([0,1.46,0],o([.0,-.02,0]),.1,.085));
const head=cut(.01,cut(.008,bull,mirrorZ(sphere(o([-.21,-.07,.03]),.016))),mirrorZ(sphere(o([-.07,.06,.08]),.02)));
const horn=mirrorZ(tube([o([.0,.12,.07]),o([.0,.15,.17]),o([-.06,.18,.24]),o([-.13,.24,.25])],[.026,.022,.014,.003],.01));
const eyes=mirrorZ(sphere(o([-.07,.055,.075]),.014));
const ring=torus(o([-.215,-.1,0]),.024,.005);
const body=smin(.04,H.body,head);
const trunk=smin(.045,H.torso,mirrorZ(H.legL));
const kilt=disp(p=>Math.max(trunk(p)-.03,Math.max(p[1]-1.0,.72-p[1]+.05*Math.abs(Math.sin(Math.atan2(p[2],p[0])*6)))),.006,30);
const belt=p=>Math.max(trunk(p)-.045,Math.abs(p[1]-.99)-.028);
const h=handR(H);const ax=[h[0]-.06,h[1]+.12,h[2]-.04];
const shaft=capsule([h[0]+.02,.2,h[2]+.02],[h[0]-.08,h[1]+.42,h[2]-.06],.018);
const blade=p=>{const q=[p[0]-(h[0]-.07),p[1]-(h[1]+.35),p[2]-(h[2]-.05)];const r=Math.hypot(q[0],q[1]);
 const wing=Math.max(Math.abs(q[2])-.13,r-.02-.08*Math.abs(q[2])/.13*(1-Math.abs(q[2])/.16));return Math.max(wing,Math.abs(q[0])-.012)};
const fur=hex('#2e2018'),fur2=hex('#4a3424'),skin=hex('#7a5440');
export default {meta:{bright:.77,scale:4.6},h:.0085,ao:.03,bb:[[-.32,-.02,-.46],[.28,2.05,.46]],parts:[
 {m:'skin',sdf:body,tris:22000,regions:H.regions,blend:.03,color:(p)=>{const v=fbm([p[0]*14,p[1]*14,p[2]*14],3);const f=smooth(1.25,1.45,p[1])+smooth(.6,.35,p[1]);return mix3(mix3(skin,hex('#8e6650'),v),mix3(fur,fur2,v),Math.min(1,f))}},
 {m:'bone',sdf:horn,h:.005,tris:1600,bone:'head',bb:[[-.2,1.7,-.3],[.06,1.95,.3]],color:(p)=>mix3(hex('#d8ccb0'),hex('#3a3024'),smooth(.2,.07,Math.abs(p[2])))},
 {m:'gold',sdf:union(belt,ring),tris:2500,regions:[{sdf:belt,bones:['hips']},{sdf:ring,bones:['head']}],color:()=>hex('#a8783a')},
 {m:'hide',sdf:kilt,tris:5000,regions:H.regions.filter(r=>!/^arm/.test(r.bones[0])),blend:.06,color:(p)=>mix3(hex('#5a2a18'),hex('#7a3e22'),fbm([p[0]*20,p[1]*40,p[2]*20],2))},
 {m:'metal',sdf:union(shaft,blade),tris:3500,bone:'handR',bb:[[-.3,.1,-.55],[.1,1.25,-.1]],color:(p)=>p[1]>h[1]+.26?hex('#b08040'):hex('#4a3422')},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.12,1.68,-.1],[-.04,1.75,.1]],color:()=>hex('#b02010')}]};

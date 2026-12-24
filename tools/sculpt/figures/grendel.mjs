// Grendel, the fen-walker of Beowulf: gaunt and sinew-thin, grey-green bog skin with a ridged spine,
// long hooked claws, a heavy brow and lank wet hair. No weapon: the arms are the threat.
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,hex,mix3,fbm,ridge,smooth,disp} from '../lib.mjs';
import {human,J,at} from './_human.mjs';
import {hairCap} from './_kit.mjs';
const H=human({armW:.05,mus:.75,girth:.88,headS:1.08,jaw:1.35,brow:1.9});const S=H.S;
const spine=[];for(let k=0;k<9;k++){const y=1.0+k*.06;spine.push(cone([.11+.01*Math.sin(k),y,0],[.16,y+.02,0],.022,.004))}
const ribs=mirrorZ(union(...[1.22,1.27,1.32].map(y=>tube([[-.12,y,.06],[-.06,y+.01,.13],[.04,y+.02,.14]],[.012,.014,.01],.02))));
const skin=disp(smin(.02,H.body,union(...spine),ribs),p=>.006*(ridge([p[0]*30,p[1]*30,p[2]*30],2)-.5));
const claw=(hd,sg)=>union(...[0,1,2,3].map(i=>{const b=[hd[0]-.03+i*.012,hd[1]-.07,hd[2]+sg*(-.015+i*.012)];return cone(b,[b[0]-.05,b[1]-.08,b[2]],.009,.001)}));
const claws=union(claw(H.hand,1),claw([H.hand[0],H.hand[1],-H.hand[2]],-1));
const hair=hairCap(S,{back:.3,w:1.05});
const teeth=mirrorZ(union(...[0,1,2].map(i=>cone(S([-.122,1.632,.012+i*.014]),S([-.124,1.61,.014+i*.014]),.006,.001))));
const eyes=mirrorZ(sphere(S([-.1,1.7,.035]),.014));
export default {meta:{bright:.8,scale:4.8},h:.0085,ao:.035,bb:[[-.34,-.02,-.46],[.3,2.0,.46]],parts:[
 {m:'skin',sdf:skin,tris:22000,regions:H.regions,blend:.03,color:(p)=>{const v=fbm([p[0]*10,p[1]*10,p[2]*10],3);return mix3(mix3(hex('#4a5040'),hex('#6a6c56'),v),hex('#222a20'),smooth(.55,.1,p[1])*.7+smooth(1.3,1.0,p[1])*0)}},
 {m:'bone',sdf:union(claws,teeth),h:.004,tris:1500,regions:[{sdf:claw(H.hand,1),bones:['handL']},{sdf:claw([H.hand[0],H.hand[1],-H.hand[2]],-1),bones:['handR']},{sdf:teeth,bones:['head']}],color:()=>hex('#2a2418')},
 {m:'hair',sdf:hair,tris:5000,bone:'head',bb:[[-.2,1.3,-.18],[.22,1.9,.18]],color:(p)=>mix3(hex('#1a1c16'),hex('#30322a'),fbm([p[0]*30,p[1]*30,p[2]*30],2))},
 {m:'eye',sdf:eyes,h:.004,tris:300,bone:'head',bb:[[-.14,1.66,-.07],[-.07,1.74,.07]],color:()=>hex('#d8e070')}]};

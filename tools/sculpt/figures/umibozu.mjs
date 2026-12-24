// Umibōzu, the "sea monk" of Japanese folklore: a vast, smooth, hairless head that rises out of black water
// on a broad mound of shoulders. Heavy brow, deep-set lidded eyes, broad flat nose, a wide down-turned mouth,
// long monk's earlobes, and water rivulets running down the skin.
import {sphere,ellipsoid,cone,tube,smin,cut,disp,mirrorZ,hex,mix3,fbm,smooth,noise} from '../lib.mjs';
const head=smin(.16,
 ellipsoid([-.08,1.42,0],[.8,.86,.78]),sphere([.08,1.6,0],.7),
 ellipsoid([-.76,1.5,0],[.17,.12,.52]),                      // brow ridge
 mirrorZ(ellipsoid([-.7,1.2,.36],[.2,.15,.2])),              // cheekbones
 ellipsoid([-.5,.95,0],[.42,.28,.56]),                       // jowls
 cone([-.86,1.42,0],[-.98,1.17,0],.07,.13),mirrorZ(ellipsoid([-.93,1.15,.1],[.08,.065,.08])), // nose
 ellipsoid([-.86,1.0,0],[.1,.08,.33]),                       // lips
 mirrorZ(ellipsoid([-.04,1.24,.78],[.11,.26,.06])));         // long earlobes
const face=cut(.04,cut(.04,head,mirrorZ(ellipsoid([-.82,1.35,.25],[.15,.1,.16]))),
 tube([[-.88,.99,-.3],[-.955,1.03,0],[-.88,.99,.3]],[.02,.025,.02],.03));
const lids=mirrorZ(ellipsoid([-.8,1.4,.25],[.1,.05,.15]));    // heavy upper lids
const body=ellipsoid([.15,.15,0],[1.2,.95,1.75]);
const mound=smin(.45,smin(.05,face,lids),body);
const rivulets=p=>-.012*Math.pow(Math.max(0,1-Math.abs(noise([p[0]*7,p[1]*.9,p[2]*7])*2-1)),6);
const skinS=p=>mound(p)+rivulets(p)+.03*(fbm([p[0]*7,p[1]*7,p[2]*7],3)-.5)*smooth(.5,-.4,p[1]);
const eyes=mirrorZ(sphere([-.76,1.34,.25],.11));
const skinC=hex('#141a21');
export default {linear:true,meta:{bright:.77,scale:3.4},h:.02,ao:.08,bb:[[-1.25,-.85,-1.85],[1.4,2.35,1.85]],parts:[
 {m:'skin',sdf:skinS,tris:16000,bones:['chest','neck','head'],color:(p)=>{const v=fbm([p[0]*3,p[1]*3,p[2]*3]);return mix3(mix3(skinC,hex('#232c37'),v*.7),hex('#0a0e12'),smooth(.4,-.5,p[1]))}},
 {m:'eye',sdf:eyes,h:.01,tris:800,bone:'head',bb:[[-.92,1.2,-.4],[-.6,1.48,.4]],color:()=>hex('#ffd98a')}]};

// Shared pieces for the titan-rig creatures: right-hand point, a held pole, horns, hair, and a rigid robe on the hips.
import {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,disp,fbm,add} from '../lib.mjs';
export const handR=H=>[H.hand[0],H.hand[1],-H.hand[2]];
export const handL=H=>H.hand;
// a pole held in a hand, running from above the fist down to the ground (dx/dz lean)
export const pole=(h,top,bot,r,lean=[-.08,-.06])=>capsule([h[0],h[1]+top,h[2]],[h[0]+lean[0],h[1]-bot,h[2]+lean[1]],r);
// curved horn pair from the skull, via points relative to head joint S()
export const horns=(S,pts,rs)=>mirrorZ(tube(pts.map(S),rs,.015));
// hair cap with fbm strands; back = how far it falls down the back
export const hairCap=(S,o={})=>{const back=o.back??0,w=o.w??1;
 const cap=cut(.03,ellipsoid(S([.01,1.725,0]),[.112*w,.118,.1*w]),p=>Math.min(p[0]+.05,p[1]-S([0,1.65,0])[1]));
 const fall=back?tube([S([.04,1.7,0]),S([.07,1.55,0]),S([.06,1.6-back,0])],[.09*w,.1*w,.06*w],.05):null;
 const f=fall?smin(.04,cap,fall):cap;return disp(f,p=>.012*(fbm([p[0]*30,p[1]*12,p[2]*30],3)-.5))};
// floor-length robe hanging from the waist; flare = hem radius
export const robe=(y0,y1,r0,r1,o={})=>{const fold=o.fold??.012;
 const body=cone([0,y0,0],[o.dx??.02,y1,0],r1,r0);
 return disp(body,p=>fold*Math.sin(Math.atan2(p[2],p[0])*14+p[1]*3)*(1-(p[1]-y1)/(y0-y1))+.006*(fbm([p[0]*20,p[1]*20,p[2]*20],2)-.5))};
export {sphere,ellipsoid,cone,capsule,tube,smin,cut,union,mirrorZ,disp,fbm,add};

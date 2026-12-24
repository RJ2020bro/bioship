// Long-jawed head for the "heads" rig: head bone H, facing -x, jaw bone just below. s scales it; horns adds swept-back horns.
import {sphere,ellipsoid,cone,tube,smin,cut,union,add} from '../lib.mjs';
export function beastHead(H,s=1,o={}){const o3=v=>add(H,[v[0]*s,v[1]*s,v[2]*s]);
 const mz=f=>p=>f([p[0],p[1],H[2]+Math.abs(p[2]-H[2])]);
 let head=smin(.06*s,ellipsoid(o3([0,.05,0]),[.36*s,.28*s,.3*s]),cone(o3([-.15,0,0]),o3([-.95,-.04,0]),.22*s,.09*s),
  mz(ellipsoid(o3([-.28,.16,.16]),[.2*s,.06*s,.07*s])));                                     // brow ridges
 if(o.horns)head=smin(.04*s,head,mz(tube([o3([.0,.2,.16]),o3([.3,.42,.26]),o3([.65,.5,.3]),o3([.95,.42,.28])],[.07*s,.055*s,.035*s,.01*s],.02*s)));
 if(o.crest)head=smin(.03*s,head,tube([o3([-.4,.2,0]),o3([0,.36,0]),o3([.4,.3,0])],[.02*s,.05*s,.02*s],.03*s));
 head=cut(.03*s,head,p=>p[1]-(H[1]-.08*s)+.03*(p[0]-H[0]));                                // mouth
 head=cut(.02*s,head,mz(sphere(o3([-.32,.1,.17]),.06*s)));                                    // eye sockets
 const jaw=cut(.02*s,cone(o3([-.05,-.2,0]),o3([-.85,-.27,0]),.17*s,.06*s),p=>(H[1]-.16*s)-p[1]-.02*(p[0]-H[0]));
 const tooth=[];for(let k=0;k<6;k++)for(const sg of[-1,1]){const x=-.3-k*.1,z=sg*(.16-k*.016);
  tooth.push(cone(o3([x,-.06,z]),o3([x-.01,-.2,z*.95]),.018*s,.004*s),cone(o3([x+.02,-.2,z*.9]),o3([x+.01,-.08,z*.88]),.016*s,.003*s))}
 const eye=mz(sphere(o3([-.31,.1,.16]),.045*s));
 return{head,jaw,teeth:union(...tooth),eye}}

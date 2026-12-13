import * as T from './three.js'
export function flacon(mesh,geo,color,pump){
 // The tinted rear wall keeps the glass saturated. The front wall tints the tube.
 mesh(geo,new T.MeshStandardMaterial({color:new T.Color(color).multiplyScalar(.45),transparent:true,opacity:.65,depthWrite:false,side:T.BackSide,roughness:.28,metalness:.35})).renderOrder=-3
 const front=mesh(geo,new T.MeshPhysicalMaterial({color,roughness:.14,metalness:.32,clearcoat:1,clearcoatRoughness:.06,transparent:true,opacity:.62,depthWrite:false}))
 front.renderOrder=-1
 const path=new T.CatmullRomCurve3([[0,1.06,0],[0,.61,0],[.035,.3,.02],[.18,-.22,.06],[.44,-.86,.10],[.68,-1.37,.13]].map(a=>new T.Vector3(...a)))
 mesh(new T.TubeGeometry(path,48,.015,12,false),new T.MeshPhysicalMaterial({color:0xf4ffff,transparent:true,opacity:.135,depthWrite:false,roughness:.06,clearcoat:1}),0,pump).renderOrder=-1.5
 mesh(new T.CylinderGeometry(.065,.043,.42,32),new T.MeshStandardMaterial({color:0xe8f3fc,metalness:.45,roughness:.15,transparent:true,opacity:.36,depthWrite:false}),.66,pump)
}

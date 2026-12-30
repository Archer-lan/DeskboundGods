// Atlas only. Reserve the game pose for simulation. The private parameters
// sent to the skinned actors may then carry their secondary performance.
export function tradePose(src,edit){
  const before="if(id==='braids')artPose(params)"
  return "import {craftPose} from '../../../../SourceAssets/Production/Compass/vocation.js'\n"+
    edit(src,before,"craftPose(params)\n      "+before)
}

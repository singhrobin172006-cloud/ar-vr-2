// Expand logical parts as groups, keeping each part's own components together.
export function createModelExploder(T, root, getMeshes, makeLabel, names, getColumns = () => 2) {
  const moves=new Map(), labels=[];
  let expanded=false, fraction=0, groups=[];
  const expandedBounds = new T.Box3();
  function clearLabels() {
    for(const label of labels){root.remove(label);label.material.map?.dispose();label.material.dispose();}
    labels.length=0;
  }
  function restore() { for(const [mesh,state] of moves)mesh.position.copy(state.original); }
  function setExpanded(value) {
    if(value===expanded)return expanded;
    if(!value){expanded=false;return false;}
    restore();moves.clear();clearLabels();fraction=0;
    const byId=new Map();
    for(const mesh of getMeshes()){
      const id=mesh.userData.structure;
      if(!id||id==='overview'||mesh.userData.conceptHotspot)continue;
      if(!byId.has(id))byId.set(id,[]);
      byId.get(id).push(mesh);
    }
    const orderedIds = Object.keys(names).filter(id => id !== 'overview');
    groups=[...byId.entries()].sort((a,b)=>orderedIds.indexOf(a[0])-orderedIds.indexOf(b[0]));
    if(groups.length<2)return false;
    root.updateWorldMatrix(true,true);
    expandedBounds.makeEmpty();
    const boxes = groups.map(([,meshes]) => {
      const box = new T.Box3(); meshes.forEach(mesh=>box.expandByObject(mesh));
      return box.applyMatrix4(root.matrixWorld.clone().invert());
    });
    const sizes = boxes.map(box=>box.getSize(new T.Vector3()));
    const columns = Math.min(Math.max(1,getColumns()), groups.length), rows = Math.ceil(groups.length/columns);
    const cellWidth = Math.max(2.9,...sizes.map(size=>size.x)) + .65;
    const cellHeight = Math.max(1.4,...sizes.map(size=>size.y)) + 1;
    groups.forEach(([id,meshes],index)=>{
      const centre=boxes[index].getCenter(new T.Vector3());
      const rowColumns = Math.min(columns, groups.length - Math.floor(index/columns)*columns);
      const target=new T.Vector3((index%columns-(rowColumns-1)/2)*cellWidth, ((rows-1)/2-Math.floor(index/columns))*cellHeight, 0);
      const offset=target.clone().sub(centre);
      expandedBounds.union(boxes[index].clone().translate(offset));
      const labelCentre=target.clone().add(new T.Vector3(0,-sizes[index].y/2-.38, sizes[index].z/2+.1));
      expandedBounds.expandByPoint(labelCentre.clone().add(new T.Vector3(1.4,-.28,0)));
      expandedBounds.expandByPoint(labelCentre.clone().add(new T.Vector3(-1.4,.28,0)));
      for(const mesh of meshes){
        const origin=mesh.parent.worldToLocal(root.localToWorld(new T.Vector3()));
        const destination=mesh.parent.worldToLocal(root.localToWorld(offset.clone()));
        moves.set(mesh,{original:mesh.position.clone(),offset:destination.sub(origin)});
      }
      const label=makeLabel(`${index+1}. ${names[id]?.name||id}`,0x9fe5ef);
      label.scale.set(2.8,.56,1);label.renderOrder=30;
      label.userData.centre=centre;label.userData.offset=labelCentre.clone().sub(centre);
      root.add(label);labels.push(label);
    });
    expanded=true;return true;
  }
  function update(delta) {
    fraction=T.MathUtils.damp(fraction,expanded?1:0,9,delta);
    if(Math.abs(fraction-(expanded?1:0))<.001)fraction=expanded?1:0;
    for(const [mesh,state] of moves)mesh.position.copy(state.original).addScaledVector(state.offset,fraction);
    for(const label of labels){
      label.visible=fraction>.05;
      label.position.copy(label.userData.centre).addScaledVector(label.userData.offset,fraction);
    }
    if(!expanded&&fraction===0){restore();moves.clear();clearLabels();}
  }
  function reset() {
    restore(); moves.clear(); clearLabels(); expanded=false; fraction=0; groups=[];
  }
  return {setExpanded,update,reset,get bounds(){return expandedBounds;},get expanded(){return expanded;},get moving(){return expanded||fraction>0;},get partCount(){return groups.length;}};
}

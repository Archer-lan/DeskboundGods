{
 const rack=n.getObjectByName("moon plate")?.parent,torch=n.getObjectByName("two votives")
 if(rack&&torch){
    const a=rack.visible,b=torch.visible
    try{rack.visible=true;torch.visible=true;od(e,n,Nt.camera)}finally{
      rack.visible=a;torch.visible=b;od(e,n,Nt.camera)
    }
 }
}

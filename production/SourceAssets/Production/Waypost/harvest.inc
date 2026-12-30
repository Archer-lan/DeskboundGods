// An unwatered second plot must not ask the player for a third bowl
// while the village is already growing its own first harvest.
function villageCrop(n){
 const farm=n.runtime.farm
 return n.water.plots.find((q,i)=>q.planted&&!q.assisted&&q.water>=2*ke&&
    farm.supplied[i]>=2*ke&&q.growth>0&&
    (q.growth>=(q.first?1200:1500)||Ni(n,Jt[i])))
}
function harvestNews(q){
 const end=q.first?1200:1500
 if(q.growth>=end)return ['crop',q.harvest>=160?'麦粒脱壳':'正在收麦','宽檐帽','这畦麦够我们开席啦。','等我们把麦粒装进篮子，就可以动工盖粮仓了。']
 return ['crop',q.growth>=end-400?'麦穗渐熟':'新苗长高了','宽檐帽','这畦已经喝饱了，剩下的交给我们。','让麦子继续晒太阳。等麦穗熟了，我们会收麦、脱壳，再盖好粮仓。']
}

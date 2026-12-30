import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=p=>fs.readFileSync(p,'utf8')
const json=p=>JSON.parse(read(p+'.json'))
const d=json('Manifest'),a=json('Actions'),o=json('Objects'),old=json('Manifest-v0.4')
assert.equal(a.version,d.version)
assert.equal(o.version,d.version)
const rows=[...d.characters,...d.objects],ids=new Set(rows.map(x=>x.id)),groups=new Set([...rows.map(x=>x.group),...Object.keys(d.otherRequirements)])
assert.equal(groups.size,53)
assert.equal(ids.size,59)
assert.equal(d.review.batchApproved,false)
assert.equal(d.batchSubmitted,false)
assert.equal(d.submittedCount,2)
assert.deepEqual(rows.filter(x=>x.submitted).map(x=>x.id).sort(),['CH05','PR03'])
const count=xs=>Object.fromEntries(Object.entries(Object.groupBy(xs,x=>x)).map(([k,items])=>[k,items.length]))
const batches=count(rows.map(x=>x.batch))
assert.deepEqual(batches,{A:2,B:23,C:22,E:2,R:7,L:3})
const perFile={},hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex')
for(const row of rows.filter(x=>x.submitted)){
 const src=JSON.parse(read(row.receipt.record)).items.find(x=>x.id===row.id)
 assert.equal(src.taskId,row.receipt.taskId)
 assert.equal(src.generationStatus,'success')
 assert.equal(src.exportStatus,'success')
 assert.equal(src.inputSha256,hash(row.modelInputs.image))
 assert.equal(src.rawMetadata.sha256.toLowerCase(),hash('../../SourceAssets/SampleA/'+src.rawFile))
}
const actions=a.characters.flatMap(x=>x.actions)
const objects=new Set(d.objects.map(x=>x.id))
const check=(arr,source,fields)=>{
 assert.deepEqual(arr.map(x=>x.id),source.map(x=>x.id))
 for(const [i,v] of arr.entries()){
  for(const k of fields)assert.ok(v[k].length,v.id+' '+k)
  if(v.evidence)assert.ok(fs.existsSync('../../Builds/Graybox_R4_Evidence/'+v.evidence),v.evidence)
  Object.assign(source[i],v)
 }
}
check(o.objects,d.objects,['pivot','parts','check','delta'])
check(a.characters,d.characters,['rig','silhouette','risk','actions','evidence'])
for(const x of actions){
 for(const k of ['name','trigger','contact','release','effect','priority'])assert.ok(x[k].trim())
 for(const p of x.props)assert.ok(objects.has(p),p)
}
for(const item of rows){
 for(const p of item.deriveFrom||[])assert.ok(objects.has(p)&&p!==item.id)
 const imgs=item.images||{front:item.source}
 if(item.images){
  for(const k of ['front','right','top','back'])assert.ok(imgs[k]?.endsWith('-'+k+'.png'))
  assert.ok(item.fit.length===3&&item.fit.every(n=>n>0))
 }
 for(const [key,f] of Object.entries(imgs)){
  const b=fs.readFileSync(f),w=b.readUInt32BE(16),h=b.readUInt32BE(20)
  assert.ok(b.readUInt32BE(0)===0x89504e47 && Math.min(w,h)>=512 && !perFile[f],f)
  perFile[f]={id:item.id,key,width:w,height:h,bytes:b.length,sha256:hash(f)}
 }
 if('RL'.includes(item.batch)){assert.equal(item.modelInputs,null);continue}
 const m=item.modelInputs
 if(m.image)assert.ok(Object.values(imgs).includes(m.image)&&Object.keys(m).length===1)
 else{
  assert.ok(m.front&&m.right)
  for(const [key,path] of Object.entries(m))assert.ok(['front','right','back','left'].includes(key)&&imgs[key]===path)
 }
 const hashes=Object.values(m).map(f=>perFile[f].sha256)
 assert.equal(new Set(hashes).size,hashes.length,item.id)
}
const eligible=rows.filter(x=>x.modelInputs)
const inputs=eligible.flatMap(o=>Object.entries(o.modelInputs).map(([key,path])=>[o.id,o.name,o.batch,o.priority,o.stage11,key,perFile[path].key,path,perFile[path].bytes,perFile[path].sha256,o.submitted?'A 批已生成':'未提交']))
assert.equal(eligible.length,49);assert.equal(inputs.length,80);assert.equal(Object.keys(perFile).length,219)
const csv=[['编号','名称','批次','优先级','复核要点','输入参数','图纸方向','图册内相对路径','字节','SHA256','提交状态'],...inputs]
const changed=d.objects.filter(x=>x.fit.join()!==[x.w,x.d,x.h].join()).map(x=>x.id)
const duplicate=old.objects.filter(x=>x.modelInputs?.right&&hash(x.images.right)===hash(x.images.front)).map(x=>x.id)
const tests={version:d.version,scope:'本地图纸与关联核验，A 批另核输入图与原件签名。试装另见步骤 12。',submitted:d.submitted,submittedCount:d.submittedCount,batchSubmitted:d.batchSubmitted,requirements:groups.size,characters:d.characters.length,objects:o.objects.length,withScreenshots:o.objects.filter(x=>x.evidence).length,actions:actions.length,priorities:count(actions.map(x=>x.priority)),batches,inputModes:count(eligible.map(o=>o.mode)),candidates:eligible.length,filesReferenced:inputs.length,duplicateRightReplaced:duplicate,fitChanges:changed,totalReferences:Object.keys(perFile).length,references:perFile}
assert.equal(changed.length,8)
assert.equal(duplicate.length,5)
fs.writeFileSync('Inputs.csv','\ufeff'+csv.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n')
fs.writeFileSync('Checks.json',JSON.stringify(tests,null,2)+'\n')
const doc=read('Catalog.tpl').replace('__PAYLOAD__',()=>JSON.stringify(d).replace(/</g,'\\u003c'))
fs.writeFileSync('index.html',doc)
console.log({...tests,references:undefined})


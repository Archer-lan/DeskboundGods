import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const data=JSON.parse(fs.readFileSync('Manifest-v0.4.json','utf8'))
const {characters,objects,otherRequirements:rest}=data
const receipts=JSON.parse(fs.readFileSync('../../SourceAssets/SampleA/Origins.json','utf8')).items
Object.assign(data,{version:'0.5',title:'神明的桌面 · 美术资产规划',status:'步骤 11 图纸已复核。步骤 12 的 A 批两件已生成，真人首玩待测，未开始批量生成。',unit:'H 为无帽饰成人身高。w,d,h 是原图尺寸。试装使用 fit 的宽、深、高。',submitted:receipts.length>0,submittedCount:receipts.length,batchSubmitted:false})
data.review={stage:11,referenceBuild:'R4 · 0.4.0 / R4a · 0.4.1',firstPlay:{short:0,full:0,required:[3,2],status:'待测',due:'批量生成前'},batchApproved:false,inputs:'本地候选。单图 image 使用所标明的一张，正侧多图按方向上传。不将俯视和底面传入侧面槽。',details:['Actions.json','Objects.json']}
const priority={EN06:'P1',EN07:'P2',AN02:'P1'}
const revise={
 PR01:'按图纸保持把手和杯身一体。摆到桌面时绕竖轴旋转半圈，让把手朝画面左侧。低沿与预览落点跟随杯口。',
 PR02:'保留暖铜短罩。转换轴固定在罩喉，运动时拉绳始终垂直。月牙不随罩子翻转。',
 PR03:'已用俯视图试制，等比厚约 1.08。原网格在 Blender 校到厚 0.30，平顶 0.90，承托直段中心沿笔尾偏 0.25。',
 PR04:'生成空盒。缺口是取货侧。单独加整块和掰口，铰链与盒盖仅在能看清取货时保留。',
 PR05:'改用灰盒的蓝色盖。主壳直径 2.13，内口约 1.86，最高沿 0.49，装水起点 0.095、溢流面 0.425。齿尖需落在包围尺寸内。红盖图只看齿和开口，提交前更新颜色。',
 PR06:'以灰盒可吸水的实际纸面为准。压痕与湿斑共用纸面坐标。被压进书封时检查找回原件。',
 PR08:'绿橡皮与铅笔上的粉色短尾区分。不要把灰盒的红白纸套做成可拿起的第三件物体。',
 EN02a:'宽改为 2.21，保留两畦中心间距 2.50，净隔 0.29。与土面和进水口配准。地形由关卡搭建。',
 EN03:'沿用 R4 书面覆盖范围和上表面高度。原图只示意样式。试放时书脊不能盖住纸角和尺端。',
 EN06c:'正侧稿像素相同。单图取俯视花冠，茎复用苗茎，侧图只核对总高。',
 EN07a:'轴对称正侧稿相同。正面给出腹形，俯视另验中空。做不出开口时补斜视。',
 EN07b:'改用正面与右侧看露出的凳腿。只作门边装饰，删掉这件也须保留 FE02 的六凳和空位。',
 EN07c:'门边样式可选。发生维修时直接从 EN04 取一片活动瓦。',
 WK02a:'正面与右视稿相同。正面单图保留深腹，俯视检查开口。若生成实心碗先补斜视。只做一只，去路和回程分别显示空碗和原余水。',
 WK03:'先按 0.80 的篮口校准双手。救济专用，白掌纹在侧面和外底。掌纹翻转跟着篮身。夜宴缺粮时此篮留在原位。',
 WK04:'方口、青绿边、无掌纹。与仓房挂点绑定，入仓后只保留一个实例，另一座建筑不得复制库存。',
 WK06:'轮外宽 0.70，轮径 0.34，车把中心距 0.37，长 1.34 只量车。含车夫的通行包络长 1.80。货位两列三排。',
 WK07c:'正面与右侧像素相同。用正面单图。另复用为警示桩，退水后保留旧水线。',
 WK07d:'原件是 1.52 的横木。救援另派生长杆，按两只手之间的实距加两端握区确定长度。选杆后保持长度，距离不足就换站位。',
 WK07f:'从 WK07d 截 0.96 长的短料，与 0.93 木板平行捆扎。不可把 1.52 的整杆放进 1.06 的捆。',
 WK09:'提环内侧设握点。三盏路灯、三处席灯与两个桌上暖光分开，席灯不会给运输补光。',
 BD03:'门后要贯通。样件看得到另一侧出口且推车两把通过，勿沿用灰盒后板。',
 RT01:'直径统一 0.85。白边内一圈蓝线宽 0.07，局部向内弯，歪处固定在实体上。全局只一只，开场、祭坛、晚餐、回顾共用。',
 RT06:'保留五指和短腕。只建手和淡出的腕，不附赠食物或村民。检查举起与接礼两种手掌朝向。',
 FE01:'沿用灰盒抓取面积，先试 1.18 × 1.29 的纸片。选正面单图。侧缘太薄，月牙和穿绳孔需单独切穿。厚度按 0.035 复核。',
 FE02:'用正侧图保住桌腿，俯视只查桌板。改用 R4 的 4.40 × 2.30 × 0.48。桌脚与板材复用出六凳和玩家空位，桌面不烘焙餐具。',
 FE03:'盘径试 0.68，腹底约 0.50。沿用实机六个落点，摆满后保留最少 0.06 的侧缘余量。与蓝线小碟分开。'
}
const fit={WK03:[.80,.80,.38],FE01:[1.18,.035,1.29],PR05:[2.22,2.22,.49],PR06:[2.55,2.1,.10],EN02a:[2.21,2.32,.23],EN03:[6.7,4.4,1],FE02:[4.4,2.3,.48],FE03:[.68,.68,.068]}
const deriv={EN07c:['EN04'],WK07f:['WK07d','WK07e'],BD01:['WK07c','WK07d'],BD04:['WK07b','WK07c','WK07d','WK07e'],BD05:['PR06'],RT03a:['WK06'],FE04a:['WK02a']}
const qty={PR01:'1 杯，容量 8 碗',PR02:'1 灯，1 绳结',PR04a:'整块、掰口、碎屑',PR05:'1 盖，容量 2.5 碗',PR06:'1 张，开场剩 4 碗',EN02a:'2 畦',EN04:'3 间共用',EN06a:'另留一片给孩子',WK01a:'两畦和祭品复用',WK01b:'两畦共用',WK01c:'两畦共用',WK02a:'1 碗，容量 1 碗',WK05:'每车 6 个货位',WK06:'1 辆，换人不换车',WK07c:'两岸各一根，另有施工用桩',WK07d:'横木，另派生救援杆',WK07f:'两工地各 4 批，另有架灯用料',WK09:'路灯 3 盏，席灯复用',RT01:'全局 1 只',RT05:'1 枚，库存 1 束',RT06:'1 只，4 个姿势',FE01:'两座设施共 1 张',FE02:'1 桌、6 凳、1 空位',FE03:'6 只，玩家用 RT01',FE04a:'按同时端菜人数复用，先试 3 只',FE04b:'最多 6 只'}
const single={EN06c:'top',EN07a:'front',WK02a:'front',WK07c:'front',FE04b:'front',FE01:'front'}
revise.FE04b='正侧图像素相同。正面单图留出细腰，俯视确认杯口，举杯不遮眉眼。'
const policy={WK03:'先校尺寸',FE01:'先校尺寸',PR05:'先改色',PR06:'先校尺寸',EN03:'先校尺寸',FE02:'先校尺寸',FE03:'先校尺寸',CH05:'首样已生成',PR03:'首样已生成'}
for(const o of [...characters,...objects]){
 const source=receipts.find(asset=>asset.id===o.id)
 o.submitted=!!source
 if(source)o.receipt={taskId:source.taskId,modelId:source.modelId,record:'../../SourceAssets/SampleA/Origins.json'}
 o.priority=priority[o.group]||'P0'
 o.instances=qty[o.id]|| (o.body?'1 人':o.batch==='E'?'可选':o.batch==='L'?'按现场铺设':'1 款')
 o.stage11=policy[o.id]||({L:'场景布局',R:'派生',E:'可选'}[o.batch]??'候选')
 if(o.body)continue
 const k=o.id
 o.fit=fit[k]||[o.w,o.d,o.h]
 if(revise[k])o.guidance=revise[k]
 if(deriv[k])o.deriveFrom=deriv[k]
 if(single[k]){o.modelInputs={image:o.images[single[k]]};o.mode=single[k]==='top'?'宽面单图':'正面单图'}
 if(['FE02','EN07b'].includes(k)){o.modelInputs={front:o.images.front,right:o.images.right};o.mode='正侧多图'}
}
Object.assign(rest,{WK08:'WK07d 派生救援长杆。按两端握点定长，WK07e 保留可攀边。救援者换目标时先松手。',RT04:'壁画复用物件轮廓，补上条纹杯、台灯与自然退水留下的湿边。按贡献组合，不能把自然退水记作另架高桥。',FE05:'沿用 WK09 的灯罩与光芯，三个席灯与两处桌光只照宴席，和三盏路灯分别计贡献。',EN05:'车辙、裂土、湿痕和洪水旧线贴地，短桩复用 WK07c。两次安全通过后保留痕迹。饼干碎屑复用 PR04a。'})
const encode=o=>JSON.stringify(o,null,2)+'\n'
fs.writeFileSync('Manifest.json',encode(data))
const list=[...characters,...objects]
const h=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const refs=list.flatMap(v=>Object.values(v.images||{image:v.source}))
assert.equal(refs.length,219)
const input=list.filter(v=>v.modelInputs)
const counts=Object.fromEntries(['A','B','C','E','R','L'].map(k=>[k,list.filter(x=>x.batch===k).length]))
const candidateViews=input.flatMap(o=>Object.values(o.modelInputs))
for(const v of input){
 const files=Object.values(v.modelInputs)
 assert.equal(new Set(files.map(h)).size,files.length,v.id)
 if(files.length>1)assert.ok(v.modelInputs.front&&v.modelInputs.right)
}
console.log(counts,input.length,Object.entries(Object.groupBy(input,x=>x.mode)).map(([k,v])=>[k,v.length]),'input files',candidateViews.length)


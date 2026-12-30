# 素材与许可

[返回项目](../README.md)

《神明的桌面 · 空碟》起于 Tripo Game Jam 的创作。设计、程序与视觉制作使用过 AI 辅助。RC60 程序化书房版沿用了本地制作版的童话书房与村庄规则，改用项目自有的程序化造型。可以只靠本仓库与 npm 依赖运行游戏。

## 素材来源

- **村民、桌面与书房**　人物和道具使用程序生成的几何体。墙面和部分纹理由 Canvas 绘制。主要代码见 [人物](../src/study/villagers.js)、[摆件](../src/study/keepsakes.js) 与 [书房](../src/study/room.js)。
- **三块木片**　[wood.mjs](../tools/wood.mjs) 用圆角长方体和 Three.js 的 GLTFExporter 生成 `public/assets/offcuts.glb`。安装时会自动生成，亦可[单独查看木片模型](../models/03-procedural/offcuts.glb)。
- **托起村民的手**　[hand.py](../tools/hand.py) 以胶囊形体构成掌心和手指，提取曲面并平滑，写入 [hand.b64](../src/study/hand.b64)。该文件只含顶点和四边形索引数据。运行游戏无需 Python。修改造型时可在项目根目录用 Python 3 执行 `python tools/hand.py`，然后重新构建并检查长按动作。
- **截图**　[首页图片](images/) 均由开源版渲染。用 [书房测试](../tests/tour.mjs) 复现。
- **制作版模型**　[模型索引](../models/)列出了 47 件 Tripo 资产的原始导出与游戏版。公开副本已移除任务编号。程序化书房版不加载这两组文件。RC76 的[素材表](../production/source/parts.json)列出了实际打包文件。

## 完整制作版

[制作工程](../production/)包括 47 件 Tripo 模型、程序生成的木片、参考图、Blender 文件、实机录像、6 个项目音频母带和 15 段游戏音频。音频来自本项目用 Sound 生成的原创录音和本地剪辑。详情见[声音设计](../production/Docs/11_AudioDesign.md)。[Three.js](../production/licenses/three.txt) 和 [esbuild](../production/licenses/esbuild.txt) 保留原声明。

## 模型与素材许可

根目录 MIT 许可适用于自有代码、文字说明和自有程序化内容。仓库中的 Tripo 模型、Blender 素材、参考图、声音、视频及其在 HTML 和 ZIP 中的副本均不适用该许可。仓库未对这些素材另行授予商用、修改或再分发许可。

[`models/01-runtime/`](../models/01-runtime/) 和 [`models/02-original/`](../models/02-original/) 下的 Tripo 模型及其派生文件不在仓库根目录的 MIT 许可范围内。项目未另行为这些文件授予使用或再分发许可。复用前请确认相应权利。

## 依赖

仓库的原创代码、说明和程序化内容按 [MIT](../LICENSE) 提供。Three.js 及其附加模块由 npm 安装，其 [MIT 声明](../public/licenses/three.txt) 随静态站点输出。其他依赖保留各自许可，具体版本见 [package-lock.json](../package-lock.json)。

贡献新资产时请一并说明作者、来源、生成步骤和许可，确认可以公开分发。避免提交个人账号数据、工具凭据或授权范围不清的导出文件。

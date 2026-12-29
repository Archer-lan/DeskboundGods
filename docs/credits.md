# 素材与许可

[返回项目](../README.md)

《神明的桌面 · 空碟》起于 Tripo Game Jam 的创作。设计、程序与视觉制作使用过 AI 辅助。开源版沿用了本地制作版的童话书房与村庄规则，改用项目自有的程序化造型。可以只靠本仓库与 npm 依赖运行游戏。

## 素材来源

- **村民、桌面与书房**　人物和道具使用程序生成的几何体。墙面和部分纹理由 Canvas 绘制。主要代码见 [人物](../src/study/villagers.js)、[摆件](../src/study/keepsakes.js) 与 [书房](../src/study/room.js)。
- **三块木片**　[wood.mjs](../tools/wood.mjs) 用圆角长方体和 Three.js 的 GLTFExporter 生成 `public/assets/offcuts.glb`。该文件在安装时生成，不需要额外下载。
- **托起村民的手**　[hand.py](../tools/hand.py) 以胶囊形体构成掌心和手指，提取曲面并平滑，写入 [hand.b64](../src/study/hand.b64)。该文件只含顶点和四边形索引数据。运行游戏无需 Python。修改造型时可在项目根目录用 Python 3 执行 `python tools/hand.py`，然后重新构建并检查长按动作。
- **截图**　[首页图片](images/) 均由开源版渲染。用 [书房测试](../tests/tour.mjs) 复现。
- **制作版差异**　另行制作的 Tripo 模型、原始参考图、配乐与录音未随仓库分发。本版运行时没有声音，也不会请求这些资源。

## 依赖

仓库的原创代码、说明和程序化内容按 [MIT](../LICENSE) 提供。Three.js 及其附加模块由 npm 安装，其 [MIT 声明](../public/licenses/three.txt) 随静态站点输出。其他依赖保留各自许可，具体版本见 [package-lock.json](../package-lock.json)。

贡献新资产时请一并说明作者、来源、生成步骤和许可，确认可以公开分发。避免提交个人账号数据、工具凭据或授权范围不清的导出文件。

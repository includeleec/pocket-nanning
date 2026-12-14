# 把南宁装进口袋 · Pocket Nanning

从青秀山的晨雾出发，看邕江落日、凤岭摩天轮亮灯，最后跟着游船回到亭子码头。这个项目把广西南宁的十处街景与地标做成了十段可以单独修改、播放和导出的微缩三维动画。

![十景成片截图，按播放顺序从左至右、从上至下排列](docs/ten-scenes.jpg)

每景 **15 秒**，竖屏 **1080 × 1920，30 帧/秒**。十景按顺序连起来是 **2 分 30 秒**的完整版，另有一版 **50 秒**的精剪。两版都有连续配乐和十个地点章节。仓库保存源码和制作素材，MP4 和单片压缩包由本地生成。

创作时使用 **GPT 6.3 Astra** 协助编写场景和镜头代码，参考 Pocket City 的微缩城市表现方式。Three.js 在浏览器里绘制建筑、人物和车辆，GSAP 控制时间轴，huashu-motion 逐帧渲染，Python 和 FFmpeg 负责配乐、剪辑与打包。**预览和导出现有场景无需模型 API 密钥。**

## 先看青秀山

以下命令以 macOS 终端为例。预览需要 Node.js 22 或更高版本、npm 和 Google Chrome。私有仓库需使用有访问权限的 GitHub 账号。已有本地源码时，直接进入项目根目录，跳过克隆步骤。

```bash
gh repo clone includeleec/pocket-nanning
cd pocket-nanning
```

只想看动画，运行这一条即可。首次使用 `npx` 会下载渲染工具。

```bash
npx --yes huashu-motion@0.6.1 studio qingxiu --lang zh --no-open
```

在 Chrome 中打开终端打印的本地地址，点击播放或拖动时间轴。按 `Ctrl+C` 停止服务。想看摩天轮亮灯，把 `qingxiu` 换成 `fengling`，拖到第 8 至 12 秒。

## 十景源码索引

每个目录的 `index.html` 是动画入口。修改模型、灯光或人物动作时，从右栏的脚本开始。时间为各景在完整版中的起点。

| 起点 | 场景 | 目录与入口 | 主要脚本 |
| --- | --- | --- | --- |
| 00:00 | 青秀山 · 龙象塔 | [qingxiu](qingxiu/index.html) | [山林与塔身](qingxiu/mountain.js) · [地形](qingxiu/assets/terrain.js) |
| 00:15 | 三街两巷 | [sanjie](sanjie/index.html) | [骑楼、早市与城隍庙](sanjie/market.js) |
| 00:30 | 南宁百货大楼 | [baihuo](baihuo/index.html) | [街区](baihuo/street.js) · [招牌](baihuo/signs.js) · [车流](baihuo/traffic.js) · [周边环境](baihuo/environment.js) |
| 00:45 | 南宁国际会展中心 | [nicec](nicec/index.html) | [朱槿花厅与广场](nicec/city.js) · [场地数据](nicec/assets/site.js) |
| 01:00 | 南宁万象城 | [mixc](mixc/index.html) | [商场与街景](mixc/mall.js) |
| 01:15 | 邕江与南宁大桥 | [bridge](bridge/index.html) | [桥梁与车流](bridge/bridge.js) · [落日](bridge/sunset.js) |
| 01:30 | 凤岭儿童公园摩天轮 | [fengling](fengling/index.html) | [公园与摩天轮](fengling/park.js) · [天空与镜头](fengling/film.js) |
| 01:45 | 建政路夜市 | [jianzheng](jianzheng/index.html) | [摊位](jianzheng/market.js) · [人物](jianzheng/cast.js) |
| 02:00 | 中山路夜市 | [zhongshan](zhongshan/index.html) | [门楼、长街与烧烤摊](zhongshan/market.js) |
| 02:15 | 亭子码头 | [tingzi](tingzi/index.html) | [码头、游船与倒影](tingzi/pier.js) |

`assets/` 存放字体、音频和部分场景数据，`vendor/` 存放浏览器运行库。单独复制某一景时请带上整个目录。十景合片还需要保留原有目录结构，公共配乐读取自 `qingxiu/assets/music/gentle-story.mp3`。

## 导出视频

### 1. 准备环境

除预览所需工具外，导出还需要 Python 3.12、FFmpeg 和 ffprobe。使用 Homebrew 的 Mac 可用 `brew install python@3.12 ffmpeg` 补齐缺少的工具。合片脚本用 `fcntl` 控制渲染并发，原生 Windows 的 Python 不提供这个模块。

在仓库根目录创建独立环境。渲染工具也装在 `.venv/` 下，无需全局安装或预先配置 AI 助手。

```bash
python3.12 -m venv .venv
. .venv/bin/activate
python -m pip install numpy Pillow
npm install --prefix .venv/motion --no-audit --no-fund huashu-motion@0.6.1
export OM_FILM="$PWD/.venv/motion/node_modules/.bin/huashu-motion"
"$OM_FILM" doctor
```

以后每次打开新终端，回到仓库根目录，只需恢复环境和渲染器路径。

```bash
. .venv/bin/activate
export OM_FILM="$PWD/.venv/motion/node_modules/.bin/huashu-motion"
```

### 2. 导出一景

先生成合片和单片需要的配乐，再渲染选定场景。下面以青秀山为例。

```bash
python collection/assemble.py sound
python collection/assemble.py render qingxiu
```

最终有声单片在 `collection/单片/01-青秀山.mp4`。场景目录下的 `out/` 存放渲染器直接输出的版本。青秀山和会展中心的单片使用各自的 `assets/sound.wav`，其余八景截取完整版配乐中的对应部分，分别加上淡入淡出。

### 3. 一次导出十景、两版合集和压缩包

下列命令可以从空的输出目录开始运行。若已按上一步导出青秀山，可从循环列表里去掉 `qingxiu`。任一步失败时，括号内的任务会停止，避免用不完整的素材继续合片。

```bash
(
  set -e
  python collection/assemble.py sound
  for scene in qingxiu sanjie baihuo nicec mixc bridge fengling jianzheng zhongshan tingzi; do
    python collection/assemble.py render "$scene"
  done
  python collection/assemble.py full
  python collection/assemble.py short
  python collection/bundle.py
)
```

| 生成位置 | 内容 |
| --- | --- |
| `collection/单片/` | 十支带编号的独立有声 MP4 |
| `collection/把南宁装进口袋·完整版.mp4` | 150 秒，保留每景完整镜头 |
| `collection/把南宁装进口袋·精剪版.mp4` | 50 秒，选取各景片段，部分镜头加速 |
| `collection/十景预览.jpg` | 从十支单片中各抽取一帧拼成的预览图 |
| `collection/把南宁装进口袋-十支单片.zip` | 经解码和压缩包完整性检查的十支单片 |

合片需要 `collection/work/` 中的无声视频和配乐，以及 `collection/单片/` 中的成片。重剪前请保留这两个目录。再次运行会覆盖同名输出，需留旧版时请先备份。

## 修改后怎样快速检查

- **改画面或镜头**　以青秀山为例，`index.html` 中的 `keys` 依次记录时间、取景宽度、水平角、俯仰角和瞄准高度。修改后可先检查第 9.31 秒白鸟飞过塔身的画面，再决定是否重渲染。

  ```bash
  "$OM_FILM" still qingxiu --at 9.31
  ```

- **只改了一景**　已有十景输出时，重新运行该景的 `render`，再运行 `full`、`short` 和 `bundle.py` 即可。若只想换一版剪辑，运行对应的合片命令即可。
- **只改精剪节奏**　查看[分镜表](把南宁装进口袋-分镜.md)和[合片脚本](collection/assemble.py)。`SCENES` 每行依次是目录名、章节名、精剪起点和成片秒数。`SHORT_SPEED` 控制播放倍速。各段成片时长之和须为 50 秒，且起点加上成片时长乘以倍速不能超过原片的 15 秒。调整后运行 `python collection/assemble.py short`。
- **渲染时内存紧张**　运行 `export FILM_WORKERS=2` 后重试。默认每景使用 4 个浏览器工作进程。
- **合片提示找不到文件**　缺少 `150.wav` 或 `50.wav` 时重新运行 `sound`。缺少 `collection/work/<场景名>.mp4` 时重新渲染对应场景。如果还保留着原始渲染文件，也可以跳过渲染，直接重新封装。例如，青秀山原片名为 `qingxiu-v1.mp4` 时，运行 `python collection/assemble.py package qingxiu qingxiu/out/qingxiu-v1.mp4`。请按 `out/` 中的实际文件名调整命令。

## 素材来源与使用范围

- 街区和建筑布局参考 [OpenStreetMap](https://www.openstreetmap.org/copyright)（© OpenStreetMap contributors，ODbL），青秀山地形参考 Terrarium / AWS Open Data。建筑比例、店铺位置和人流经过艺术化处理，中山路采用老夜市风貌。
- 配乐《Gentle Story》来自 huashu-motion 曲库。各场景的字体和运行库随附许可，参见[字体说明](qingxiu/assets/fonts/LICENSES.md)、[Three.js 许可](qingxiu/vendor/THREE-LICENSE.txt)和 [GSAP 许可](qingxiu/vendor/GSAP-LICENSE.html)。
- Pocket City 工具采用 PolyForm Noncommercial 1.0.0 许可。如用于商业项目，请先核对工具、音乐、字体和品牌素材各自的授权范围。对外发布时请保留地图数据署名。

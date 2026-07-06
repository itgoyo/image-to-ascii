# Image to ASCII

将任意图片转为 ASCII 字符画的在线工具，复刻自 [imagetoascii.app](https://imagetoascii.app/) 的 CRT 终端风格界面与核心功能。所有转换在浏览器本地完成，无需注册。

![Image to ASCII 预览](./docs/preview.png)

## 功能

- **上传转换** — 支持 JPG / PNG / WebP，拖拽或点击上传，即时预览
- **AI 生成** — 输入文字描述，自动生成图片并转为 ASCII
- **四种字符集** — Standard / Detailed / Blocks / Minimal
- **实时调节** — Detail 密度、Invert 反色、Color 彩色输出
- **导出** — 下载 PNG 或复制纯文本
- **落地页** — Hero 对比滑块、ASCII 数字雨、Boot 启动动画、用例跑马灯等完整 UI

## 环境要求

- Node.js 18+
- npm 9+

## 快速开始

```bash
# 克隆后进入项目
cd image-to-ascii

# 安装依赖
npm install

# 本地开发（默认 http://localhost:5173）
npm run dev

# 生产构建
npm run build

# 预览构建结果
npm run preview
```

## 使用说明

### 上传图片

1. 打开页面，滚动到 **Image to ASCII** 工具区，或点击顶部 **open tool**
2. 默认在 **Upload image** 标签
3. 将图片拖入虚线框，或点击选择文件
4. 上传后自动转换，下方出现预览与控件

### AI 生成

1. 切换到 **Generate with AI**
2. 在文本框描述想要的画面（建议高对比、主体清晰、背景简单）
3. 选择比例：Square 1:1 / Landscape 16:9 / Portrait 9:16
4. 点击 **Generate image**，生成完成后自动转为 ASCII

> AI 生成需联网，调用 Pollinations 公开 API；上传图片的转换过程不离开本机。

### 调节参数

| 控件 | 说明 |
|------|------|
| **Detail** | 字符网格密度，越大细节越多（60–260） |
| **Charset** | 字符集风格 |
| **Invert** | 反转明暗映射，适合深色/浅色底图 |
| **Color** | 开启后保留原图颜色；关闭为单色磷光绿 |

### 导出结果

- **Download PNG** — 下载当前预览 Canvas 为 PNG
- **Copy as text** — 复制纯 ASCII 文本，可直接粘贴到 README、终端、聊天等

### 页面交互

- **Hero 对比滑块** — 拖动中间圆钮或点击左右区域，对比 Before / After
- **标题打字机** — `{Art}` / `{Characters}` 等词循环切换
- **数字雨彩蛋** — 在页面任意非输入区域输入 `matrix`，背景数字雨会增强
- **Boot 动画** — 首次访问显示终端启动序列（同一会话仅一次，可点击或按键跳过）

## 项目结构

```
image-to-ascii/
├── docs/
│   └── preview.png          # README 宣传图
├── public/                  # 静态资源
├── src/
│   ├── components/
│   │   ├── AsciiTool.tsx    # 转换工具主界面
│   │   └── BootOverlay.tsx  # 启动动画
│   ├── hooks/               # 对比滑块、数字雨、跑马灯等
│   ├── lib/
│   │   └── asciiEngine.ts   # ASCII 转换引擎
│   ├── styles/
│   │   ├── landing.css      # 落地页设计系统
│   │   └── tool.css         # 工具区样式
│   └── App.tsx              # 页面整体布局
├── index.html
└── package.json
```

## 技术栈

- **React 19** + **TypeScript**
- **Vite 8** — 开发与构建
- **Canvas API** — 像素采样与 ASCII 渲染
- 设计系统复刻源站磷光 CRT 终端风格（扫描线、暗角、导轨、状态栏）

## 隐私说明

- 本地上传的图片仅在浏览器内处理，**不会上传到服务器**
- AI 生成会将文字 prompt 发送至第三方图像 API
- 落地页部分展示图片引用 `imagetoascii.app` CDN；字体 Geist Pixel 同源加载

## 部署

构建产物在 `dist/`，可部署到任意静态托管：

```bash
npm run build
# 将 dist/ 目录上传至 Vercel / Netlify / GitHub Pages 等
```

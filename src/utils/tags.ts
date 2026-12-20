// 标签页面描述。键名与实际 frontmatter 中的标签大小写严格一致（全站标签均为小写，
// 包括 c++/node.js/vue.js/tcp/ip 等）。未列出的标签由 getTagDescription 返回通用文案。
const TAG_SLUGS: Record<string, string> = {
  "c++": "cpp",
  "c#": "csharp",
  React: "react",
  TypeScript: "typescript",
  CSS: "css",
  工程化: "engineering",
  数据可视化: "visualization",
  性能优化: "performance",
  测试: "testing",
  组件库: "ui",
};

const TAG_DESCRIPTIONS: Record<string, string> = {
  android: "Android 开发与系统适配实践",
  arcgis: "ArcGIS 与地理信息服务集成",
  bash: "Bash 脚本与命令行自动化",
  "c++": "C++ 系统编程与嵌入式实践",
  chrome: "Chrome 浏览器与扩展使用技巧",
  docker: "Docker 镜像构建与容器化部署",
  ecmascript: "ECMAScript 语言特性与标准",
  elasticsearch: "Elasticsearch 搜索与分析引擎",
  elementui: "Element UI 组件库使用经验",
  eureka: "Eureka 服务注册与发现",
  git: "Git 版本控制与规范化提交",
  html: "HTML 结构与语义化标记",
  image: "图片处理、优化与图床方案",
  java: "Java 应用开发与跨语言实践",
  javascript: "JavaScript 语言、框架与工程实践",
  jenkins: "Jenkins 持续集成与自动化流水线",
  linux: "Linux 命令、系统管理与调优",
  mapbox: "Mapbox 地图定制与比例尺控制",
  mavlink: "MAVLink 无人机通信协议解析",
  mongodb: "MongoDB 副本集、建模与运维",
  mysql: "MySQL 主从复制、备份与高可用",
  nginx: "Nginx 反向代理与静态资源托管",
  "node.js": "Node.js 服务端开发与脚本工具",
  react: "React 组件设计与状态管理",
  rust: "Rust 语言、系统编程与性能实践",
  "tcp/ip": "TCP/IP 网络协议与主机配置",
  typora: "Typora 写作与图床整合",
  ubuntu: "Ubuntu 系统安装、配置与桌面环境",
  "view design": "View Design 组件库使用经验",
  vim: "Vim 编辑器配置与高效编辑",
  vite: "Vite 构建工具与插件开发",
  vscode: "VS Code 编辑器配置与效率技巧",
  "vue.js": "Vue.js 框架与 Nuxt 生态实践",
  vuejs: "Vue.js 组件与路由实践",
  wasm: "WebAssembly 编译与跨语言运行",
  websocket: "WebSocket 实时通信与握手机制",
  windows: "Windows 系统问题排查与使用技巧",
  个人开发: "个人项目、自建服务与效率工具",
  中间件: "消息队列与中间件部署实践",
  人工智能: "AI 工具与智能化开发实践",
  前端: "前端框架、工程化与界面开发",
  单片机: "单片机与嵌入式设备开发",
  后端: "服务端架构、接口与数据存储",
  大数据: "数据处理与分析相关实践",
  学习方法: "技术学习路径与效率方法",
  安全: "应用安全、镜像加固与权限控制",
  安卓: "安卓设备与移动端适配技巧",
  容器: "容器技术与镜像优化",
  嵌入式硬件: "嵌入式硬件与外设驱动开发",
  开发语言: "多语言编程特性与对比",
  性能优化: "性能剖析、缓存与资源优化",
  数据库: "数据库设计、复制与运维",
  数码相机: "影像设备与拍摄参数实践",
  服务器: "服务器部署、管理与故障排查",
  物联网: "物联网设备接入与通信",
  缓存: "缓存策略与瓦片缓存工具",
  编辑器: "编辑器配置与开发效率",
  腾讯云: "腾讯云服务与镜像部署",
  自动化: "自动化脚本与运维流程",
  运维: "系统运维、监控与自动化",
  音视频: "音视频处理与流媒体下载",
};

export function tagToSlug(tag: string): string {
  const mapped = TAG_SLUGS[tag];
  if (Object.hasOwn(TAG_SLUGS, tag)) return mapped;
  return (
    tag
      .trim()
      .toLowerCase()
      .replace(/\./g, "-")
      .replace(/\s+/g, "-")
      .replace(/[^\p{Letter}\p{Number}-]+/gu, "")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "tag"
  );
}

export function getTagDescription(tag: string): string {
  return TAG_DESCRIPTIONS[tag] ?? "相关的实践与思考";
}

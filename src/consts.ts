export const SITE_TITLE = "朝阳的码农札记";
export const SITE_TAGLINE = "全栈开发者的技术分享与经验总结";
export const SITE_DESCRIPTION =
  "这是一个专注于全栈开发、Web技术、云原生和DevOps的技术博客。在这里，我分享实用的编程技巧、项目经验和技术见解，帮助开发者解决实际问题，提升编程技能。欢迎加入我的学习社区！";
export const SITE_KEYWORDS = [
  "全栈开发",
  "Web开发",
  "React",
  "Node.js",
  "云原生",
  "DevOps",
  "技术博客",
  "编程学习",
  "最佳实践",
];
export const SITE_URL = "https://blog.sunrise1024.top";
export const API_BASE = (import.meta.env.PUBLIC_API_BASE || "https://api.sunrise1024.top/api/v1").replace(/\/+$/, "");
export const SITE_OG_IMAGE = "/og-cover.png";
export const SITE_FAVICON = "/favicon.ico";
export const SITE_AUTHOR = {
  name: "朝阳",
  handle: "zhuzhongqian",
  role: "全栈开发工程师 & 代码农夫",
  location: "北京, 中国",
  email: "3266420686@qq.com",
  github: "https://github.com/Sunrisies",
  avatar: "/images/default-avatar.webp",
};
export const SITE_ICP = {
  number: "豫ICP备2025154392号-1",
  url: "https://beian.miit.gov.cn/",
};

// 站点构建（打包）时间：每次构建时生成，用于标记站点发布时间，不是文章发布时间
export const BUILD_TIME = new Date();
const buildTimeParts = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
}).formatToParts(BUILD_TIME);
const buildTimePart = (type: string) => buildTimeParts.find((part) => part.type === type)?.value ?? "";
export const BUILD_TIME_TEXT = `${buildTimePart("year")}-${buildTimePart("month")}-${buildTimePart("day")} ${buildTimePart("hour")}:${buildTimePart("minute")}`;

const TAG_SLUGS: Record<string, string> = {
  "c++": "cpp",
  "c#": "csharp",
  "C++": "cpp",
  "C#": "csharp",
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
  React: "组件设计、Hooks 与渲染实践",
  TypeScript: "类型系统、声明文件与工程配置",
  CSS: "Tailwind、布局与动效",
  工程化: "pnpm、构建与发布",
  数据可视化: "Cesium 与地图缓存",
  性能优化: "加载、缓存与渲染性能",
  测试: "Vitest 与覆盖率实践",
  组件库: "API 设计与文档",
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

# 前端说明

该目录为 4DPocket 的前端项目，基于以下技术栈构建：

- React
- TypeScript
- Vite

前端主要负责：

- 页面路由与整体交互
- 知识条目、笔记、收藏夹等页面展示
- 搜索、过滤和详情查看
- 设置页、令牌管理和 MCP 接入说明界面

---

## 本地开发

在 `frontend/` 目录下执行：

```bash
pnpm install
pnpm dev
```

默认开发地址：

```text
http://localhost:5173
```

如果后端也在本地启动，通常会配合：

```text
http://localhost:4040
```

---

## 常用命令

```bash
pnpm dev
pnpm build
pnpm preview
```

说明：

- `pnpm dev`：启动开发环境
- `pnpm build`：构建生产包
- `pnpm preview`：本地预览构建结果

如果项目定义了额外脚本，也可以根据 `package.json` 中的内容执行。

---

## 体积控制

前端主包使用 `size-limit` 进行体积跟踪，配置文件为 `.size-limit.json`。

当前预算如下：

| 构建产物 | 限制（gzip） | 当前参考值（brotli） |
|---|---|---|
| `dist/assets/index-*.js` | 78 KB | 约 58 KB |
| `dist/assets/index-*.css` | 16 KB | 约 11 KB |

检查方式：

```bash
pnpm build
pnpm size
pnpm size:why
```

如果改动导致主包明显变大，建议优先优化代码拆分、按需加载和依赖引入；确实需要提高预算时，再同步修改 `.size-limit.json`。

---

## 代码规范

项目使用 ESLint 进行代码检查。

如果你后续准备把这个前端继续产品化，建议逐步加强以下能力：

- TypeScript 类型感知规则
- React 专项 lint 规则
- 更严格的构建前检查

可选增强方向：

- `tseslint.configs.recommendedTypeChecked`
- `tseslint.configs.strictTypeChecked`
- `tseslint.configs.stylisticTypeChecked`
- `eslint-plugin-react-x`
- `eslint-plugin-react-dom`

---

## React 编译器

当前模板默认没有启用 React Compiler，主要是为了避免影响开发和构建性能。

如果后续确实需要，可以再按官方文档补充接入：

- <https://react.dev/learn/react-compiler/installation>

---

## 开发建议

- 修改接口调用时，优先同步检查 `src/api/` 与相关 hooks
- 修改页面结构时，尽量保持组件职责清晰，避免页面组件过度膨胀
- 改动搜索、设置、认证相关页面时，建议连同状态管理和 API 封装一起核对
- 发版前至少执行一次 `pnpm build`

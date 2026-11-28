# ADR 0002：仓库与 APP 目录结构

- 状态：已采纳（2026-11-28）

## 决定

```
app/                    # Expo（SDK 58）+ TypeScript strict
  src/app/              # Expo Router 路由，每个文件是一个页面
  src/domain/           # 跨模块类型与纯逻辑（接口，改动需 Claude 复核）
  src/features/<area>/  # 按功能分：cars、capture、viewer、poster、patterns
  src/render/           # 渲染与材质核心（Claude 负责）
services/reconstruct/   # Python 3.12 + FastAPI 重建服务
assets/cars/<id>/       # 车型包
assets/patterns/        # 拉花图案
docs/interfaces/        # 跨模块接口约定
docs/decisions/         # ADR
```

- 路由：`/`（首页）→ `/cars`（选车）→ `/capture/[carId]`（拍照）→ `/reconstruct/[jobId]`（建模进度）→ `/viewer/[jobId]`（3D 浏览）→ `/poster/[jobId]`（海报）。
- 依赖一律用 `npx expo install <pkg>` 安装，保证与 SDK 版本匹配。
- 导入 `src/` 下模块用 `@/` 别名，如 `import { nextView } from '@/domain/capture'`。
- 功能模块之间不直接互相导入，只通过 `src/domain/` 共享。

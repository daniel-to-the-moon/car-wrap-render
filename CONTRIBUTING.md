# 开发规则

> 适用于 morita、Claude 和云端 GPT（Codex）。目标是 **全程自动化**：除合并与发布外，所有环节都由 CI、Claude（主脑 + 复杂任务）和 Codex（接单 + 评审）自动完成。

角色分工见 [docs/roles.md](docs/roles.md)，里程碑见 [docs/roadmap.md](docs/roadmap.md)，技术栈见 [docs/tech-stack.md](docs/tech-stack.md)。

## 1. 分支

- `main`：始终可发布，受保护，**禁止直接推送**，只能通过 PR 合并。
- 功能分支：`<类型>/<简述>`，如 `feat/capture-outline`、`fix/render-fps`。Claude 使用系统分配的 `claude/...` 分支，Codex 使用 `codex/...` 分支。
- 一个 Issue → 一个分支 → 一个 PR，PR 尽量 ≤ 400 行改动。
- 合并方式：**Squash merge**，合并后删除分支。

## 2. 提交信息

采用 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/)：

```
<类型>(<范围>): <简述>
```

- 类型：`feat` `fix` `perf` `refactor` `test` `docs` `build` `ci` `chore`
- 范围：`app` `capture` `render` `material` `poster` `reconstruct` `assets` `ci`
- 示例：`feat(capture): 四视图轮廓叠加与对齐提示`
- 简述可用中文，正文说明“为什么改”。

## 3. Pull Request

- 使用 PR 模板（`.github/pull_request_template.md`），写清改了什么、怎么验证。
- 涉及界面或渲染的 PR **必须附截图或录屏**（CI 自动生成的真机/模拟器截图即可）。
- 合并条件（全部满足）：
  1. CI 全绿（lint、类型检查、单元测试、e2e、构建）
  2. Codex 自动代码评审无未解决的阻断问题
  3. 涉及接口变更或核心模块（重建、渲染）的 PR，Claude 架构复核通过
  4. morita 点击合并
- 禁止为了让 CI 变绿而跳过、禁用或删除测试。

## 4. 代码风格

- **TypeScript**：`strict` 模式；ESLint + Prettier，CI 强制检查。
- **Python**：ruff（lint + format）+ mypy。
- 命名：组件 `PascalCase`，函数/变量 `camelCase`，文件 `kebab-case`；Python 遵循 PEP 8。
- 不提交密钥：所有密钥走 CI Secrets / EAS Secrets；`.env.example` 列出变量名。
- 3D 资源：glTF/GLB，单车型模型 ≤ 5 MB，贴图 ≤ 2048px；大文件用 Git LFS。

## 5. 测试

| 层级 | 工具 | 要求 |
| --- | --- | --- |
| 单元测试 | Jest（APP）、pytest（服务） | 新逻辑必须带测试；核心模块覆盖率 ≥ 70% |
| 组件测试 | React Native Testing Library | 关键页面交互 |
| 端到端 | Maestro | 选车 → 拍照（注入样例照片）→ 建模 → 浏览 → 海报 全流程 |
| 视觉回归 | Maestro 截图 + 对比 | 渲染与海报页面截图差异超阈值需人工确认 |
| 重建质量 | 固定样例照片集 + IoU 指标 | 轮廓 IoU 不得低于基线 |
| 性能 | 帧率/耗时基线 | 帧率或建模耗时退化 > 10% 视为失败 |

## 6. CI/CD（GitHub Actions）

- **每个 PR**：lint → 类型检查 → 单元测试 → e2e（模拟器）→ 截图上传到 PR → Codex 自动代码评审。
- **合并到 `main`**：EAS 构建预览版，自动发到 TestFlight / Google Play 内部测试。
- **发布**：打 `vX.Y.Z` 标签触发正式构建；**提交商店审核需 morita 批准**（GitHub Environment 审批）。
- 版本号遵循语义化版本；`CHANGELOG.md` 由提交信息自动生成。

## 7. 文档

- 跨模块接口（如重建服务的输入输出、模型格式）先在 `docs/interfaces/` 写清再实现。
- 重要技术决定记录在 `docs/decisions/`（ADR，一事一文件）。

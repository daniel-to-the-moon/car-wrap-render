# AGENTS.md

给 Codex 和其他 AI 代理的仓库说明。完整规则见 [CONTRIBUTING.md](CONTRIBUTING.md)、[docs/roles.md](docs/roles.md)。

## 结构

见 [docs/decisions/0002-app-structure.md](docs/decisions/0002-app-structure.md)。APP 相关说明另见 [app/AGENTS.md](app/AGENTS.md)。

## 本地检查（与 CI 一致，提 PR 前必须全部通过）

```bash
# APP
cd app && npm ci && npm run lint && npm run typecheck && npm test

# 重建服务
cd services/reconstruct && pip install -e '.[dev]' && ruff check . && ruff format --check . && mypy src tests && pytest
```

## 规则

- 一个 Issue 一个 PR，PR 描述写 `Closes #<编号>`，使用 PR 模板。
- 提交信息用 Conventional Commits，范围见 CONTRIBUTING.md。
- 不改 `app/src/domain/`、`docs/interfaces/`、`app/src/render/` 和 CI 配置，除非 Issue 明确要求；需要改接口时在 Issue 里说明，由 Claude 处理。
- 依赖用 `npx expo install` 安装；不加付费服务；不提交密钥。
- 禁止跳过或删除测试让 CI 变绿。

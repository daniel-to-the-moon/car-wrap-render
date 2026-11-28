# car-wrap-render · 移动 APP 拉花实时渲染

一款在手机上实时预览汽车拉花（车身贴膜 / 改色）效果的移动应用。

## 核心流程

1. **选择车型**：用户从车型库中选择自己的车。
2. **四视图拍照引导**：手机依次显示该车型 4 个视图（如正前、正后、左侧、右侧）的轮廓线，用户对准轮廓给车拍照。
3. **建模**：完成 4 张照片后，APP 生成车辆 3D 模型。
4. **拉花浏览**：建模成功后，用户可自由旋转模型，实时查看拉花效果，并切换哑光、亮光等材质。
5. **一键海报**：一键生成杂志风格的分析海报，便于分享。

## 状态

MVP 开发中（阶段一）。技术栈提案见 [docs/tech-stack.md](docs/tech-stack.md)。

## 目录

- `app/`：Expo + TypeScript 移动端
- `services/reconstruct/`：Python 重建服务
- `assets/`：车型包与拉花图案
- `docs/interfaces/`：跨模块接口约定；`docs/decisions/`：架构决策（ADR）

## 文档

- [开发规则](CONTRIBUTING.md)
- [角色分工](docs/roles.md)
- [上线目标与里程碑](docs/roadmap.md)
- [技术栈提案](docs/tech-stack.md)

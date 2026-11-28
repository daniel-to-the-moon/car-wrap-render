# 接口约定：车型包（Car Model Pack）

> 负责人：Claude。修改本文件或 `app/src/domain/types.ts` 中的 `CarModel` 属于接口变更，需要 Claude 架构复核。

每个车型是 `assets/cars/<id>/` 下的一个目录，APP 与重建服务共用同一份。

```
assets/cars/<id>/
├── manifest.json        # 内容符合 CarModel 类型
├── mesh.glb             # 模板网格
├── thumbnail.png        # 选车列表封面，512×512
└── outlines/
    ├── front.svg
    ├── left.svg
    ├── rear.svg
    └── right.svg
```

## manifest.json

字段与 `app/src/domain/types.ts` 的 `CarModel` 一致，所有路径相对车型包目录。`id` 用 kebab-case，如 `toyota-camry-2024`。

## 坐标系与相机

- 车辆坐标系：单位米，原点在车身底面中心；x 向右，y 向上，**-z 为车头方向**（glTF 约定）。
- `outlines.<view>.camera` 是模板相机：拍照引导以它为目标视角，重建以它为初始位姿。
- 四个视角的相机默认位于车辆中心水平面上方 1.2 m，距离按 `fovYDeg = 50` 时车身占画面高度约 60% 计算。

## 轮廓 SVG

- `viewBox="0 0 1000 1000"`，竖屏居中、等比缩放显示在相机预览上。
- 只含 `<path>`，`stroke` 不写死（由 APP 着色），`fill="none"`。
- 轮廓 = 模板网格在模板相机下的投影外轮廓 + 主要特征线（车窗、轮毂）。

## mesh.glb

- glTF 2.0 二进制，≤ 5 MB，≤ 50k 三角面。
- 车身网格名为 `body`，材质槽名为 `body`，带 **UV0**，UV0 无重叠——拉花贴图直接贴在 UV0 上。
- 车窗 `glass`、轮胎 `tire`、轮毂 `rim`、灯 `light` 作为独立网格，不参与拉花。

## 版权

每个车型的来源与授权写入 `assets/LICENSES.md`。只使用自建、CC0 或已授权模型。

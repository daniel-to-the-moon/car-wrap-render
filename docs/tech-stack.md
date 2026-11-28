# 技术栈提案

> 状态：**提案，默认采用**。若 morita 无异议，MVP 将按此栈开工。

## 推荐方案

| 层 | 选型 | 理由 |
| --- | --- | --- |
| 移动端框架 | **React Native + Expo（TypeScript）** | 一套代码出 iOS/Android；EAS 云构建无需本地 Xcode/Android Studio，最适合全自动化 CI/CD |
| 3D 渲染 | **three.js（react-three-fiber）+ expo-gl** | 成熟的 PBR 材质：`MeshPhysicalMaterial` 的 roughness / metalness / clearcoat 可直接表达哑光、亮光、金属、珠光 |
| 相机与轮廓引导 | `react-native-vision-camera` + SVG 轮廓叠加 | 高帧率预览，可接入帧处理做对齐提示 |
| 海报生成 | `@shopify/react-native-skia` 离屏绘制 | 客户端合成，排版可控，无服务器成本 |
| 重建服务 | **Python + FastAPI + OpenCV / PyTorch**，容器化部署 | 位姿估计、分割、纹理投影生态最成熟 |
| 车辆分割 | SAM 系列或轻量分割模型 | 从照片中抠出车身 |
| 模型格式 | glTF 2.0（`.glb`） | three.js 原生支持，体积小 |
| 存储 | 对象存储（如阿里云 OSS / Cloudflare R2） | 照片临时存放、模型分发 |
| 部署 | 容器化服务（如阿里云函数计算 GPU / Fly.io / Cloud Run） | 按调用计费，空闲成本低 |
| 监控 | Sentry（崩溃 + 性能） | 免费额度够 Beta |

## 备选方案与取舍

| 方案 | 优点 | 缺点 | 结论 |
| --- | --- | --- | --- |
| Flutter + Filament（thermion） | 渲染性能好，Filament 是一流 PBR 引擎 | Flutter 3D 生态较新，绑定维护风险高 | 作为渲染性能不达标时的 Plan B |
| 原生 Swift（SceneKit/RealityKit）+ Kotlin（Filament） | 性能最好，可用 ARKit/ARCore | 两套代码，工作量翻倍 | 不推荐单人项目 |
| Unity as a Library | 渲染和材质编辑最强 | 包体大、构建复杂、CI 难自动化、授权费 | 不推荐 MVP |
| 纯端侧重建 | 无服务器成本、隐私好 | 中端机算力不足，模型更新难 | 二期视性能再评估 |

## 风险与验证

1. **expo-gl 帧率**：第 1 周做性能探针（中端机渲染 5 万面车模 + 4 种材质），低于 30 FPS 则切 Plan B。
2. **重建效果**：第 1–2 周用 1 款车型做离线原型，验证“模板 + 4 照片对齐”效果后再接入 APP。
3. **车型模型版权**：只用自建、CC0 或已采购授权的模型，来源记录在 `assets/LICENSES.md`。

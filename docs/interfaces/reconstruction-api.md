# 接口约定：重建服务 API v1

> 负责人：Claude。实现见 `services/reconstruct/`，APP 侧类型见 `app/src/domain/types.ts`（`ReconstructionJob`）。

所有响应字段使用 camelCase。

## POST /v1/jobs

`multipart/form-data`：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `carModelId` | string | 车型包 id |
| `front` `left` `rear` `right` | file | JPEG / PNG / HEIC，长边建议 ≤ 2048 px（APP 上传前压缩） |

返回 `202` 与 Job：

```json
{ "jobId": "…", "status": "queued", "progress": 0 }
```

错误：缺少视角 `422`；非图片 `415`；车型不存在时 Job 进入 `failed`，`errorCode = CAR_NOT_FOUND`。

## GET /v1/jobs/{jobId}

返回 Job。APP 每 1 秒轮询一次，超过 120 秒视为超时。

```json
{
  "jobId": "…",
  "status": "succeeded",
  "progress": 1,
  "resultUrl": "https://…/result.glb"
}
```

失败示例：

```json
{
  "jobId": "…",
  "status": "failed",
  "progress": 0.4,
  "errorCode": "POSE_ESTIMATION_FAILED",
  "retakeViews": ["left"]
}
```

| errorCode | 含义 | APP 行为 |
| --- | --- | --- |
| `CAR_NOT_FOUND` | 车型包不存在 | 返回选车页 |
| `POSE_ESTIMATION_FAILED` | 照片与模板对不上 | 重拍 `retakeViews` |
| `PHOTO_TOO_DARK` / `PHOTO_BLURRY` | 照片质量不足 | 重拍 `retakeViews` |
| `INTERNAL` | 服务端错误 | 提示稍后重试 |

## 结果 result.glb

与车型包 `mesh.glb` 网格结构相同（同名网格、同一 UV0），区别是：

- 位姿/形变已按照片微调；
- `body` 材质的 baseColor 贴图换成从照片投影得到的车身颜色贴图（2048×2048）。

APP 在 `body` 上叠加拉花贴图和 `MATERIAL_PRESETS` 材质参数渲染。

## 隐私

照片处理后 24 小时内删除；结果 glb 保留 30 天。

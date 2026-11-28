/**
 * 跨模块共享的领域类型。修改这里属于接口变更，需要 Claude 架构复核。
 * 对应文档：docs/interfaces/car-model-pack.md、docs/interfaces/reconstruction-api.md
 */

/** 四视图拍照顺序固定为 front → left → rear → right（绕车一周）。 */
export const VIEW_ANGLES = ['front', 'left', 'rear', 'right'] as const;
export type ViewAngle = (typeof VIEW_ANGLES)[number];

export type BodyType = 'sedan' | 'suv' | 'hatchback';

/** 模板相机：拍照引导时希望用户站的位置，也是重建时的初始位姿。 */
export interface TemplateCamera {
  /** 相机位置，单位米，车辆坐标系：x 向右，y 向上，-z 为车头方向。 */
  position: [number, number, number];
  /** 相机看向的点。 */
  target: [number, number, number];
  /** 竖直方向视场角，单位度。 */
  fovYDeg: number;
}

export interface ViewOutline {
  view: ViewAngle;
  /** 相对车型包根目录的 SVG 路径，viewBox 固定为 0 0 1000 1000，竖屏居中显示。 */
  svg: string;
  camera: TemplateCamera;
}

/** 车型包清单 manifest.json 的内容。 */
export interface CarModel {
  id: string;
  brand: string;
  name: string;
  year: number;
  bodyType: BodyType;
  /** 相对车型包根目录的 .glb 模板网格路径，网格含 body 材质槽与 UV0。 */
  mesh: string;
  /** 车身尺寸，单位米：[长, 宽, 高]。 */
  dimensions: [number, number, number];
  outlines: Record<ViewAngle, ViewOutline>;
  /** 封面图，选车列表使用。 */
  thumbnail: string;
}

export interface CapturedPhoto {
  view: ViewAngle;
  /** 本地文件 URI。 */
  uri: string;
  width: number;
  height: number;
  /** 拍摄时对齐提示给出的轮廓匹配分数 0–1，仅作参考。 */
  alignmentScore?: number;
}

export interface CaptureSet {
  carModelId: string;
  photos: Partial<Record<ViewAngle, CapturedPhoto>>;
}

export type MaterialFinish = 'gloss' | 'matte';

export interface WrapPattern {
  id: string;
  name: string;
  /** 贴在车身 UV0 上的图案贴图路径（PNG，≤ 2048px，可带透明通道）。 */
  texture: string;
  /** 缩略图路径。 */
  thumbnail: string;
  /** 主色，十六进制，用于海报配色分析。 */
  palette: string[];
  license: string;
}

export type ReconstructionStatus = 'queued' | 'processing' | 'succeeded' | 'failed';

export interface ReconstructionJob {
  jobId: string;
  status: ReconstructionStatus;
  /** 0–1 */
  progress: number;
  /** 成功时：重建结果 .glb 的下载地址。 */
  resultUrl?: string;
  /** 失败时：机器可读错误码，见 docs/interfaces/reconstruction-api.md。 */
  errorCode?: ReconstructionErrorCode;
  /** 失败时需要重拍的视角。 */
  retakeViews?: ViewAngle[];
}

export type ReconstructionErrorCode =
  'CAR_NOT_FOUND' | 'POSE_ESTIMATION_FAILED' | 'PHOTO_TOO_DARK' | 'PHOTO_BLURRY' | 'INTERNAL';

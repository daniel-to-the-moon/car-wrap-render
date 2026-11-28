import type { MaterialFinish } from './types';

/**
 * PBR 参数，与 three.js MeshPhysicalMaterial 字段一一对应。
 * 渲染核心（Claude 负责）读取这里；UI 只按 MaterialFinish 切换。
 */
export interface PbrParams {
  roughness: number;
  metalness: number;
  clearcoat: number;
  clearcoatRoughness: number;
}

export const MATERIAL_PRESETS: Record<MaterialFinish, PbrParams> = {
  // 亮光：低粗糙度底漆 + 满清漆层，模拟亮面贴膜的高光反射。
  gloss: { roughness: 0.25, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.03 },
  // 哑光：高粗糙度、无清漆，高光被打散。
  matte: { roughness: 0.85, metalness: 0.0, clearcoat: 0.0, clearcoatRoughness: 0.0 },
};

export const MATERIAL_LABELS: Record<MaterialFinish, string> = {
  gloss: '亮光',
  matte: '哑光',
};

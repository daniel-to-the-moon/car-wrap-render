import type { ComponentType } from 'react';

import type { CapturedPhoto } from '@/domain/types';

export interface CaptureCamera {
  available: boolean;
  permissionMessage?: string;
  requestPermission?: () => Promise<boolean>;
  ready?: boolean;
  Preview: ComponentType;
  takePhoto: () => Promise<Omit<CapturedPhoto, 'view'>>;
}

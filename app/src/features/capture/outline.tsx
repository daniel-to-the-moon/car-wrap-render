import type { Asset } from 'expo-asset';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, SvgUri } from 'react-native-svg';

import type { ViewAngle } from '@/domain/types';

const genericOutlines: Record<ViewAngle, string> = {
  front:
    'M160 630 L160 520 Q170 475 215 465 L275 325 Q295 285 355 280 L645 280 Q705 285 725 325 L785 465 Q830 475 840 520 L840 630 L785 680 L725 680 L710 640 L290 640 L275 680 L215 680 Z M215 465 L785 465 M270 500 L370 520 M630 520 L730 500',
  left: 'M104 615 L104 520 L178 465 L302 438 L416 322 L647 322 L769 435 L864 466 L915 526 L915 615 L846 615 A69 69 0 0 0 708 615 L329 615 A69 69 0 0 0 191 615 Z M316 437 L435 340 L626 340 L737 437 Z',
  rear: 'M170 620 L170 515 Q190 473 220 460 L285 330 Q310 287 370 282 L630 282 Q690 287 715 330 L780 460 Q810 473 830 515 L830 620 L795 674 L730 674 L707 630 L293 630 L270 674 L205 674 Z M220 460 L780 460 M200 515 L315 515 M685 515 L800 515',
  right:
    'M896 615 L896 520 L822 465 L698 438 L584 322 L353 322 L231 435 L136 466 L85 526 L85 615 L154 615 A69 69 0 0 1 292 615 L671 615 A69 69 0 0 1 809 615 Z M684 437 L565 340 L374 340 L263 437 Z',
};

export function VehicleOutline({ view, source }: { view: ViewAngle; source?: string | Asset }) {
  const [localUri, setLocalUri] = useState<string>();
  const uri = typeof source === 'string' ? source : localUri;

  useEffect(() => {
    if (!source || typeof source === 'string') return;
    let active = true;
    void source.downloadAsync().then(
      (asset) => {
        if (active) setLocalUri(asset.localUri ?? asset.uri);
      },
      () => {
        // Keep the generic guide available if a pack's asset cannot be loaded.
      },
    );
    return () => {
      active = false;
    };
  }, [source]);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { justifyContent: 'center' }]}>
      {uri ? (
        <SvgUri
          width="100%"
          height="100%"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMidYMid meet"
          stroke="white"
          strokeWidth={3}
          uri={uri}
          fallback={<FallbackOutline view={view} />}
        />
      ) : (
        <FallbackOutline view={view} />
      )}
    </View>
  );
}

function FallbackOutline({ view }: { view: ViewAngle }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet">
      <Path d={genericOutlines[view]} fill="none" stroke="#fff" strokeWidth={3} />
    </Svg>
  );
}

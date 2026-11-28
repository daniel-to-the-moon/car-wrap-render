"""Preflight checks for decoded photos."""

import cv2
import numpy as np
from numpy.typing import NDArray

from reconstruct.models import ErrorCode

DARK_THRESHOLD = 40
BLUR_THRESHOLD = 60
BLUR_LONG_EDGE = 1024


def check_photo(image: NDArray[np.uint8]) -> ErrorCode | None:
    """Check a decoded 8-bit grayscale, BGR, or BGRA photo."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY) if image.ndim == 3 else image
    if gray.mean() < DARK_THRESHOLD:
        return ErrorCode.PHOTO_TOO_DARK

    height, width = gray.shape
    long_edge = max(height, width)
    if long_edge != BLUR_LONG_EDGE:
        scale = BLUR_LONG_EDGE / long_edge
        size = (max(1, round(width * scale)), max(1, round(height * scale)))
        interpolation = cv2.INTER_AREA if scale < 1 else cv2.INTER_LINEAR
        gray = cv2.resize(gray, size, interpolation=interpolation)

    if cv2.Laplacian(gray, cv2.CV_64F).var() < BLUR_THRESHOLD:
        return ErrorCode.PHOTO_BLURRY
    return None

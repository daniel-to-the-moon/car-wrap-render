"""Photo quality checks use deterministic, generated images."""

import cv2
import numpy as np
from numpy.typing import NDArray

from reconstruct import quality
from reconstruct.models import ErrorCode
from reconstruct.quality import check_photo


def stripes(low: int, high: int, *, width: int = 1024, height: int = 128) -> NDArray[np.uint8]:
    row = np.where((np.arange(width) // 8) % 2 == 0, low, high).astype(np.uint8)
    return np.tile(row, (height, 1))


def test_accepts_sharp_color_photo() -> None:
    image = cv2.cvtColor(stripes(100, 200), cv2.COLOR_GRAY2BGR).astype(np.uint8, copy=False)
    assert check_photo(image) is None


def test_rejects_dark_photo_before_blur() -> None:
    dark = np.full((128, 1024), 39, dtype=np.uint8)
    assert check_photo(dark) is ErrorCode.PHOTO_TOO_DARK


def test_accepts_brightness_at_threshold() -> None:
    assert check_photo(stripes(15, 65)) is None


def test_uses_bgr_luminance() -> None:
    image = np.zeros((128, 1024, 3), dtype=np.uint8)
    image[:, :, 0] = 255
    assert check_photo(image) is ErrorCode.PHOTO_TOO_DARK


def test_rejects_blurry_photo() -> None:
    image = cv2.GaussianBlur(stripes(100, 200), (31, 31), 8).astype(np.uint8, copy=False)
    assert check_photo(image) is ErrorCode.PHOTO_BLURRY


def test_checks_blur_at_normalized_size() -> None:
    image = np.repeat(np.repeat(stripes(100, 116), 2, axis=0), 2, axis=1)
    assert cv2.Laplacian(image, cv2.CV_64F).var() < quality.BLUR_THRESHOLD
    assert check_photo(image) is None


def test_accepts_variance_at_threshold() -> None:
    image = np.full((128, 1024), 100, dtype=np.uint8)
    # Each isolated 8-level pulse contributes 6 * 8**2 to the squared response.
    pulse_columns = 4 + 6 * np.arange(160)
    image[:, pulse_columns] = 108
    assert float(cv2.Laplacian(image, cv2.CV_64F).var()) == 60.0
    assert check_photo(image) is None

    image[:, pulse_columns[-1]] = 100
    assert check_photo(image) is ErrorCode.PHOTO_BLURRY

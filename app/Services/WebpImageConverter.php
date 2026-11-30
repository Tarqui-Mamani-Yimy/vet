<?php

namespace App\Services;

use GdImage;
use Illuminate\Http\UploadedFile;
use RuntimeException;

/**
 * Converts uploaded images to WebP with GD: applies EXIF orientation, scales the
 * longest side down to a maximum and drops all metadata (EXIF, GPS) on re-encode.
 */
class WebpImageConverter
{
    public const MAX_DIMENSION = 1600;

    public const QUALITY = 80;

    /**
     * @return array{contents: string, width: int, height: int}
     */
    public function convert(UploadedFile $file): array
    {
        $image = @imagecreatefromstring((string) file_get_contents($file->getRealPath()));
        if (! $image instanceof GdImage) {
            throw new RuntimeException('The uploaded file is not a readable image.');
        }

        $image = $this->scaleDown($this->applyExifOrientation($image, $file));
        imagepalettetotruecolor($image);
        imagealphablending($image, false);
        imagesavealpha($image, true);

        ob_start();
        imagewebp($image, null, self::QUALITY);
        $contents = (string) ob_get_clean();

        return ['contents' => $contents, 'width' => imagesx($image), 'height' => imagesy($image)];
    }

    private function applyExifOrientation(GdImage $image, UploadedFile $file): GdImage
    {
        if ($file->getMimeType() !== 'image/jpeg' || ! function_exists('exif_read_data')) {
            return $image;
        }

        $orientation = (int) (@exif_read_data($file->getRealPath())['Orientation'] ?? 1);
        $rotated = match ($orientation) {
            3 => imagerotate($image, 180, 0),
            6 => imagerotate($image, -90, 0),
            8 => imagerotate($image, 90, 0),
            default => $image,
        };

        return $rotated instanceof GdImage ? $rotated : $image;
    }

    private function scaleDown(GdImage $image): GdImage
    {
        $width = imagesx($image);
        $height = imagesy($image);
        $longestSide = max($width, $height);
        if ($longestSide <= self::MAX_DIMENSION) {
            return $image;
        }

        $ratio = self::MAX_DIMENSION / $longestSide;
        $scaled = imagescale($image, (int) round($width * $ratio), (int) round($height * $ratio));

        return $scaled instanceof GdImage ? $scaled : $image;
    }
}

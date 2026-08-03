import type { CSSProperties } from "react";
import { IMAGES, type ImageKey, type ImageVariant } from "@/assets/images";

/**
 * The single way images are rendered on this site.
 *
 * Everything it does exists because of a specific problem in the build it
 * replaces, where images were Lovable CDN pointers that 404d outside Lovable and
 * were rendered as bare <img> tags with no dimensions, no srcset and, in two
 * cases, empty alt text on photographs of beneficiaries:
 *
 *   - AVIF then WebP then the original format. The browser takes the first it
 *     understands, so nobody is served a 729KB PNG for a 150px logo.
 *   - srcset and sizes, so a phone downloads a phone-sized file. Variants come
 *     from the manifest, which only lists widths that were actually generated, so
 *     srcset can never advertise an upscaled fake.
 *   - width and height always present, taken from the real intrinsic dimensions,
 *     so every image reserves its own space. This page is over twelve thousand
 *     pixels tall and cumulative layout shift is otherwise guaranteed.
 *   - alt is REQUIRED by the type. It defaults to the editorial text in
 *     alt-text.ts, and passing alt="" is possible but has to be deliberate,
 *     because the same photograph can be content in one place and decoration in
 *     another.
 */

function srcset(variants: ImageVariant[]): string {
  return variants.map((v) => `${v.src} ${v.w}w`).join(", ");
}

export type ImgProps = {
  /** Key into the generated manifest. */
  image: ImageKey;
  /**
   * Overrides the editorial alt text. Pass "" only where the image is genuinely
   * decorative, which means a reader who cannot see it loses nothing because the
   * meaning is already carried by adjacent text.
   */
  alt?: string;
  /**
   * The `sizes` attribute. Without it the browser assumes 100vw and over-downloads
   * on every image that is not full width, so it is worth being accurate.
   */
  sizes?: string;
  /**
   * True for the one or two images above the fold. Sets eager loading and high
   * fetch priority, and must NOT be used for anything below the fold: marking
   * everything as priority is the same as marking nothing.
   */
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
  /** For art direction on a cropped container, e.g. "center 32%". */
  objectPosition?: string;
  /** Rendered dimensions, when they differ from the intrinsic aspect. */
  width?: number;
  height?: number;
};

export function Img({
  image,
  alt,
  sizes = "100vw",
  priority = false,
  className,
  style,
  objectPosition,
  width,
  height,
}: ImgProps) {
  const asset = IMAGES[image];
  const fallback = asset.fallback;
  // Largest generated variant, as the src a browser without srcset support gets.
  const widest = fallback[fallback.length - 1];

  return (
    <picture>
      <source type="image/avif" srcSet={srcset(asset.avif)} sizes={sizes} />
      <source type="image/webp" srcSet={srcset(asset.webp)} sizes={sizes} />
      <img
        src={widest.src}
        srcSet={srcset(fallback)}
        sizes={sizes}
        alt={alt ?? asset.alt}
        width={width ?? asset.width}
        height={height ?? asset.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={className}
        style={objectPosition ? { ...style, objectPosition } : style}
      />
    </picture>
  );
}

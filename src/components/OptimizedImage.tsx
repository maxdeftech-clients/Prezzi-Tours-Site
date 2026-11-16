import { useState, type ImgHTMLAttributes } from "react";
import imageManifest from "../data/imageManifest.json";
type ImageEntry = {
  width: number;
  height: number;
  variants: { width: number; src: string }[];
};
const manifest = imageManifest as Record<string, ImageEntry>;
export function OptimizedImage({
  src,
  srcSet,
  sizes,
  loading = "lazy",
  decoding = "async",
  width,
  height,
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState<string>();
  const entry =
    typeof src === "string" && failed !== src ? manifest[src] : undefined;
  const fallback =
    entry?.variants.find((v) => v.width >= 1280) || entry?.variants.at(-1);
  const small =
    typeof props.className === "string" &&
    /logo|flag|island-mark/.test(props.className);
  return (
    <img
      {...props}
      src={fallback?.src || src}
      srcSet={
        srcSet ||
        (entry
          ? entry.variants.map((v) => `${v.src} ${v.width}w`).join(", ")
          : undefined)
      }
      sizes={
        sizes ||
        (entry
          ? small
            ? "160px"
            : typeof width === "number"
              ? `${width}px`
              : "(max-width: 640px) 92vw, (max-width: 1024px) 50vw, 600px"
          : undefined)
      }
      width={width || entry?.width}
      height={height || entry?.height}
      loading={loading}
      decoding={decoding}
      onError={(event) => {
        setFailed(typeof src === "string" ? src : undefined);
        props.onError?.(event);
      }}
    />
  );
}

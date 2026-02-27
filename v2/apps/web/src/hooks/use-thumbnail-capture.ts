"use client";

import { useRef, useCallback, useEffect } from "react";
import { toPng } from "html-to-image";
import { createLogger } from "@ztris/shared";

const log = createLogger("web:build-canvas");

interface UseThumbnailCaptureParams {
  onSaveThumb: (dataUrl: string) => void;
}

export function useThumbnailCapture({ onSaveThumb }: UseThumbnailCaptureParams) {
  const captureRef = useRef<HTMLDivElement>(null);

  const captureThumb = useCallback(async () => {
    const elem = captureRef.current;
    if (!elem) return;
    try {
      const dataUrl = await toPng(elem, {
        quality: 0.7,
        width: elem.offsetWidth,
        height: elem.offsetHeight,
        backgroundColor: "#f8fafc",
      });
      const img = new Image();
      img.src = dataUrl;
      await new Promise<void>((resolve) => { img.onload = () => resolve(); });
      const canvas = document.createElement("canvas");
      canvas.width = img.height;
      canvas.height = img.width;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((3 * Math.PI) / 2);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);
        onSaveThumb(canvas.toDataURL("image/png", 0.7));
      } else {
        onSaveThumb(dataUrl);
      }
    } catch (err) {
      log.error("Thumbnail capture failed", err);
    }
  }, [onSaveThumb]);

  useEffect(() => {
    return () => { captureThumb(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { captureRef, captureThumb };
}

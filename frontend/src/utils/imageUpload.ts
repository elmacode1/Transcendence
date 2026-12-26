function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("IMAGE_READ_FAILED"));
      }
    };
    reader.onerror = () => reject(new Error("IMAGE_READ_FAILED"));
    reader.readAsDataURL(file);
  });
}

export function downscaleImageToDataUrl(
  file: File,
  maxWidth = 960,
  quality = 0.8,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const sourceWidth = image.naturalWidth;
      const sourceHeight = image.naturalHeight;
      if (sourceWidth <= 0 || sourceHeight <= 0) {
        reject(new Error("IMAGE_INVALID_DIMENSIONS"));
        return;
      }

      const scale = sourceWidth > maxWidth ? maxWidth / sourceWidth : 1;
      const targetWidth = Math.max(1, Math.round(sourceWidth * scale));
      const targetHeight = Math.max(1, Math.round(sourceHeight * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const context = canvas.getContext("2d");
      if (!context) {
        void readFileAsDataUrl(file).then(resolve, reject);
        return;
      }

      // Fill background before JPEG export so transparent PNGs do not turn black.
      context.fillStyle = "#181715";
      context.fillRect(0, 0, targetWidth, targetHeight);
      context.drawImage(image, 0, 0, targetWidth, targetHeight);

      try {
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(dataUrl);
      } catch {
        void readFileAsDataUrl(file).then(resolve, reject);
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("IMAGE_DECODE_FAILED"));
    };

    image.src = objectUrl;
  });
}

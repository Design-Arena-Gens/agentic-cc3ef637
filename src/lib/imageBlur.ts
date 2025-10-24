export async function blurFacesInImage(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = async (e) => {
      img.onload = async () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(img, 0, 0);

          // Try to detect faces
          let faces: Array<{ x: number; y: number; width: number; height: number }> = [];

          try {
            // Try native FaceDetector API first
            if ('FaceDetector' in window) {
              const faceDetector = new (window as any).FaceDetector();
              const detectedFaces = await faceDetector.detect(img);
              faces = detectedFaces.map((face: any) => {
                const box = face.boundingBox;
                return {
                  x: box.x,
                  y: box.y,
                  width: box.width,
                  height: box.height,
                };
              });
            } else {
              // Fallback: Try to load BlazeFace
              const tf = await import('@tensorflow/tfjs');
              const blazeface = await import('@tensorflow-models/blazeface');
              const model = await blazeface.load();
              const predictions = await model.estimateFaces(img, false);

              faces = predictions.map((pred: any) => {
                const start = pred.topLeft as [number, number];
                const end = pred.bottomRight as [number, number];
                return {
                  x: start[0],
                  y: start[1],
                  width: end[0] - start[0],
                  height: end[1] - start[1],
                };
              });
            }
          } catch (err) {
            console.warn('Face detection failed, skipping blur:', err);
          }

          // Apply blur to detected faces
          for (const face of faces) {
            const padding = 20;
            const x = Math.max(0, face.x - padding);
            const y = Math.max(0, face.y - padding);
            const width = Math.min(canvas.width - x, face.width + padding * 2);
            const height = Math.min(canvas.height - y, face.height + padding * 2);

            const imageData = ctx.getImageData(x, y, width, height);
            const blurred = applyGaussianBlur(imageData, 20);
            ctx.putImageData(blurred, x, y);
          }

          canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Failed to create blob'));
          }, file.type);
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = reject;
      img.src = e.target?.result as string;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function applyGaussianBlur(imageData: ImageData, radius: number): ImageData {
  const { width, height, data } = imageData;
  const output = new ImageData(width, height);

  // Simple box blur approximation
  const boxSize = Math.ceil(radius / 3);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0, g = 0, b = 0, a = 0, count = 0;

      for (let dy = -boxSize; dy <= boxSize; dy++) {
        for (let dx = -boxSize; dx <= boxSize; dx++) {
          const nx = x + dx;
          const ny = y + dy;

          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            const idx = (ny * width + nx) * 4;
            r += data[idx];
            g += data[idx + 1];
            b += data[idx + 2];
            a += data[idx + 3];
            count++;
          }
        }
      }

      const idx = (y * width + x) * 4;
      output.data[idx] = r / count;
      output.data[idx + 1] = g / count;
      output.data[idx + 2] = b / count;
      output.data[idx + 3] = a / count;
    }
  }

  return output;
}

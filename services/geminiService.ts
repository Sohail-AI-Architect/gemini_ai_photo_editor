import type { ImageFile } from '../types';

export async function editImageWithGemini(prompt: string, image: ImageFile): Promise<string> {
  if (image.file.size > 3 * 1024 * 1024) throw new Error('Choose an image up to 3 MiB.');
  const bytes = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('Could not read the image.'));
    reader.readAsDataURL(image.file);
  });
  const result = await fetch('/api/edit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, data: bytes, mimeType: image.file.type }),
  });
  if (!result.ok) throw new Error('Image editing unavailable. Check your image and retry later.');
  return (await result.json()).image;
}

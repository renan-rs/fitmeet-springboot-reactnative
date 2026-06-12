import { IMAGE_BASE_URL } from '../api/api';

export function resolveImageUrl(imageField: string | null | undefined): string | null {
  if (!imageField) return null;
  if (imageField.startsWith('http')) {
    return imageField.replace('localhost', '10.0.2.2');
  }
  return `${IMAGE_BASE_URL}${imageField}`;
}

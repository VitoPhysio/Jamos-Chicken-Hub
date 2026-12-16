import breast from '@/assets/chicken-breast-drawing.webp';
import liver from '@/assets/chicken-liver-drawing.webp';
import drumsticks from '@/assets/drumsticks-drawing.webp';
import gizzards from '@/assets/gizzards-drawing.webp';
import broiler from '@/assets/whole-broiler-drawing.webp';
import local from '@/assets/whole-local-drawing.webp';
import kuroiler from '@/assets/kuroiler-chicken.webp';
import wings from '@/assets/wings-pack-drawing.webp';

const illustrations: Record<string, string> = {
  'chicken-breast': breast,
  'chicken-liver': liver,
  drumsticks,
  gizzards,
  'whole-broiler': broiler,
  'whole-local': local,
  'whole-kuroiler': kuroiler,
  'kuroiler-meat': kuroiler,
  'wings-pack': wings,
};

// Replace initial stock photography only; owner-provided images remain untouched.
export function productImages(product: { slug: string; images: string[] }): string[] {
  const illustration = illustrations[product.slug];
  if (!illustration) return product.images;
  if (!product.images.length) return [illustration];
  return product.images.map(image => image.startsWith('https://images.unsplash.com/') ? illustration : image);
}

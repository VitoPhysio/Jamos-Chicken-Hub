import breast from '@/assets/chicken-breast-drawing.webp.asset.json';
import liver from '@/assets/chicken-liver-drawing.webp.asset.json';
import drumsticks from '@/assets/drumsticks-drawing.webp.asset.json';
import gizzards from '@/assets/gizzards-drawing.webp.asset.json';
import broiler from '@/assets/whole-broiler-drawing.webp.asset.json';
import local from '@/assets/whole-local-drawing.webp.asset.json';
import wings from '@/assets/wings-pack-drawing.webp.asset.json';

const illustrations: Record<string, string> = {
  'chicken-breast': breast.url,
  'chicken-liver': liver.url,
  drumsticks: drumsticks.url,
  gizzards: gizzards.url,
  'whole-broiler': broiler.url,
  'whole-local': local.url,
  'wings-pack': wings.url,
};

// Replace initial stock photography only; owner-provided images remain untouched.
export function productImages(product: { slug: string; images: string[] }): string[] {
  const illustration = illustrations[product.slug];
  if (!illustration) return product.images;
  if (!product.images.length) return [illustration];
  return product.images.map(image => image.startsWith('https://images.unsplash.com/') ? illustration : image);
}
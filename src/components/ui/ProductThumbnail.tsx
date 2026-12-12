import { useMemo } from 'react';
import { Maximize2 } from 'lucide-react';
import type { InspectPreset, ProductCategory, ZoneId } from '../../config/showroomConfig';
import { getProductPreviewMeta } from '../../utils/productThumbnailRenderer';

interface ProductThumbnailProps {
  productId?: string;
  zoneId?: ZoneId;
  inspectPreset?: InspectPreset;
  imageUrl?: string;
  alt: string;
  categoryLabel: ProductCategory;
  onClick?: () => void;
  className?: string;
  minimal?: boolean;
}

export function ProductThumbnail({
  productId,
  zoneId,
  inspectPreset,
  imageUrl,
  alt,
  categoryLabel,
  onClick,
  className = 'h-48 w-full',
  minimal = false,
}: ProductThumbnailProps) {
  const preview = useMemo(
    () =>
      getProductPreviewMeta({
        productId,
        zoneId,
        category: categoryLabel,
        inspectPreset,
      }),
    [productId, zoneId, categoryLabel, inspectPreset]
  );

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`group relative overflow-hidden rounded-xl border border-[#133329]/12 ${
        minimal ? 'bg-[#f8f6f2]' : 'bg-[#e8dfd0]'
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {imageUrl || preview.imageUrl ? (
        <img
          src={imageUrl || preview.imageUrl}
          alt={alt}
          loading="lazy"
          style={{
            objectPosition: imageUrl
              ? '50% 50%'
              : preview.objectPosition ?? '50% 50%',
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      ) : (
        <div
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
          style={{
            background:
              preview.swatchGradient ??
              'linear-gradient(135deg, #f3ede2 0%, #dfd2bd 100%)',
          }}
        />
      )}

      {!minimal && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
      )}

      {!minimal && (
        <span className="pointer-events-none absolute bottom-2 left-2.5 rounded-full border border-white/15 bg-black/55 px-2.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-[#f6f1e9] backdrop-blur-sm">
          {preview.badgeLabel}
        </span>
      )}

      {onClick && (
        <span
          className={`pointer-events-none absolute bottom-2.5 right-2.5 items-center gap-1 rounded-full border border-[#d4b475]/45 bg-[#133329]/90 px-2.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-[#f6f1e9] shadow-sm backdrop-blur-sm transition ${
            minimal
              ? 'hidden opacity-0 group-hover:opacity-100 sm:inline-flex'
              : 'inline-flex group-hover:border-[#d4b475] group-hover:bg-[#133329]'
          }`}
        >
          <Maximize2 className="h-2.5 w-2.5 text-[#d4b475]" />
          View
        </span>
      )}
    </div>
  );
}

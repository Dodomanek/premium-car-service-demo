import React from 'react';

interface ResponsiveImageProps {
    src: string;
    alt: string;
    className?: string;
    sizes?: string;
    loading?: 'lazy' | 'eager';
    fetchPriority?: 'high' | 'low' | 'auto';
    width?: number;
    height?: number;
    maxOptimizedSize?: 320 | 640 | 1024 | 1920;
}

/**
 * ResponsiveImage Component
 */
export const ResponsiveImage: React.FC<ResponsiveImageProps> = ({
    src,
    alt,
    className = '',
    sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
    loading = 'lazy',
    fetchPriority = 'auto',
    width,
    height,
    maxOptimizedSize = 640, // Default to a safe size that most images have
}) => {
    const isExternal = src.startsWith('http') || src.startsWith('//');

    if (isExternal) {
        return (
            <img
                src={src}
                alt={alt}
                className={className}
                loading={loading}
                fetchPriority={fetchPriority}
                decoding="async"
                width={width}
                height={height}
            />
        );
    }

    // Parse the image path
    const getImagePath = (src: string) => {
        const parts = src.split('/');
        const fileName = parts[parts.length - 1];
        const baseName = fileName.replace(/\.(jpg|jpeg|png)$/i, '');
        const dir = parts.slice(0, -1).join('/');
        return { baseName, dir };
    };

    const { baseName, dir } = getImagePath(src);
    // Ensure the path correctly points to the /optimized directory at the root
    const optimizedDir = `/optimized${dir.startsWith('/') ? '' : '/'}${dir}`;

    // Filter responsive sizes based on maxOptimizedSize
    const allSizes = [320, 640, 1024, 1920];
    const responsiveSizes = allSizes.filter(s => s <= maxOptimizedSize);

    // Generate srcset for WebP
    // Include the original path as a high-res fallback if possible
    const webpSrcset = [
        ...responsiveSizes.map(size => `${optimizedDir}/${baseName}-${size}w.webp ${size}w`),
        `${optimizedDir}/${baseName}.webp 2000w` // Fallback high-res
    ].join(', ');

    // Generate srcset for JPEG fallback
    const jpegSrcset = [
        ...responsiveSizes.map(size => `${optimizedDir}/${baseName}-${size}w.jpg ${size}w`),
        `${optimizedDir}/${baseName}.jpg 2000w` // Fallback high-res
    ].join(', ');

    // Fallback image (640w JPEG)
    const fallbackSrc = `${optimizedDir}/${baseName}-640w.jpg`;

    return (
        <picture>
            <source
                srcSet={webpSrcset}
                type="image/webp"
                sizes={sizes}
            />
            <source
                srcSet={jpegSrcset}
                type="image/jpeg"
                sizes={sizes}
            />
            <img
                src={fallbackSrc}
                alt={alt}
                className={className}
                loading={loading}
                fetchPriority={fetchPriority}
                decoding="async"
                width={width}
                height={height}
            />
        </picture>
    );
};

/**
 * SimpleResponsiveImage Component
 * 
 * For images that don't need full responsive treatment,
 * just WebP conversion with JPEG fallback.
 */
export const SimpleResponsiveImage: React.FC<ResponsiveImageProps> = ({
    src,
    alt,
    className = '',
    loading = 'lazy',
    fetchPriority = 'auto',
    width,
    height,
}) => {
    const isExternal = src.startsWith('http') || src.startsWith('//');

    if (isExternal) {
        return (
            <img
                src={src}
                alt={alt}
                className={className}
                loading={loading}
                fetchPriority={fetchPriority}
                decoding="async"
                width={width}
                height={height}
            />
        );
    }

    // Parse path to get optimized versions
    const parts = src.split('/');
    const fileName = parts[parts.length - 1];
    const baseName = fileName.replace(/\.(jpg|jpeg|png)$/i, '');
    const dir = parts.slice(0, -1).join('/');
    const optimizedDir = `/optimized${dir.startsWith('/') ? '' : '/'}${dir}`;

    const webpSrc = `${optimizedDir}/${baseName}.webp`;
    const jpgSrc = `${optimizedDir}/${baseName}.jpg`;

    return (
        <picture>
            <source srcSet={webpSrc} type="image/webp" />
            <img
                src={jpgSrc} // Fallback to optimized jpg
                alt={alt}
                className={className}
                loading={loading}
                fetchPriority={fetchPriority}
                decoding="async"
                width={width}
                height={height}
                onError={(e) => {
                    // Final fallback to original src if optimized fails
                    const target = e.target as HTMLImageElement;
                    if (target.src !== src) {
                        target.src = src;
                    }
                }}
            />
        </picture>
    );
};

/**
 * OptimizedImage Component
 * 
 * Smart component that automatically chooses between responsive
 * or simple image based on context.
 * 
 * Usage:
 * <OptimizedImage
 *   src="/images/reality/workshop_reality_1.jpg"
 *   alt="Workshop"
 *   responsive={true}
 *   className="w-full h-auto"
 * />
 */
interface OptimizedImageProps extends ResponsiveImageProps {
    responsive?: boolean;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
    responsive = true,
    ...props
}) => {
    if (responsive) {
        return <ResponsiveImage {...props} />;
    }
    return <SimpleResponsiveImage {...props} />;
};

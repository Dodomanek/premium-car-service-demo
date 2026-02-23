#!/usr/bin/env node

/**
 * Image Optimization Script
 * 
 * This script optimizes images by:
 * 1. Converting JPEG/PNG to WebP
 * 2. Generating responsive image sizes (320w, 640w, 1024w, 1920w)
 * 3. Compressing images to 85% quality
 * 
 * Usage: node scripts/optimize-images.js
 */

import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';
import { glob } from 'glob';

// Configuration
const CONFIG = {
    inputDir: 'public',
    outputDir: 'public/optimized',
    sizes: [320, 640, 1024, 1920], // Responsive breakpoints
    quality: 85,
    formats: ['webp', 'jpg'], // Generate both WebP and JPEG fallback
    extensions: ['.jpg', '.jpeg', '.png'],
};

// Color codes for console output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    red: '\x1b[31m',
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

async function ensureDir(dir) {
    try {
        await fs.access(dir);
    } catch {
        await fs.mkdir(dir, { recursive: true });
    }
}

async function getImageFiles() {
    const pattern = `${CONFIG.inputDir}/**/*.{jpg,jpeg,png,JPG,JPEG,PNG}`;
    return glob(pattern, { ignore: ['**/node_modules/**', '**/optimized/**'] });
}

async function getImageInfo(filePath) {
    const metadata = await sharp(filePath).metadata();
    const stats = await fs.stat(filePath);
    return {
        width: metadata.width,
        height: metadata.height,
        format: metadata.format,
        size: stats.size,
    };
}

async function optimizeImage(inputPath) {
    const info = await getImageInfo(inputPath);
    const relativePath = path.relative(CONFIG.inputDir, inputPath);
    const parsedPath = path.parse(relativePath);
    const outputDir = path.join(CONFIG.outputDir, parsedPath.dir);

    await ensureDir(outputDir);

    let totalSaved = 0;
    const outputs = [];

    log(`\n📸 Processing: ${relativePath}`, 'blue');
    log(`   Original: ${info.width}x${info.height} (${(info.size / 1024).toFixed(1)} KB)`, 'yellow');

    // Generate responsive sizes
    for (const width of CONFIG.sizes) {
        // Skip if original is smaller than target size
        if (info.width < width) continue;

        for (const format of CONFIG.formats) {
            const outputFileName = `${parsedPath.name}-${width}w.${format}`;
            const outputPath = path.join(outputDir, outputFileName);

            try {
                const pipeline = sharp(inputPath).resize(width, null, {
                    withoutEnlargement: true,
                    fit: 'inside',
                });

                if (format === 'webp') {
                    await pipeline.webp({ quality: CONFIG.quality }).toFile(outputPath);
                } else {
                    await pipeline.jpeg({ quality: CONFIG.quality, mozjpeg: true }).toFile(outputPath);
                }

                const outputStats = await fs.stat(outputPath);
                const saved = info.size - outputStats.size;
                totalSaved += saved;

                outputs.push({
                    path: outputPath,
                    size: outputStats.size,
                    width,
                    format,
                });

                log(`   ✓ ${width}w ${format.toUpperCase()}: ${(outputStats.size / 1024).toFixed(1)} KB`, 'green');
            } catch (error) {
                log(`   ✗ Failed to create ${width}w ${format}: ${error.message}`, 'red');
            }
        }
    }

    // Also create a full-size optimized version
    for (const format of CONFIG.formats) {
        const outputFileName = `${parsedPath.name}.${format}`;
        const outputPath = path.join(outputDir, outputFileName);

        try {
            const pipeline = sharp(inputPath);

            if (format === 'webp') {
                await pipeline.webp({ quality: CONFIG.quality }).toFile(outputPath);
            } else {
                await pipeline.jpeg({ quality: CONFIG.quality, mozjpeg: true }).toFile(outputPath);
            }

            const outputStats = await fs.stat(outputPath);
            const saved = info.size - outputStats.size;
            totalSaved += saved;

            outputs.push({
                path: outputPath,
                size: outputStats.size,
                width: info.width,
                format,
            });

            log(`   ✓ Full size ${format.toUpperCase()}: ${(outputStats.size / 1024).toFixed(1)} KB`, 'green');
        } catch (error) {
            log(`   ✗ Failed to create full size ${format}: ${error.message}`, 'red');
        }
    }

    log(`   💾 Total saved: ${(totalSaved / 1024).toFixed(1)} KB`, 'bright');

    return {
        input: inputPath,
        outputs,
        originalSize: info.size,
        totalSaved,
    };
}

async function generatePictureElement(imagePath, alt, className = '') {
    const parsedPath = path.parse(imagePath);
    const baseName = parsedPath.name;
    const dir = parsedPath.dir.replace('public/', '/');

    const sizes = CONFIG.sizes.filter(size => size <= 1920); // Reasonable max

    const webpSrcset = sizes.map(w => `/optimized${dir}/${baseName}-${w}w.webp ${w}w`).join(', ');
    const jpgSrcset = sizes.map(w => `/optimized${dir}/${baseName}-${w}w.jpg ${w}w`).join(', ');

    return `<picture>
  <source
    srcset="${webpSrcset}"
    type="image/webp"
    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
  />
  <source
    srcset="${jpgSrcset}"
    type="image/jpeg"
    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
  />
  <img
    src="/optimized${dir}/${baseName}-640w.jpg"
    alt="${alt}"
    className="${className}"
    loading="lazy"
    decoding="async"
  />
</picture>`;
}

async function main() {
    log('\n🚀 Starting Image Optimization...', 'bright');
    log('━'.repeat(60), 'blue');

    try {
        const imageFiles = await getImageFiles();
        log(`\n📁 Found ${imageFiles.length} images to optimize\n`, 'yellow');

        let totalOriginalSize = 0;
        let totalSaved = 0;
        const results = [];

        for (const file of imageFiles) {
            const result = await optimizeImage(file);
            results.push(result);
            totalOriginalSize += result.originalSize;
            totalSaved += result.totalSaved;
        }

        // Summary
        log('\n' + '━'.repeat(60), 'blue');
        log('\n📊 OPTIMIZATION SUMMARY', 'bright');
        log('━'.repeat(60), 'blue');
        log(`\n✓ Images processed: ${results.length}`, 'green');
        log(`✓ Original total size: ${(totalOriginalSize / 1024 / 1024).toFixed(2)} MB`, 'yellow');
        log(`✓ Total saved: ${(totalSaved / 1024 / 1024).toFixed(2)} MB`, 'green');
        log(`✓ Savings: ${((totalSaved / totalOriginalSize) * 100).toFixed(1)}%`, 'bright');
        log(`\n✓ Optimized images saved to: ${CONFIG.outputDir}\n`, 'blue');

        // Generate example <picture> elements
        log('━'.repeat(60), 'blue');
        log('\n📝 Example <picture> element usage:', 'bright');
        log('━'.repeat(60), 'blue');

        if (results.length > 0) {
            const exampleImage = results[0].input;
            const pictureElement = await generatePictureElement(exampleImage, 'Example image', 'your-class-name');
            log(`\n${pictureElement}\n`, 'yellow');
        }

        log('━'.repeat(60), 'blue');
        log('\n✅ Optimization complete!\n', 'green');

    } catch (error) {
        log(`\n❌ Error: ${error.message}`, 'red');
        console.error(error);
        process.exit(1);
    }
}

// Run the main function
main();

export { optimizeImage, generatePictureElement };

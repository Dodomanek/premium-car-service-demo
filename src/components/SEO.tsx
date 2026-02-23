import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { getSEOOverride } from '../services/seoService';
import { useLocation } from 'react-router-dom';

interface SEOProps {
    title?: string;
    description?: string;
    canonical?: string;
    ogImage?: string;
    ogType?: string;
    article?: boolean;
    publishedTime?: string;
    modifiedTime?: string;
    author?: string;
    tags?: string[];
    keywords?: string;
}

export const SEO: React.FC<SEOProps> = ({
    title: initialTitle = 'Výměna motorů a repase | YourBrand - Motory se zárukou',
    description: initialDesc = 'Specialisté na prodej a repase motorů se zárukou 6 měsíců. Dodáváme motory Audi, BMW, Ford, VW a Škoda. Montáž do 48h, doprava po celé ČR. Ceny od 15 000 Kč.',
    canonical,
    ogImage = 'https://www.yourdomain.com/premium_car_engine_hero.jpg',
    ogType = 'website',
    article = false,
    publishedTime,
    modifiedTime,
    author,
    tags = [],
    keywords: initialKeywords = 'repasované motory, výměna motoru, prodej motorů, motory se zárukou, audi motory, bmw motory, ford motory, volkswagen motory, servis motorů YourCity'
}) => {
    const location = useLocation();
    const [title, setTitle] = useState(initialTitle);
    const [description, setDescription] = useState(initialDesc);
    const [keywords, setKeywords] = useState(initialKeywords);

    useEffect(() => {
        const fetchOverrides = async () => {
            const override = await getSEOOverride(location.pathname);
            if (override) {
                if (override.title) setTitle(override.title);
                if (override.description) setDescription(override.description);
                if (override.keywords) setKeywords(override.keywords);
            }
        };
        fetchOverrides();
    }, [location.pathname]);
    const siteName = 'YourBrand | Výměna Motorů';
    const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;
    const currentCanonical = canonical || (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : 'https://www.yourdomain.com');

    // Optimize description length (140-160 characters recommended)
    const optimizedDescription = (() => {
        if (description.length >= 140 && description.length <= 160) {
            return description;
        }
        if (description.length < 140) {
            return `${description} Odborný servis YourBrand v YourCity.`;
        }
        return description.substring(0, 157) + '...';
    })();

    // Generate Schema.org JSON-LD
    const getSchema = () => {
        if (article) {
            return {
                "@context": "https://schema.org",
                "@type": "Article",
                "headline": fullTitle,
                "description": optimizedDescription,
                "image": ogImage,
                "author": {
                    "@type": "Person",
                    "name": author || "Technik YourBrand"
                },
                "publisher": {
                    "@type": "Organization",
                    "name": "YourBrand",
                    "logo": {
                        "@type": "ImageObject",
                        "url": "https://www.yourdomain.com/your-brand-logo.png"
                    }
                },
                "datePublished": publishedTime,
                "dateModified": modifiedTime || publishedTime,
                "mainEntityOfPage": {
                    "@type": "WebPage",
                    "@id": currentCanonical
                }
            };
        }

        return null;
    };

    const schema = getSchema();

    return (
        <Helmet>
            {/* Standard metadata */}
            <title>{fullTitle}</title>
            <meta name="description" content={optimizedDescription} />
            <link rel="canonical" href={currentCanonical} />

            {/* JSON-LD Schema */}
            {schema && (
                <script type="application/ld+json">
                    {JSON.stringify(schema)}
                </script>
            )}

            {/* Open Graph / Facebook */}
            <meta property="og:type" content={article ? 'article' : ogType} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={optimizedDescription} />
            <meta property="og:image" content={ogImage} />
            <meta property="og:url" content={currentCanonical} />
            <meta property="og:site_name" content="Výměna Motorů" />

            {/* Article-specific metadata */}
            {article && publishedTime && (
                <meta property="article:published_time" content={publishedTime} />
            )}
            {article && modifiedTime && (
                <meta property="article:modified_time" content={modifiedTime} />
            )}
            {article && author && (
                <meta property="article:author" content={author} />
            )}
            {article && tags.map(tag => (
                <meta key={tag} property="article:tag" content={tag} />
            ))}

            {/* Twitter */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={fullTitle} />
            <meta name="twitter:description" content={optimizedDescription} />
            <meta name="twitter:image" content={ogImage} />

            {/* Keywords */}
            <meta name="keywords" content={keywords} />

            <html lang="cs" />
        </Helmet>
    );
};

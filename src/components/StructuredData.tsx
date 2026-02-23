import { Helmet } from 'react-helmet-async';

export const StructuredData = () => {
    const siteUrl = 'https://www.yourdomain.com';

    // 1. LocalBusiness Schema
    const localBusinessSchema = {
        "@context": "https://schema.org",
        "@type": "AutoRepair",
        "name": "YourBrand - Výměna Motorů",
        "image": "https://www.yourdomain.com/premium_car_engine_hero.jpg",
        "@id": `${siteUrl}#localbusiness`,
        "url": siteUrl,
        "telephone": "+15551234567",
        "priceRange": "$$",
        "address": {
            "@type": "PostalAddress",
            "streetAddress": "Vrbí 630",
            "addressLocality": "YourCity",
            "postalCode": "56401",
            "addressCountry": "CZ"
        },
        "geo": {
            "@type": "GeoCoordinates",
            "latitude": 50.0875, // Approximate, should be verified
            "longitude": 16.4651
        },
        "openingHoursSpecification": {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday"
            ],
            "opens": "08:00",
            "closes": "17:00"
        },
        "sameAs": [
            "https://www.facebook.com/autohajek"
        ]
    };

    // 2. Product Schema (aggregate for homepage, specific detailed schema works better on product pages)
    // We will generate a schema for the main offering: Engine Exchange Service
    const serviceSchema = {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": "Výměna a Repase Motorů",
        "provider": {
            "@id": `${siteUrl}#localbusiness`
        },
        "areaServed": {
            "@type": "Country",
            "name": "Czech Republic"
        },
        "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": "Služby servisu motorů",
            "itemListElement": [
                {
                    "@type": "Offer",
                    "itemOffered": {
                        "@type": "Service",
                        "name": "Repase motorů"
                    }
                },
                {
                    "@type": "Offer",
                    "itemOffered": {
                        "@type": "Service",
                        "name": "Výměna motoru na klíč"
                    }
                }
            ]
        }
    };

    // 3. FAQ Schema
    const faqSchema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {
                "@type": "Question",
                "name": "Jak dlouho trvá výměna motoru?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Výměna motoru obvykle trvá 3-5 pracovních dní v závislosti na typu vozidla a náročnosti."
                }
            },
            {
                "@type": "Question",
                "name": "Jakou poskytujete záruku na repasované motory?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Na všechny naše repasované motory poskytujeme písemnou záruku 6 měsíců bez omezení ujetých kilometrů."
                }
            },
            {
                "@type": "Question",
                "name": "Zajišťujete odtah nepojízdného vozidla?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Ano, zajišťujeme odtah vašeho vozidla do našeho servisu v YourCity z celé České i Slovenské republiky."
                }
            }
        ]
    };

    return (
        <Helmet>
            <script type="application/ld+json">
                {JSON.stringify(localBusinessSchema)}
            </script>
            <script type="application/ld+json">
                {JSON.stringify(serviceSchema)}
            </script>
            <script type="application/ld+json">
                {JSON.stringify(faqSchema)}
            </script>
        </Helmet>
    );
};

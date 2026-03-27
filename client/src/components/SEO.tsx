import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title: string;
    description: string;
    keywords?: string;
    url?: string;
}

export default function SEO({ title, description, keywords, url }: SEOProps) {
    return (
        <Helmet>
            <title>{title}</title>
            <meta name="description" content={description} />
            {keywords && <meta name="keywords" content={keywords} />}
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            {url && <meta property="og:url" content={url} />}
            <meta property="twitter:title" content={title} />
            <meta property="twitter:description" content={description} />
            <link rel="canonical" href={url || window.location.href} />
        </Helmet>
    );
}

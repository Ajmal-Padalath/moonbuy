import { Helmet } from 'react-helmet-async';
export default function SEOHead({ title, description, canonicalUrl, ogImage, ogType = 'website', }) {
    const siteUrl = window.location.origin;
    const defaultOgImage = `${siteUrl}/logo-square.png`;
    return (<Helmet>
      {/* Primary Meta Tags */}
      <title>{title}</title>
      <meta name="title" content={title}/>
      <meta name="description" content={description}/>

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType}/>
      <meta property="og:url" content={canonicalUrl || window.location.href}/>
      <meta property="og:title" content={title}/>
      <meta property="og:description" content={description}/>
      <meta property="og:image" content={ogImage || defaultOgImage}/>

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image"/>
      <meta property="twitter:url" content={canonicalUrl || window.location.href}/>
      <meta property="twitter:title" content={title}/>
      <meta property="twitter:description" content={description}/>
      <meta property="twitter:image" content={ogImage || defaultOgImage}/>

      {/* Canonical */}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl}/>}
    </Helmet>);
}

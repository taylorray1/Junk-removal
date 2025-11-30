import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { cities, CityData } from '../data/cities';

interface SEOHeadProps {
  city?: CityData;
}

export default function SEOHead({ city }: SEOHeadProps) {
  const location = useLocation();

  useEffect(() => {
    if (city) {
      document.title = `Junk Removal ${city.name}, TX | Parker County Junk Pros | (682) 393-7838`;

      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute(
          'content',
          `Professional junk removal in ${city.name}, TX. Same-day service available. Call (682) 393-7838 for fast, affordable junk hauling in ${city.name} and Parker County.`
        );
      }

      const metaKeywords = document.querySelector('meta[name="keywords"]');
      if (metaKeywords) {
        metaKeywords.setAttribute('content', city.keywords.join(', '));
      }

      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) {
        ogTitle.setAttribute('content', `Junk Removal in ${city.name}, TX - Parker County Junk Pros`);
      }

      const ogDescription = document.querySelector('meta[property="og:description"]');
      if (ogDescription) {
        ogDescription.setAttribute(
          'content',
          `Professional junk removal services in ${city.name}, Texas. Same-day service. Text photos for instant quotes! Call (682) 393-7838`
        );
      }

      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) {
        canonical.setAttribute('href', `https://parkercountyjunkpros.co/${city.slug}`);
      }

      let schemaScript = document.getElementById('city-schema');
      if (!schemaScript) {
        schemaScript = document.createElement('script');
        schemaScript.id = 'city-schema';
        schemaScript.type = 'application/ld+json';
        document.head.appendChild(schemaScript);
      }

      const schema = {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "name": `Parker County Junk Pros - ${city.name}`,
        "image": "/Junk Logo Final.png",
        "url": `https://parkercountyjunkpros.co/${city.slug}`,
        "telephone": "682-393-7838",
        "email": "junk@parkercountyjunkpros.co",
        "priceRange": "$$",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": city.name,
          "addressRegion": "TX",
          "addressCountry": "US"
        },
        "areaServed": {
          "@type": "City",
          "name": city.name,
          "containedIn": {
            "@type": "AdministrativeArea",
            "name": "Parker County"
          }
        },
        "description": city.description,
        "serviceArea": city.zipCodes?.map(zip => ({
          "@type": "PostalCodeSpecification",
          "postalCode": zip
        }))
      };

      schemaScript.textContent = JSON.stringify(schema);
    } else {
      document.title = 'Parker County Junk Pros - Junk Removal Parker County Texas | (682) 393-7838';

      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute(
          'content',
          'Professional junk removal services throughout Parker County, TX. Serving Weatherford, Aledo, Springtown & more. Same-day service available. Call (682) 393-7838 for fast, affordable junk hauling. Text photos for instant quotes!'
        );
      }

      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) {
        canonical.setAttribute('href', 'https://parkercountyjunkpros.co');
      }

      const schemaScript = document.getElementById('city-schema');
      if (schemaScript) {
        schemaScript.remove();
      }
    }
  }, [city, location]);

  return null;
}

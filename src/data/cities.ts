export interface CityData {
  name: string;
  slug: string;
  description: string;
  population?: string;
  zipCodes?: string[];
  keywords: string[];
  features: string[];
  nearbyAreas: string[];
}

export const cities: CityData[] = [
  {
    name: 'Weatherford',
    slug: 'weatherford',
    description: 'Weatherford is the county seat of Parker County and our home base. We provide fast, reliable junk removal services throughout Weatherford, from the historic downtown square to newer developments on the outskirts.',
    population: '32,000+',
    zipCodes: ['76086', '76087', '76088'],
    keywords: ['junk removal Weatherford TX', 'Weatherford junk hauling', 'trash removal Weatherford'],
    features: [
      'Same-day service available',
      'Serving all Weatherford neighborhoods',
      'Local family-owned business',
      'Historic downtown area specialists'
    ],
    nearbyAreas: ['Aledo', 'Hudson Oaks', 'Willow Park']
  },
  {
    name: 'Aledo',
    slug: 'aledo',
    description: 'Serving the Aledo community with professional junk removal services. From ranch properties to residential neighborhoods, we handle all types of junk hauling in Aledo and surrounding areas.',
    population: '5,000+',
    zipCodes: ['76008'],
    keywords: ['junk removal Aledo TX', 'Aledo junk hauling', 'trash removal Aledo'],
    features: [
      'Ranch and large property cleanouts',
      'Residential junk removal',
      'Same-day service available',
      'Serving all Aledo ISD area'
    ],
    nearbyAreas: ['Weatherford', 'Willow Park', 'Annetta']
  },
  {
    name: 'Azle',
    slug: 'azle',
    description: 'Providing reliable junk removal services to Azle residents and businesses. Whether you need furniture removal, appliance disposal, or full property cleanouts, we serve the entire Azle area.',
    population: '13,000+',
    zipCodes: ['76020'],
    keywords: ['junk removal Azle TX', 'Azle junk hauling', 'trash removal Azle'],
    features: [
      'Lake property cleanouts',
      'Residential and commercial services',
      'Affordable pricing',
      'Quick response times'
    ],
    nearbyAreas: ['Springtown', 'Weatherford', 'Eagle Mountain Lake']
  },
  {
    name: 'Springtown',
    slug: 'springtown',
    description: 'Springtown junk removal services by Parker County Junk Pros. We help homeowners and businesses in Springtown with all their junk hauling needs, from single items to complete property cleanouts.',
    population: '3,000+',
    zipCodes: ['76082'],
    keywords: ['junk removal Springtown TX', 'Springtown junk hauling', 'trash removal Springtown'],
    features: [
      'Rural property specialists',
      'Farm and ranch cleanouts',
      'Affordable rates',
      'Flexible scheduling'
    ],
    nearbyAreas: ['Azle', 'Weatherford', 'Poolville']
  },
  {
    name: 'Willow Park',
    slug: 'willow-park',
    description: 'Professional junk removal for Willow Park homes and businesses. We understand the needs of Willow Park residents and provide fast, courteous service throughout the community.',
    population: '6,000+',
    zipCodes: ['76087', '76008'],
    keywords: ['junk removal Willow Park TX', 'Willow Park junk hauling', 'trash removal Willow Park'],
    features: [
      'Residential specialists',
      'HOA-friendly service',
      'Clean and professional',
      'Same-day service available'
    ],
    nearbyAreas: ['Weatherford', 'Aledo', 'Hudson Oaks']
  },
  {
    name: 'Hudson Oaks',
    slug: 'hudson-oaks',
    description: 'Hudson Oaks junk removal by local professionals. Serving the Hudson Oaks community with reliable, affordable junk hauling services for homes and businesses.',
    population: '2,500+',
    zipCodes: ['76087'],
    keywords: ['junk removal Hudson Oaks TX', 'Hudson Oaks junk hauling', 'trash removal Hudson Oaks'],
    features: [
      'Small town, big service',
      'Residential focus',
      'Competitive pricing',
      'Prompt service'
    ],
    nearbyAreas: ['Weatherford', 'Willow Park', 'Annetta']
  },
  {
    name: 'Brock',
    slug: 'brock',
    description: 'Serving Brock with professional junk removal services. We help Brock area residents with furniture removal, appliance disposal, and property cleanouts.',
    population: '800+',
    zipCodes: ['76087'],
    keywords: ['junk removal Brock TX', 'Brock junk hauling', 'trash removal Brock'],
    features: [
      'Rural area specialists',
      'Farm and ranch services',
      'Flexible scheduling',
      'Affordable rates'
    ],
    nearbyAreas: ['Weatherford', 'Millsap', 'Dennis']
  },
  {
    name: 'Millsap',
    slug: 'millsap',
    description: 'Millsap junk removal services by Parker County Junk Pros. We provide comprehensive junk hauling for Millsap homes, farms, and businesses.',
    population: '600+',
    zipCodes: ['76066'],
    keywords: ['junk removal Millsap TX', 'Millsap junk hauling', 'trash removal Millsap'],
    features: [
      'Rural property experts',
      'Farm and ranch cleanouts',
      'Large item removal',
      'Fair pricing'
    ],
    nearbyAreas: ['Weatherford', 'Brock', 'Mineral Wells']
  },
  {
    name: 'Poolville',
    slug: 'poolville',
    description: 'Professional junk removal services for Poolville and surrounding areas. We handle all types of junk hauling needs for rural properties and homes in Poolville.',
    population: '500+',
    zipCodes: ['76487'],
    keywords: ['junk removal Poolville TX', 'Poolville junk hauling', 'trash removal Poolville'],
    features: [
      'Rural specialists',
      'Large property cleanouts',
      'Competitive pricing',
      'Reliable service'
    ],
    nearbyAreas: ['Springtown', 'Weatherford', 'Dennis']
  },
  {
    name: 'Mineral Wells',
    slug: 'mineral-wells',
    description: 'Serving Mineral Wells with reliable junk removal services. From historic downtown to residential areas, we provide comprehensive junk hauling throughout Mineral Wells.',
    population: '14,000+',
    zipCodes: ['76067', '76068'],
    keywords: ['junk removal Mineral Wells TX', 'Mineral Wells junk hauling', 'trash removal Mineral Wells'],
    features: [
      'Full-service junk removal',
      'Commercial and residential',
      'Estate cleanouts',
      'Affordable pricing'
    ],
    nearbyAreas: ['Weatherford', 'Millsap', 'Graford']
  },
  {
    name: 'Graford',
    slug: 'graford',
    description: 'Graford junk removal services by Parker County Junk Pros. We serve the Graford community with professional junk hauling for homes and lake properties.',
    population: '600+',
    zipCodes: ['76449'],
    keywords: ['junk removal Graford TX', 'Graford junk hauling', 'trash removal Graford'],
    features: [
      'Lake property specialists',
      'Rural area service',
      'Flexible scheduling',
      'Fair pricing'
    ],
    nearbyAreas: ['Mineral Wells', 'Possum Kingdom Lake']
  },
  {
    name: 'Peaster',
    slug: 'peaster',
    description: 'Peaster junk removal by local professionals. We provide reliable junk hauling services for Peaster area homes, farms, and properties.',
    population: '1,400+',
    zipCodes: ['76088'],
    keywords: ['junk removal Peaster TX', 'Peaster junk hauling', 'trash removal Peaster'],
    features: [
      'Rural property experts',
      'Farm and ranch services',
      'Prompt service',
      'Competitive rates'
    ],
    nearbyAreas: ['Weatherford', 'Poolville', 'Dennis']
  }
];

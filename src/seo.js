export const SITE_URL = 'https://www.ninelivesstudio.com.au';
export const PRICE_GUIDE = 'https://drive.google.com/file/d/1C435WegtlzDr12IRdvOfes3rHeqVxqlr/view';
export const pages = {
  '/': { title: 'Photography Studio Hire Epping, Melbourne | Nine Lives Studio', description: 'Hire photography and video studios in Epping, Melbourne. Explore our cyclorama, green screen and full studio, view hire prices and plan your session.' },
  '/cyclorama-studio-hire-melbourne': { title: 'Cyclorama Studio Hire Melbourne | Nine Lives Studio', description: 'Hire a white cyclorama in Epping, Melbourne for fashion, product photography and campaigns. View dimensions, hire rates and options for exclusive studio access.' },
  '/green-screen-studio-hire-melbourne': { title: 'Green Screen Studio Hire Melbourne | Nine Lives Studio', description: 'Explore our green screen studio in Epping, Melbourne for video, streaming and virtual sets. View room details, hire prices and what to bring.' },
  '/pricing': { title: 'Studio Hire Prices in Epping | Nine Lives Studio', description: 'Compare studio hire prices in Epping: full studio, lifestyle studio, cyclorama, upstairs room and green screen. See GST, add-ons and booking deposit details.' },
  '/faq': { title: 'Studio Hire FAQs | Nine Lives Studio Epping', description: 'Plan your Nine Lives Studio booking: location in Epping, parking, hire hours, deposits and cancellation information.' },
  '/equipment': { title: 'Studio Equipment | Nine Lives Studio Epping', description: 'Ask about lighting, grip and equipment for your shoot at Nine Lives Studio in Epping, Melbourne.' },
  '/rules': { title: 'Studio Rules | Nine Lives Studio', description: 'Read the studio usage and care guidelines before your session at Nine Lives Studio in Epping.' },
  '/terms': { title: 'Terms and Conditions | Nine Lives Studio', description: 'Read booking, payment and studio hire terms for Nine Lives Studio in Epping, Melbourne.' },
  '/privacy': { title: 'Privacy Policy | Nine Lives Studio', description: 'Learn how Nine Lives Studio handles information supplied through studio bookings and enquiries.' },
  '/book': { title: 'Book a Studio | Nine Lives Studio', description: 'Choose a studio and arrange your session at Nine Lives Studio in Epping.', noindex: true },
  '/availability': { title: 'Studio Availability | Nine Lives Studio', description: 'Check studio availability at Nine Lives Studio in Epping.', noindex: true },
  '/admin': { title: 'Administration | Nine Lives Studio', description: 'Nine Lives Studio administration.', noindex: true },
};
export const marketingPaths = Object.keys(pages).filter(path => !pages[path].noindex);
export const businessSchema = {
  '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': `${SITE_URL}/#business`,
  name: 'Nine Lives Studio', url: `${SITE_URL}/`, image: `${SITE_URL}/images/hero-studio.jpg`,
  logo: `${SITE_URL}/images/Logo_black.svg`, telephone: '+61 468 704 268', email: 'info@ninelivesstudio.com.au',
  address: { '@type': 'PostalAddress', streetAddress: 'Unit 12, 30 Willandra Drive', addressLocality: 'Epping', addressRegion: 'VIC', postalCode: '3076', addressCountry: 'AU' },
  sameAs: ['https://www.instagram.com/ninelivesstudio.au', 'https://www.facebook.com/profile.php?id=61589127185807', 'https://www.pinterest.com/ninelivesstudioau/'],
};
export function applyPageMetadata(pathname) {
  const page = pages[pathname] || {title: 'Page not found | Nine Lives Studio', description: 'Find studio hire information at Nine Lives Studio.', noindex: true};
  document.title = page.title;
  const setMeta = (attribute, name, content) => {
    let tag = document.querySelector(`meta[${attribute}="${name}"]`);
    if (!tag) { tag = document.createElement('meta'); tag.setAttribute(attribute, name); document.head.appendChild(tag); }
    tag.content = content;
  };
  setMeta('name', 'description', page.description);
  setMeta('name', 'robots', page.noindex ? 'noindex, follow' : 'index, follow');
  for (const prefix of ['og', 'twitter']) {
    setMeta('property', `${prefix}:title`, page.title);
    setMeta('property', `${prefix}:description`, page.description);
  }
  setMeta('property', 'og:url', SITE_URL + pathname);
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
  canonical.href = SITE_URL + pathname;
}

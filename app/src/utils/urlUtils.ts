import { URL } from 'url';

export function normalizeUrl(urlString: string): string {
  try {
    const url = new URL(urlString);
    
    // Convert to lowercase
    url.hostname = url.hostname.toLowerCase();
    
    // Remove www. prefix
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.substring(4);
    }
    
    // Remove UTM parameters
    const searchParams = url.searchParams;
    const utmParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
    utmParams.forEach(param => searchParams.delete(param));
    
    // Remove other common tracking parameters
    const trackingParams = ['ref', 'source', 'campaign', 'affiliate', 'partner'];
    trackingParams.forEach(param => searchParams.delete(param));
    
    // Remove fragments (#...)
    url.hash = '';
    
    // Sort query parameters for consistent ordering
    const sortedParams = Array.from(searchParams.entries()).sort(([a], [b]) => a.localeCompare(b));
    url.search = '';
    sortedParams.forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });
    
    return url.toString();
  } catch (error) {
    // If URL parsing fails, return the original string
    console.warn('Failed to normalize URL:', urlString, error);
    return urlString;
  }
}

export function extractDomain(urlString: string): string {
  try {
    const url = new URL(urlString);
    return url.hostname.replace(/^www\./, '');
  } catch (error) {
    // Fallback: try to extract domain using regex
    const domainMatch = urlString.match(/https?:\/\/(?:www\.)?([^\/\?#]+)/);
    return domainMatch ? domainMatch[1] : urlString;
  }
}

export function isValidUrl(urlString: string): boolean {
  try {
    new URL(urlString);
    return true;
  } catch {
    return false;
  }
}

export function formatPrice(price: string | null, currency: string | null): string {
  if (!price) return 'N/A';
  
  if (currency) {
    return `${currency} ${price}`;
  }
  
  // If price already has currency symbol, return as is
  if (price.match(/^[^\d]/)) {
    return price;
  }
  
  // Default to USD if no currency specified
  return `$${price}`;
}

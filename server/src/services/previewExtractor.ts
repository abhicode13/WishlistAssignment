import axios, { AxiosResponse } from 'axios';
import * as cheerio from 'cheerio';
import { URL } from 'url';

export interface PreviewData {
  title: string;
  image: string;
  price: string | null;
  currency: string | null;
  siteName: string;
  sourceUrl: string;
}

export class PreviewExtractionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PreviewExtractionError';
  }
}

export async function extractPreview(url: string, rawHtml?: string): Promise<PreviewData> {
  try {
    let html: string;
    
    if (rawHtml) {
      html = rawHtml;
    } else {
      html = await fetchUrl(url);
    }
    
    const $ = cheerio.load(html);
    const urlObj = new URL(url);
    
    // Extract metadata in order of preference
    const preview: PreviewData = {
      title: extractTitle($),
      image: extractImage($, urlObj.origin),
      price: extractPrice($),
      currency: extractCurrency($),
      siteName: extractSiteName($, urlObj.hostname),
      sourceUrl: url
    };
    
    // Validate required fields
    if (!preview.title) {
      throw new PreviewExtractionError('Could not extract title from URL');
    }
    
    return preview;
  } catch (error) {
    if (error instanceof PreviewExtractionError) {
      throw error;
    }
    throw new PreviewExtractionError(`Failed to extract preview: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

async function fetchUrl(url: string): Promise<string> {
  try {
    const response: AxiosResponse = await axios.get(url, {
      timeout: 5000, // 5 second timeout
      maxRedirects: 3, // Max 3 redirects
      maxContentLength: 512 * 1024, // 512 KB max
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; UnifiedWishlist/1.0)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
      },
      validateStatus: (status) => status < 400
    });
    
    // Check content type
    const contentType = response.headers['content-type'] || '';
    if (!contentType.includes('text/html')) {
      throw new PreviewExtractionError(`Invalid content type: ${contentType}`);
    }
    
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        throw new PreviewExtractionError('Request timeout');
      }
      if (error.response) {
        throw new PreviewExtractionError(`HTTP ${error.response.status}: ${error.response.statusText}`);
      }
      throw new PreviewExtractionError(`Network error: ${error.message}`);
    }
    throw error;
  }
}

function extractTitle($: cheerio.CheerioAPI): string {
  // Try Open Graph title first
  let title = $('meta[property="og:title"]').attr('content');
  if (title) return title.trim();
  
  // Try Twitter Card title
  title = $('meta[name="twitter:title"]').attr('content');
  if (title) return title.trim();
  
  // Try oEmbed title
  title = $('meta[name="description"]').attr('content');
  if (title) return title.trim();
  
  // Fallback to <title> tag
  title = $('title').text();
  if (title) return title.trim();
  
  // Last resort: first h1
  title = $('h1').first().text();
  return title ? title.trim() : '';
}

function extractImage($: cheerio.CheerioAPI, baseUrl: string): string {
  // Try Open Graph image first
  let image = $('meta[property="og:image"]').attr('content');
  if (image) return makeAbsoluteUrl(image, baseUrl);
  
  // Try Twitter Card image
  image = $('meta[name="twitter:image"]').attr('content');
  if (image) return makeAbsoluteUrl(image, baseUrl);
  
  // Try oEmbed image
  image = $('meta[name="image"]').attr('content');
  if (image) return makeAbsoluteUrl(image, baseUrl);
  
  // Fallback to first significant image
  const images = $('img[src]').filter((_, el) => {
    const src = $(el).attr('src');
    const alt = $(el).attr('alt');
    const width = $(el).attr('width');
    const height = $(el).attr('height');
    
    // Prefer images with alt text and reasonable dimensions
    return src && alt && 
           (!width || parseInt(width) > 100) && 
           (!height || parseInt(height) > 100);
  });
  
  if (images.length > 0) {
    return makeAbsoluteUrl(images.first().attr('src')!, baseUrl);
  }
  
  return '';
}

function extractPrice($: cheerio.CheerioAPI): string | null {
  // Try structured data first
  const priceSelectors = [
    '[data-price]',
    '.price',
    '.product-price',
    '.item-price',
    '[class*="price"]',
    '[id*="price"]'
  ];
  
  for (const selector of priceSelectors) {
    const element = $(selector).first();
    if (element.length) {
      const text = element.text().trim();
      const price = extractPriceFromText(text);
      if (price) return price;
    }
  }
  
  // Try to find price in text content
  const bodyText = $('body').text();
  const priceMatch = bodyText.match(/\$[\d,]+\.?\d*/);
  if (priceMatch) {
    return priceMatch[0];
  }
  
  return null;
}

function extractPriceFromText(text: string): string | null {
  const priceMatch = text.match(/\$[\d,]+\.?\d*/);
  return priceMatch ? priceMatch[0] : null;
}

function extractCurrency($: cheerio.CheerioAPI): string | null {
  // Try to extract currency from price
  const price = extractPrice($);
  if (price && price.startsWith('$')) {
    return 'USD';
  }
  
  // Check for currency meta tags
  const currency = $('meta[property="og:price:currency"]').attr('content');
  if (currency) return currency;
  
  return null;
}

function extractSiteName($: cheerio.CheerioAPI, hostname: string): string {
  // Try Open Graph site name
  let siteName = $('meta[property="og:site_name"]').attr('content');
  if (siteName) return siteName.trim();
  
  // Try Twitter Card site
  siteName = $('meta[name="twitter:site"]').attr('content');
  if (siteName) return siteName.trim();
  
  // Fallback to hostname
  return hostname.replace(/^www\./, '');
}

function makeAbsoluteUrl(url: string, baseUrl: string): string {
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  if (url.startsWith('//')) {
    return `https:${url}`;
  }
  if (url.startsWith('/')) {
    return `${baseUrl}${url}`;
  }
  return `${baseUrl}/${url}`;
}

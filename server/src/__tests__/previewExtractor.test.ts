import { extractPreview, PreviewExtractionError } from '../services/previewExtractor';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('PreviewExtractor', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('extractPreview', () => {
    it('should extract preview from HTML with Open Graph tags', async () => {
      const mockHtml = `
        <html>
          <head>
            <meta property="og:title" content="Test Product" />
            <meta property="og:image" content="https://example.com/image.jpg" />
            <meta property="og:site_name" content="Test Store" />
          </head>
          <body>
            <title>Fallback Title</title>
          </body>
        </html>
      `;

      const result = await extractPreview('https://example.com/product', mockHtml);

      expect(result).toEqual({
        title: 'Test Product',
        image: 'https://example.com/image.jpg',
        price: null,
        currency: null,
        siteName: 'Test Store',
        sourceUrl: 'https://example.com/product'
      });
    });

    it('should extract preview from HTML with Twitter Card tags', async () => {
      const mockHtml = `
        <html>
          <head>
            <meta name="twitter:title" content="Twitter Product" />
            <meta name="twitter:image" content="https://example.com/twitter-image.jpg" />
            <meta name="twitter:site" content="@teststore" />
          </head>
          <body>
            <title>Fallback Title</title>
          </body>
        </html>
      `;

      const result = await extractPreview('https://example.com/product', mockHtml);

      expect(result).toEqual({
        title: 'Twitter Product',
        image: 'https://example.com/twitter-image.jpg',
        price: null,
        currency: null,
        siteName: '@teststore',
        sourceUrl: 'https://example.com/product'
      });
    });

    it('should extract price from HTML', async () => {
      const mockHtml = `
        <html>
          <head>
            <title>Product with Price</title>
          </head>
          <body>
            <div class="price">$29.99</div>
            <p>This is a great product for only $29.99!</p>
          </body>
        </html>
      `;

      const result = await extractPreview('https://example.com/product', mockHtml);

      expect(result.price).toBe('$29.99');
      expect(result.currency).toBe('USD');
    });

    it('should fallback to title tag when no meta tags', async () => {
      const mockHtml = `
        <html>
          <head>
            <title>Simple Title</title>
          </head>
          <body>
            <h1>Page Heading</h1>
          </body>
        </html>
      `;

      const result = await extractPreview('https://example.com/page', mockHtml);

      expect(result.title).toBe('Simple Title');
    });

    it('should fallback to h1 when no title tag', async () => {
      const mockHtml = `
        <html>
          <body>
            <h1>Page Heading</h1>
          </body>
        </html>
      `;

      const result = await extractPreview('https://example.com/page', mockHtml);

      expect(result.title).toBe('Page Heading');
    });

    it('should extract site name from hostname when no meta tags', async () => {
      const mockHtml = `
        <html>
          <head>
            <title>Test Page</title>
          </head>
          <body></body>
        </html>
      `;

      const result = await extractPreview('https://www.amazon.com/product', mockHtml);

      expect(result.siteName).toBe('amazon.com');
    });

    it('should make relative image URLs absolute', async () => {
      const mockHtml = `
        <html>
          <head>
            <title>Test Page</title>
          </head>
          <body>
            <img src="/images/product.jpg" alt="Product" />
          </body>
        </html>
      `;

      const result = await extractPreview('https://example.com/product', mockHtml);

      expect(result.image).toBe('https://example.com/images/product.jpg');
    });

    it('should throw error when no title can be extracted', async () => {
      const mockHtml = `
        <html>
          <body></body>
        </html>
      `;

      await expect(extractPreview('https://example.com/page', mockHtml))
        .rejects
        .toThrow(PreviewExtractionError);
    });

    it('should handle protocol-relative image URLs', async () => {
      const mockHtml = `
        <html>
          <head>
            <title>Test Page</title>
          </head>
          <body>
            <img src="//cdn.example.com/image.jpg" alt="Product" />
          </body>
        </html>
      `;

      const result = await extractPreview('https://example.com/product', mockHtml);

      expect(result.image).toBe('https://cdn.example.com/image.jpg');
    });
  });

  describe('fetchUrl', () => {
    it('should fetch URL with proper headers and timeout', async () => {
      const mockResponse = {
        data: '<html><title>Test</title></html>',
        headers: { 'content-type': 'text/html' }
      };

      mockedAxios.get.mockResolvedValue(mockResponse as any);

      const result = await extractPreview('https://example.com');

      expect(mockedAxios.get).toHaveBeenCalledWith('https://example.com', {
        timeout: 5000,
        maxRedirects: 3,
        maxContentLength: 512 * 1024,
        headers: expect.objectContaining({
          'User-Agent': 'Mozilla/5.0 (compatible; UnifiedWishlist/1.0)',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
        }),
        validateStatus: expect.any(Function)
      });

      expect(result.title).toBe('Test');
    });

    it('should throw error on timeout', async () => {
      const timeoutError = new Error('timeout of 5000ms exceeded');
      (timeoutError as any).code = 'ECONNABORTED';
      mockedAxios.get.mockRejectedValue(timeoutError);

      await expect(extractPreview('https://example.com'))
        .rejects
        .toThrow('Request timeout');
    });

    it('should throw error on invalid content type', async () => {
      const mockResponse = {
        data: '{"json": "data"}',
        headers: { 'content-type': 'application/json' }
      };

      mockedAxios.get.mockResolvedValue(mockResponse as any);

      await expect(extractPreview('https://example.com'))
        .rejects
        .toThrow('Invalid content type: application/json');
    });

    it('should throw error on HTTP error status', async () => {
      const httpError = new Error('Request failed with status code 404');
      (httpError as any).response = { status: 404, statusText: 'Not Found' };
      mockedAxios.get.mockRejectedValue(httpError);

      await expect(extractPreview('https://example.com'))
        .rejects
        .toThrow('HTTP 404: Not Found');
    });
  });
});

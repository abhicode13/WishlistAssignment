export interface PreviewData {
  title: string;
  image: string;
  price: string | null;
  currency: string | null;
  siteName: string;
  sourceUrl: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000' 
  : 'https://your-production-server.com';

export class ApiError extends Error {
  constructor(message: string, public statusCode?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function fetchPreview(url: string, rawHtml?: string): Promise<PreviewData> {
  try {
    const response = await fetch(`${API_BASE_URL}/preview`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url,
        ...(rawHtml && { raw_html: rawHtml })
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        errorData.error || `HTTP ${response.status}: ${response.statusText}`,
        response.status
      );
    }

    const result: ApiResponse<PreviewData> = await response.json();
    
    if (!result.success || !result.data) {
      throw new ApiError(result.error || 'Failed to fetch preview');
    }

    return result.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new ApiError('Network error. Please check your connection.');
    }
    
    throw new ApiError(`Failed to fetch preview: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function healthCheck(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
}

import axios, { AxiosInstance } from 'axios';
import logger from '../config/logger';

interface OpenRouterImageRequest {
  model: string;
  prompt: string;
  n?: number;
  size?: string;
  quality?: string;
}

interface OpenRouterImageResponse {
  data: Array<{
    url: string;
    revised_prompt?: string;
  }>;
}

class OpenRouterClient {
  private client: AxiosInstance;
  private model: string = 'google/gemini-2.0-flash-exp:free';

  constructor() {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error('OPENROUTER_API_KEY is required');
    }

    this.client = axios.create({
      baseURL: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.OPENROUTER_HTTP_REFERER || 'https://life-with-you.app',
        'X-Title': 'Life With You',
      },
    });
  }

  async generateImage(prompt: string): Promise<string> {
    try {
      const request: OpenRouterImageRequest = {
        model: this.model,
        prompt,
        n: 1,
        size: '1024x1024',
        quality: 'standard',
      };

      logger.info('Generating image with OpenRouter', { prompt: prompt.substring(0, 100) });

      const response = await this.client.post<OpenRouterImageResponse>(
        '/images/generations',
        request
      );

      if (!response.data.data || response.data.data.length === 0) {
        throw new Error('No image URL returned from OpenRouter');
      }

      const imageUrl = response.data.data[0].url;
      logger.info('Image generated successfully', { imageUrl: imageUrl.substring(0, 100) });

      return imageUrl;
    } catch (error: any) {
      logger.error('OpenRouter image generation error', {
        error: error.message,
        response: error.response?.data,
      });
      throw new Error(`Image generation failed: ${error.message}`);
    }
  }
}

export const openRouterClient = new OpenRouterClient();


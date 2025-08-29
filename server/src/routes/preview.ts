import { Router, Request, Response } from 'express';
import { extractPreview } from '../services/previewExtractor';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { url, raw_html } = req.body;
    
    const preview = await extractPreview(url, raw_html);
    
    res.json({
      success: true,
      data: preview
    });
  } catch (error) {
    console.error('Preview extraction error:', error);
    
    if (error instanceof Error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to extract preview'
      });
    }
  }
});

export { router as previewRouter };

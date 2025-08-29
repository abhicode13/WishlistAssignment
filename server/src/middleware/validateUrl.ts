import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { isPrivateIP } from '../utils/networkUtils';

const urlSchema = Joi.object({
  url: Joi.string().uri().required(),
  raw_html: Joi.string().optional()
});

export const validateUrl = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { error, value } = urlSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        error: 'Invalid request body', 
        details: error.details[0].message 
      });
    }

    const { url } = value;
    const urlObj = new URL(url);

    // Check protocol
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return res.status(400).json({ 
        error: 'Invalid protocol. Only HTTP and HTTPS are allowed.' 
      });
    }

    // SSRF protection: block private/loopback IPs
    if (isPrivateIP(urlObj.hostname)) {
      return res.status(400).json({ 
        error: 'Private/loopback IP addresses are not allowed.' 
      });
    }

    // Block localhost
    if (urlObj.hostname === 'localhost' || urlObj.hostname === '127.0.0.1') {
      return res.status(400).json({ 
        error: 'Localhost addresses are not allowed.' 
      });
    }

    req.body = value;
    next();
  } catch (error) {
    return res.status(400).json({ 
      error: 'Invalid URL format' 
    });
  }
};

/**
 * Thin HTTP adapter. Honeypot handling: uniform 202 response gives
 * attackers no signal to adapt against.
 */
import type { Request, Response } from 'express';
import { deliverContactInquiry } from './contact.service';
import type { ContactInput } from './contact.schema';
import { logger } from '../../lib/logger';

const THANKS = 'Thanks — we reply within 24 hours.';

export const submitContact = async (req: Request, res: Response): Promise<void> => {
  const input = req.body as ContactInput;

  if (input.website) {
    logger.warn({ requestId: req.requestId }, 'honeypot triggered; submission silently dropped');
    res.status(202).json({ status: 'accepted', requestId: req.requestId, message: THANKS });
    return;
  }

  const receipt = await deliverContactInquiry(input);
  logger.info(
    { requestId: req.requestId, provider: receipt.provider },
    'contact inquiry delivered',
  );

  res.status(202).json({ status: 'accepted', requestId: req.requestId, message: THANKS });
};

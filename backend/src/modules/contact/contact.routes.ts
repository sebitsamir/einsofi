/**
 * Route wiring: strict limit -> validation -> controller.
 */
import { Router } from 'express';
import { contactRateLimiter } from '../../middleware/rateLimit';
import { validateBody } from '../../middleware/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { contactSchema } from './contact.schema';
import { submitContact } from './contact.controller';

export const contactRouter = Router();
contactRouter.post(
  '/',
  contactRateLimiter,
  validateBody(contactSchema),
  asyncHandler(submitContact),
);

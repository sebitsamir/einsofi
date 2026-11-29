// Adds requestId to every Express Request, with no casts and no `any`.
//
// `export {}` makes this file a MODULE. That single line turns the block below
// into an AUGMENTATION (merged into the real Express types) rather than a
// REPLACEMENT declaration (which would shadow them). Without it, req.requestId
// silently fails to typecheck.
export {};

declare module 'express-serve-static-core' {
  interface Request {
    requestId: string;
  }
}

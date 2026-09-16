/**
 * Wraps an async route handler so any thrown error is forwarded
 * to Express's next(err) error handler instead of causing an
 * unhandled rejection / hanging request.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;

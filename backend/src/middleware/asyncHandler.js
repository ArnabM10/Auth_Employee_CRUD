/**
 * Express 4 does not catch errors from async functions automatically.
 * This wrapper forwards any rejected promise to the error handler.
 */
export default (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

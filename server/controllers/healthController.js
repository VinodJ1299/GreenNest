/**
 * Health check controller to verify the GreenNest API is running.
 * GET /api/health
 */
export const getHealthStatus = (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'GreenNest API is running',
  });
};

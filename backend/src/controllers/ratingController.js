const ratingService = require('../services/ratingService');

class RatingController {
  async submitOrModifyRating(req, res, next) {
    try {
      const { storeId } = req.params;
      const { rating } = req.body;
      const ratingRecord = await ratingService.submitOrModifyRating(req.user.id, storeId, rating);
      res.status(200).json({
        status: 'success',
        message: 'Rating submitted successfully.',
        data: { rating: ratingRecord }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new RatingController();

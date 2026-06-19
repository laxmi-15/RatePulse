const ownerService = require('../services/ownerService');

class OwnerController {
  async getStoreStats(req, res, next) {
    try {
      const stats = await ownerService.getOwnerStoreStats(req.user.id);
      res.status(200).json({
        status: 'success',
        data: { stats }
      });
    } catch (error) {
      next(error);
    }
  }

  async getUsersWhoRatedStore(req, res, next) {
    try {
      const ratings = await ownerService.getUsersWhoRatedStore(req.user.id);
      res.status(200).json({
        status: 'success',
        data: { ratings }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new OwnerController();

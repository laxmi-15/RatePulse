const storeService = require('../services/storeService');

class StoreController {
  async listStores(req, res, next) {
    try {
      const { search, page, limit } = req.query;
      const result = await storeService.listStoresForUser(req.user.id, { search, page, limit });
      res.status(200).json({
        status: 'success',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new StoreController();

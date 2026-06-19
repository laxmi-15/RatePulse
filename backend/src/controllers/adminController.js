const adminService = require('../services/adminService');

class AdminController {
  async addStore(req, res, next) {
    try {
      const store = await adminService.addStore(req.body);
      res.status(201).json({
        status: 'success',
        message: 'Store added successfully.',
        data: { store }
      });
    } catch (error) {
      next(error);
    }
  }

  async addUser(req, res, next) {
    try {
      const user = await adminService.addUser(req.body);
      res.status(201).json({
        status: 'success',
        message: 'User created successfully.',
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  }

  async getDashboardStats(req, res, next) {
    try {
      const stats = await adminService.getDashboardStats();
      res.status(200).json({
        status: 'success',
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }

  async listStores(req, res, next) {
    try {
      const { search, page, limit, sortBy, sortOrder } = req.query;
      const result = await adminService.listStores({ search, page, limit, sortBy, sortOrder });
      res.status(200).json({
        status: 'success',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async listUsers(req, res, next) {
    try {
      const { search, page, limit, sortBy, sortOrder } = req.query;
      const result = await adminService.listUsers({ search, page, limit, sortBy, sortOrder });
      res.status(200).json({
        status: 'success',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async getUserDetails(req, res, next) {
    try {
      const user = await adminService.getUserDetails(req.params.id);
      res.status(200).json({
        status: 'success',
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AdminController();

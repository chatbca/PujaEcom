const pujaBucketService = require('../services/pujaBucket.service');

class PujaBucketController {
  createPujaBucket = async (req, res, next) => {
    try {
      const pujaBucket = await pujaBucketService.createPujaBucket(req.body);
      res.status(201).json({
        status: 'success',
        data: { pujaBucket },
      });
    } catch (error) {
      next(error);
    }
  };

  getAllPujaBuckets = async (req, res, next) => {
    try {
      const { buckets, total, page, pages } = await pujaBucketService.getAllPujaBuckets(req.query);
      res.status(200).json({
        status: 'success',
        results: buckets.length,
        total,
        page,
        pages,
        data: { pujaBuckets: buckets },
      });
    } catch (error) {
      next(error);
    }
  };

  getPujaBucketById = async (req, res, next) => {
    try {
      const pujaBucket = await pujaBucketService.getPujaBucketById(req.params.id);
      res.status(200).json({
        status: 'success',
        data: { pujaBucket },
      });
    } catch (error) {
      next(error);
    }
  };

  updatePujaBucket = async (req, res, next) => {
    try {
      const pujaBucket = await pujaBucketService.updatePujaBucket(req.params.id, req.body);
      res.status(200).json({
        status: 'success',
        data: { pujaBucket },
      });
    } catch (error) {
      next(error);
    }
  };

  deletePujaBucket = async (req, res, next) => {
    try {
      await pujaBucketService.deletePujaBucket(req.params.id);
      res.status(204).json({
        status: 'success',
        data: null,
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new PujaBucketController();

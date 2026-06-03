const addressService = require('../services/address.service');

class AddressController {
  createAddress = async (req, res, next) => {
    try {
      const address = await addressService.createAddress(req.user.id, req.body);
      res.status(201).json({
        status: 'success',
        data: { address },
      });
    } catch (error) {
      next(error);
    }
  };

  getAllAddresses = async (req, res, next) => {
    try {
      const addresses = await addressService.getAddressesByUser(req.user.id);
      res.status(200).json({
        status: 'success',
        results: addresses.length,
        data: { addresses },
      });
    } catch (error) {
      next(error);
    }
  };

  getAddressById = async (req, res, next) => {
    try {
      const address = await addressService.getAddressById(req.params.id, req.user.id);
      res.status(200).json({
        status: 'success',
        data: { address },
      });
    } catch (error) {
      next(error);
    }
  };

  updateAddress = async (req, res, next) => {
    try {
      const address = await addressService.updateAddress(req.params.id, req.user.id, req.body);
      res.status(200).json({
        status: 'success',
        data: { address },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteAddress = async (req, res, next) => {
    try {
      await addressService.deleteAddress(req.params.id, req.user.id);
      res.status(204).json({
        status: 'success',
        data: null,
      });
    } catch (error) {
      next(error);
    }
  };

  setDefaultAddress = async (req, res, next) => {
    try {
      const address = await addressService.setDefaultAddress(req.params.id, req.user.id);
      res.status(200).json({
        status: 'success',
        data: { address },
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new AddressController();

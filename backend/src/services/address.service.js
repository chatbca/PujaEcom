const addressRepository = require('../repositories/address.repository');
const AppError = require('../utils/AppError');

class AddressService {
  async createAddress(userId, addressData) {
    // If it's marked default, clear any existing defaults
    if (addressData.isDefault) {
      await addressRepository.clearDefault(userId);
    } else {
      // If it's the first address, make it default automatically
      const existingAddresses = await addressRepository.findAll(userId);
      if (existingAddresses.length === 0) {
        addressData.isDefault = true;
      }
    }

    return addressRepository.create(userId, addressData);
  }

  async getAddressesByUser(userId) {
    return addressRepository.findAll(userId);
  }

  async getAddressById(id, userId) {
    const address = await addressRepository.findById(id);
    if (!address) {
      throw new AppError('Address not found', 404);
    }
    // Verify ownership
    if (address.userId !== userId) {
      throw new AppError('You do not have permission to view this address', 403);
    }
    return address;
  }

  async updateAddress(id, userId, updateData) {
    // Verify existence & ownership
    await this.getAddressById(id, userId);

    if (updateData.isDefault) {
      await addressRepository.clearDefault(userId);
    }

    return addressRepository.update(id, updateData);
  }

  async deleteAddress(id, userId) {
    // Verify existence & ownership
    const address = await this.getAddressById(id, userId);

    await addressRepository.delete(id);

    // If we deleted the default address, set another one as default if any remain
    if (address.isDefault) {
      const remaining = await addressRepository.findAll(userId);
      if (remaining.length > 0) {
        await addressRepository.setDefault(remaining[0].id);
      }
    }
  }

  async setDefaultAddress(id, userId) {
    // Verify ownership
    await this.getAddressById(id, userId);

    await addressRepository.clearDefault(userId);
    return addressRepository.setDefault(id);
  }
}

module.exports = new AddressService();

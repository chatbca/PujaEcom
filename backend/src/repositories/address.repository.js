const prisma = require('../config/prisma');

class AddressRepository {
  async create(userId, addressData) {
    return prisma.address.create({
      data: {
        ...addressData,
        userId,
      },
    });
  }

  async findAll(userId) {
    return prisma.address.findMany({
      where: { userId },
      orderBy: { isDefault: 'desc' },
    });
  }

  async findById(id) {
    return prisma.address.findUnique({
      where: { id },
    });
  }

  async update(id, addressData) {
    return prisma.address.update({
      where: { id },
      data: addressData,
    });
  }

  async delete(id) {
    return prisma.address.delete({
      where: { id },
    });
  }

  async clearDefault(userId) {
    return prisma.address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });
  }

  async setDefault(id) {
    return prisma.address.update({
      where: { id },
      data: { isDefault: true },
    });
  }
}

module.exports = new AddressRepository();

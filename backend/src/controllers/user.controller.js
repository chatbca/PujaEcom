const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

class UserController {
  getCustomers = async (req, res, next) => {
    try {
      const page = req.query.page ? parseInt(req.query.page, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit, 10) : 10;
      const search = req.query.search?.trim();
      const skip = (page - 1) * limit;

      const where = {
        role: 'USER',
      };

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } },
        ];
      }

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            orders: {
              select: {
                id: true,
                totalAmount: true,
                createdAt: true,
                status: true,
              },
            },
          },
        }),
        prisma.user.count({ where }),
      ]);

      const customers = users.map((user) => {
        const totalOrders = user.orders.length;
        const totalSpent = user.orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          registeredAt: user.createdAt,
          totalOrders,
          totalSpent,
          isBlocked: user.isBlocked,
          lifetimeValue: Number(user.lifetimeValue || totalSpent || 0),
        };
      });

      res.status(200).json({
        status: 'success',
        total,
        page,
        pages: Math.ceil(total / limit),
        data: { customers },
      });
    } catch (error) {
      next(error);
    }
  };

  toggleBlockCustomer = async (req, res, next) => {
    try {
      const { id } = req.params;
      const { isBlocked } = req.body;

      if (typeof isBlocked !== 'boolean') {
        return next(new AppError('isBlocked must be a boolean value', 400));
      }

      const user = await prisma.user.update({
        where: { id },
        data: { isBlocked },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          isBlocked: true,
        },
      });

      res.status(200).json({
        status: 'success',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  };

  updateMe = async (req, res, next) => {
    try {
      const { name, email, phone } = req.body;
      const dataToUpdate = {};
      if (name) dataToUpdate.name = name;
      if (email) dataToUpdate.email = email;
      if (phone) dataToUpdate.phone = phone;

      // Unique validation
      if (email && email !== req.user.email) {
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
          return next(new AppError('Email address already in use', 400));
        }
      }
      if (phone && phone !== req.user.phone) {
        const existing = await prisma.user.findUnique({ where: { phone } });
        if (existing) {
          return next(new AppError('Phone number already in use', 400));
        }
      }

      const updatedUser = await prisma.user.update({
        where: { id: req.user.id },
        data: dataToUpdate,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          createdAt: true,
        },
      });

      res.status(200).json({
        status: 'success',
        data: { user: updatedUser },
      });
    } catch (error) {
      next(error);
    }
  };

  getCustomerNotes = async (req, res, next) => {
    try {
      const { id } = req.params;
      const notes = await prisma.customerNote.findMany({
        where: { customerId: id },
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: { select: { id: true, name: true, email: true } },
        },
      });
      res.status(200).json({
        status: 'success',
        data: { notes },
      });
    } catch (error) {
      next(error);
    }
  };

  createCustomerNote = async (req, res, next) => {
    try {
      const { id } = req.params;
      const { note } = req.body;

      if (!note || !note.trim()) {
        return next(new AppError('Note content cannot be empty', 400));
      }

      const newNote = await prisma.customerNote.create({
        data: {
          customerId: id,
          note: note.trim(),
          createdById: req.user.id,
        },
        include: {
          createdBy: { select: { id: true, name: true, email: true } },
        },
      });

      res.status(201).json({
        status: 'success',
        data: { note: newNote },
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new UserController();


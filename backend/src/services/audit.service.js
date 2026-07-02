const prisma = require('../config/prisma');

class AuditService {
  async log(actorId, action, entityType, entityId, payload = {}, req = null) {
    try {
      let ipAddress = null;
      let userAgent = null;
      if (req) {
        ipAddress = req.ip || req.connection?.remoteAddress || null;
        userAgent = req.headers?.['user-agent'] || null;
      }

      await prisma.auditLog.create({
        data: {
          actorId,
          action,
          entityType,
          entityId,
          payload,
          ipAddress,
          userAgent,
        },
      });
    } catch (error) {
      console.error('Failed to write audit log:', error);
    }
  }
}

module.exports = new AuditService();

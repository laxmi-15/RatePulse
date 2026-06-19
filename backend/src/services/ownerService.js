const prisma = require('../config/prismaClient');

class OwnerService {
  async getOwnerStoreStats(userId) {
    const store = await prisma.store.findUnique({
      where: { ownerId: userId },
      include: {
        ratings: true
      }
    });

    if (!store) {
      const error = new Error('You do not own any store in the system.');
      error.status = 404;
      throw error;
    }

    const totalRatingsCount = store.ratings.length;
    const averageRating = totalRatingsCount > 0
      ? store.ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatingsCount
      : 0;

    return {
      storeId: store.id,
      storeName: store.name,
      address: store.address,
      email: store.email,
      averageRating: Number(averageRating.toFixed(2)),
      ratingsCount: totalRatingsCount
    };
  }

  async getUsersWhoRatedStore(userId) {
    const store = await prisma.store.findUnique({
      where: { ownerId: userId }
    });

    if (!store) {
      const error = new Error('You do not own any store in the system.');
      error.status = 404;
      throw error;
    }

    const ratings = await prisma.rating.findMany({
      where: { storeId: store.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            address: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Format output
    return ratings.map(r => ({
      ratingId: r.id,
      rating: r.rating,
      ratedAt: r.createdAt,
      user: r.user
    }));
  }
}

module.exports = new OwnerService();

const prisma = require('../config/prismaClient');

class StoreService {
  async listStoresForUser(userId, { search = '', page = 1, limit = 10 }) {
    const parsedPage = Math.max(parseInt(page, 10) || 1, 1);
    const parsedLimit = Math.max(parseInt(limit, 10) || 10, 1);
    const skip = (parsedPage - 1) * parsedLimit;

    // Search query: search by name or address
    const where = search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } }
      ]
    } : {};

    // Get matching stores
    const [stores, totalCount] = await Promise.all([
      prisma.store.findMany({
        where,
        include: {
          ratings: true
        },
        skip,
        take: parsedLimit,
        orderBy: { name: 'asc' }
      }),
      prisma.store.count({ where })
    ]);

    // Map through stores to calculate:
    // - overallRating (average rating score)
    // - userRating (rating submitted by this specific user, if any)
    const storesMapped = stores.map(store => {
      const ratings = store.ratings || [];
      const totalRatingsCount = ratings.length;
      const overallRating = totalRatingsCount > 0
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatingsCount
        : 0;

      const userRatingRecord = ratings.find(r => r.userId === userId);
      const userRating = userRatingRecord ? userRatingRecord.rating : null;

      return {
        id: store.id,
        name: store.name,
        address: store.address,
        overallRating: Number(overallRating.toFixed(2)),
        ratingsCount: totalRatingsCount,
        userRating // Null if this user hasn't rated yet
      };
    });

    return {
      stores: storesMapped,
      pagination: {
        total: totalCount,
        page: parsedPage,
        limit: parsedLimit,
        pages: Math.ceil(totalCount / parsedLimit)
      }
    };
  }
}

module.exports = new StoreService();

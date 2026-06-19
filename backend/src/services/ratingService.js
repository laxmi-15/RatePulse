const prisma = require('../config/prismaClient');

class RatingService {
  async submitOrModifyRating(userId, storeId, ratingValue) {
    const parsedStoreId = parseInt(storeId, 10);
    const parsedRating = parseInt(ratingValue, 10);

    // Verify store exists
    const store = await prisma.store.findUnique({
      where: { id: parsedStoreId }
    });
    if (!store) {
      const error = new Error('Store not found.');
      error.status = 404;
      throw error;
    }

    // Upsert rating (user can only have 1 rating per store)
    const ratingRecord = await prisma.rating.upsert({
      where: {
        userId_storeId: {
          userId,
          storeId: parsedStoreId
        }
      },
      update: {
        rating: parsedRating
      },
      create: {
        userId,
        storeId: parsedStoreId,
        rating: parsedRating
      }
    });

    return ratingRecord;
  }
}

module.exports = new RatingService();

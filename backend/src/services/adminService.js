const bcrypt = require('bcryptjs');
const prisma = require('../config/prismaClient');

class AdminService {
  async addStore({ name, email, address, ownerId }) {
    // If ownerId is provided, verify they are a STORE_OWNER and don't already own a store
    if (ownerId) {
      const parsedOwnerId = parseInt(ownerId, 10);
      const owner = await prisma.user.findUnique({ where: { id: parsedOwnerId } });
      if (!owner) {
        const error = new Error('Selected store owner user does not exist.');
        error.status = 404;
        throw error;
      }
      if (owner.role !== 'STORE_OWNER') {
        const error = new Error('User is not a Store Owner.');
        error.status = 400;
        throw error;
      }
      const existingStore = await prisma.store.findUnique({ where: { ownerId: parsedOwnerId } });
      if (existingStore) {
        const error = new Error('Selected Store Owner already owns another store.');
        error.status = 400;
        throw error;
      }
    }

    const store = await prisma.store.create({
      data: {
        name,
        email,
        address,
        ownerId: ownerId ? parseInt(ownerId, 10) : null
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    return store;
  }

  async addUser({ name, email, password, address, role }) {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      const error = new Error('Email is already registered.');
      error.status = 409;
      throw error;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        address,
        role
      },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true
      }
    });

    return user;
  }

  async getDashboardStats() {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      prisma.user.count(),
      prisma.store.count(),
      prisma.rating.count()
    ]);

    return {
      totalUsers,
      totalStores,
      totalRatings
    };
  }

  async listStores({ search = '', page = 1, limit = 10, sortBy = 'name', sortOrder = 'asc' }) {
    const parsedPage = Math.max(parseInt(page, 10) || 1, 1);
    const parsedLimit = Math.max(parseInt(limit, 10) || 10, 1);
    const skip = (parsedPage - 1) * parsedLimit;

    // Search query object
    const where = search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } }
      ]
    } : {};

    // Get all matching stores (we compute the ratings and sort them)
    // To support clean pagination and sorting by average rating, let's fetch matching stores
    const stores = await prisma.store.findMany({
      where,
      include: {
        ratings: true,
        owner: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    // Compute average ratings
    const storesWithRating = stores.map(store => {
      const totalRatingsCount = store.ratings.length;
      const averageRating = totalRatingsCount > 0
        ? store.ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatingsCount
        : 0;

      // Keep only metadata needed
      const { ratings, ...storeData } = store;
      return {
        ...storeData,
        averageRating: Number(averageRating.toFixed(2)),
        ratingsCount: totalRatingsCount
      };
    });

    // Sort in memory (convenient for computed rating sorting)
    storesWithRating.sort((a, b) => {
      let fieldA = a[sortBy];
      let fieldB = b[sortBy];

      if (sortBy === 'averageRating') {
        fieldA = a.averageRating;
        fieldB = b.averageRating;
      }

      if (typeof fieldA === 'string') {
        fieldA = fieldA.toLowerCase();
        fieldB = fieldB.toLowerCase();
      }

      if (fieldA < fieldB) return sortOrder === 'asc' ? -1 : 1;
      if (fieldA > fieldB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    // Paginate
    const paginatedStores = storesWithRating.slice(skip, skip + parsedLimit);
    const totalCount = storesWithRating.length;

    return {
      stores: paginatedStores,
      pagination: {
        total: totalCount,
        page: parsedPage,
        limit: parsedLimit,
        pages: Math.ceil(totalCount / parsedLimit)
      }
    };
  }

  async listUsers({ search = '', page = 1, limit = 10, sortBy = 'name', sortOrder = 'asc' }) {
    const parsedPage = Math.max(parseInt(page, 10) || 1, 1);
    const parsedLimit = Math.max(parseInt(limit, 10) || 10, 1);
    const skip = (parsedPage - 1) * parsedLimit;

    let orConditions = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { address: { contains: search, mode: 'insensitive' } }
    ];

    if (['ADMIN', 'USER', 'STORE_OWNER'].includes(search.toUpperCase())) {
      orConditions.push({
        role: {
          equals: search.toUpperCase()
        }
      });
    }

    const where = search
      ? { OR: orConditions }
      : {};

    // Sort order mapping
    const orderBy = {};
    if (['name', 'email', 'address', 'role', 'createdAt'].includes(sortBy)) {
      orderBy[sortBy] = sortOrder === 'asc' ? 'asc' : 'desc';
    } else {
      orderBy['name'] = 'asc';
    }

    const [users, totalCount] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          address: true,
          role: true,
          createdAt: true
        },
        orderBy,
        skip,
        take: parsedLimit
      }),
      prisma.user.count({ where })
    ]);

    return {
      users,
      pagination: {
        total: totalCount,
        page: parsedPage,
        limit: parsedLimit,
        pages: Math.ceil(totalCount / parsedLimit)
      }
    };
  }

  async getUserDetails(userId) {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId, 10) },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        store: {
          select: {
            id: true,
            name: true,
            email: true,
            address: true
          }
        },
        ratings: {
          include: {
            store: {
              select: { id: true, name: true, address: true }
            }
          }
        }
      }
    });

    if (!user) {
      const error = new Error('User not found.');
      error.status = 404;
      throw error;
    }

    return user;
  }
}

module.exports = new AdminService();

function errorHandler(err, req, res, next) {
  console.error('Error occurred:', err);

  let status = err.status || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || undefined;

  // Handle Prisma unique constraint error (P2002)
  if (err.code === 'P2002') {
    status = 409;
    const targetFields = err.meta && err.meta.target ? err.meta.target.join(', ') : 'field';
    message = `A record with this ${targetFields} already exists.`;
  }

  // Handle Prisma relation/foreign key error (P2003)
  if (err.code === 'P2003') {
    status = 400;
    message = 'Invalid relation reference. Foreign key constraint failed.';
  }

  // Handle Prisma record not found error (P2025)
  if (err.code === 'P2025') {
    status = 404;
    message = err.meta && err.meta.cause ? err.meta.cause : 'Record not found.';
  }

  res.status(status).json({
    status: 'error',
    message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
}

module.exports = errorHandler;

export function httpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export function requireDatabase() {
  // Importing mongoose here keeps controllers explicit about DB availability.
  // The check prevents writes from hanging when MongoDB is not connected.
  return import('mongoose').then(({ default: mongoose }) => {
    if (mongoose.connection.readyState !== 1) {
      throw httpError(503, 'Database unavailable. Check the MongoDB connection and try again.');
    }
  });
}

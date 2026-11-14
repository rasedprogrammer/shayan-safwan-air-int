/**
 * Standardized API Response class
 */
class ApiResponse {
  constructor(statusCode, data, message = 'Success') {
    this.statusCode = statusCode;
    this.success    = statusCode < 400;
    this.message    = message;
    this.data       = data;
    this.timestamp  = new Date().toISOString();
  }

  static success(res, data, message = 'Success', statusCode = 200) {
    return res.status(statusCode).json(new ApiResponse(statusCode, data, message));
  }

  static created(res, data, message = 'Created successfully') {
    return res.status(201).json(new ApiResponse(201, data, message));
  }

  static paginated(res, data, total, page, limit, message = 'Success') {
    return res.status(200).json({
      success:    true,
      message,
      data,
      pagination: { total, page: +page, limit: +limit, pages: Math.ceil(total / limit) },
      timestamp:  new Date().toISOString(),
    });
  }
}

module.exports = ApiResponse;

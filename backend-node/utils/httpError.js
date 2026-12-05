class HttpError extends Error {
  constructor(status, detail) {
    super(detail);
    this.status = status;   // e.g. 401
    this.detail = detail;   // e.g. "Invalid email or password"
  }
}
module.exports = HttpError;
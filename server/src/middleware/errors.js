const { ZodError } = require('zod');

class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const flat = result.error.flatten();
      const fields = {};
      for (const [key, messages] of Object.entries(flat.fieldErrors)) {
        if (messages && messages.length) fields[key] = messages[0];
      }
      for (const message of flat.formErrors) {
        if (!fields._form) fields._form = message;
      }
      return res.status(422).json({ error: 'Please fix the highlighted fields and try again.', fields });
    }
    if (source === 'query') req.validatedQuery = result.data;
    else req[source] = result.data;
    return next();
  };
}

function errorHandler(err, req, res, next) {
  // If a multipart upload was saved before the request failed validation, remove the orphaned file.
  if (req.file && req.file.path) {
    try {
      require('node:fs').unlinkSync(req.file.path);
    } catch {
      /* ignore */
    }
  }

  if (res.headersSent) return next(err);

  if (err instanceof HttpError) {
    const payload = { error: err.message };
    if (err.fields) payload.fields = err.fields;
    return res.status(err.status).json(payload);
  }

  if (err instanceof ZodError) {
    const fields = {};
    for (const issue of err.issues) {
      const key = issue.path.join('.') || '_form';
      if (!fields[key]) fields[key] = issue.message;
    }
    return res.status(422).json({ error: 'Please fix the highlighted fields and try again.', fields });
  }

  // Multer errors
  if (err && err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Cover image is too large. The maximum size is 5 MB.' });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE' || err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ error: 'Only one cover image can be uploaded.' });
    }
    return res.status(400).json({ error: 'The file upload could not be processed. Please try again.' });
  }

  // SQLite constraint errors
  if (err && typeof err.message === 'string') {
    if (err.message.includes('UNIQUE constraint failed: users.email')) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    if (err.message.includes('UNIQUE constraint failed: feedback.request_id')) {
      return res.status(409).json({ error: 'Feedback has already been submitted for this request.' });
    }
    if (err.message.includes('FOREIGN KEY constraint failed')) {
      return res.status(400).json({ error: 'One of the referenced records no longer exists.' });
    }
  }

  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid request data.' });
  }

  console.error(`[error] ${req.method} ${req.originalUrl}:`, err);
  return res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
}

function notFoundApi(req, res) {
  res.status(404).json({ error: 'API route not found.' });
}

module.exports = { HttpError, asyncHandler, validate, errorHandler, notFoundApi };

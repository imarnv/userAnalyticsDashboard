const AppError = require('../AppError');

describe('AppError', () => {
  it('creates an error with message and status code', () => {
    const err = new AppError('Not found', 404);
    expect(err.message).toBe('Not found');
    expect(err.statusCode).toBe(404);
    expect(err.isOperational).toBe(true);
    expect(err.name).toBe('AppError');
  });

  it('defaults isOperational to true', () => {
    const err = new AppError('Bad request', 400);
    expect(err.isOperational).toBe(true);
  });

  it('allows isOperational to be set to false', () => {
    const err = new AppError('Internal error', 500, false);
    expect(err.isOperational).toBe(false);
  });

  it('is an instance of Error', () => {
    const err = new AppError('test', 400);
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(AppError);
  });

  it('captures a stack trace', () => {
    const err = new AppError('test', 500);
    expect(err.stack).toBeDefined();
    expect(err.stack).toContain('AppError');
  });
});

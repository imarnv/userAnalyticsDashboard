describe('logger', () => {
  let logger;
  const originalEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
    jest.restoreAllMocks();
  });

  beforeEach(() => {
    jest.resetModules();
  });

  it('info() calls console.log', () => {
    const spy = jest.spyOn(console, 'log').mockImplementation();
    logger = require('../logger');
    logger.info('test message', { key: 'val' });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0]).toContain('test message');
  });

  it('warn() calls console.warn', () => {
    const spy = jest.spyOn(console, 'warn').mockImplementation();
    logger = require('../logger');
    logger.warn('warning');
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('error() calls console.error', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation();
    logger = require('../logger');
    logger.error('err msg');
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('debug() calls console.debug in non-production', () => {
    process.env.NODE_ENV = 'development';
    const spy = jest.spyOn(console, 'debug').mockImplementation();
    logger = require('../logger');
    logger.debug('debug msg');
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('formats as JSON when NODE_ENV=production', () => {
    process.env.NODE_ENV = 'production';
    const spy = jest.spyOn(console, 'log').mockImplementation();
    logger = require('../logger');
    logger.info('prod message', { id: 1 });
    const output = spy.mock.calls[0][0];
    const parsed = JSON.parse(output);
    expect(parsed.level).toBe('INFO');
    expect(parsed.message).toBe('prod message');
    expect(parsed.id).toBe(1);
  });

  it('formats as human-readable in development', () => {
    process.env.NODE_ENV = 'development';
    const spy = jest.spyOn(console, 'log').mockImplementation();
    logger = require('../logger');
    logger.info('dev message');
    const output = spy.mock.calls[0][0];
    expect(output).toContain('[INFO]');
    expect(output).toContain('dev message');
  });
});

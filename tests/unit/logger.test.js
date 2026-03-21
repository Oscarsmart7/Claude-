describe('logger', () => {
  let stdoutSpy, stderrSpy;

  beforeEach(() => {
    stdoutSpy = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);
    stderrSpy = jest.spyOn(process.stderr, 'write').mockImplementation(() => true);
    jest.resetModules(); // re-require so LOG_LEVEL env var is picked up fresh
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
    stderrSpy.mockRestore();
    delete process.env.LOG_LEVEL;
  });

  function loadLogger() {
    return require('../../src/utils/logger');
  }

  test('info() writes to stdout', () => {
    const logger = loadLogger();
    logger.info('hello');
    expect(stdoutSpy).toHaveBeenCalled();
    expect(stderrSpy).not.toHaveBeenCalled();
  });

  test('error() writes to stderr', () => {
    const logger = loadLogger();
    logger.error('boom');
    expect(stderrSpy).toHaveBeenCalled();
    expect(stdoutSpy).not.toHaveBeenCalled();
  });

  test('warn() writes to stdout', () => {
    const logger = loadLogger();
    logger.warn('careful');
    expect(stdoutSpy).toHaveBeenCalled();
  });

  test('output is valid JSON', () => {
    const logger = loadLogger();
    logger.info('test message');
    const raw = stdoutSpy.mock.calls[0][0];
    expect(() => JSON.parse(raw)).not.toThrow();
  });

  test('log entry contains timestamp, level, and message fields', () => {
    const logger = loadLogger();
    logger.info('structured');
    const entry = JSON.parse(stdoutSpy.mock.calls[0][0]);
    expect(entry.timestamp).toBeDefined();
    expect(entry.level).toBe('info');
    expect(entry.message).toBe('structured');
  });

  test('meta fields are merged into the log entry', () => {
    const logger = loadLogger();
    logger.info('with meta', { requestId: 'abc-123' });
    const entry = JSON.parse(stdoutSpy.mock.calls[0][0]);
    expect(entry.requestId).toBe('abc-123');
  });

  test('debug() is suppressed when LOG_LEVEL=info (default)', () => {
    process.env.LOG_LEVEL = 'info';
    const logger = loadLogger();
    logger.debug('quiet');
    expect(stdoutSpy).not.toHaveBeenCalled();
  });

  test('debug() is emitted when LOG_LEVEL=debug', () => {
    process.env.LOG_LEVEL = 'debug';
    const logger = loadLogger();
    logger.debug('verbose');
    expect(stdoutSpy).toHaveBeenCalled();
    const entry = JSON.parse(stdoutSpy.mock.calls[0][0]);
    expect(entry.level).toBe('debug');
  });
});

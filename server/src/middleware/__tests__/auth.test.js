const jwt = require('jsonwebtoken');

jest.mock('../../prisma', () => ({
  users: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
  },
}));

jest.mock('../../utils/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
}));

const prisma = require('../../prisma');
const { requireAuth } = require('../auth');

function mockReqResNext(headers = {}, env = {}) {
  const req = { headers, user: undefined };
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };
  const next = jest.fn();
  return { req, res, next };
}

describe('auth middleware', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    jest.clearAllMocks();
  });

  describe('no token provided', () => {
    it('returns 401 when no Authorization header', async () => {
      const { req, res, next } = mockReqResNext();
      await requireAuth(req, res, next);
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ error: 'Access token required' })
      );
    });

    it('returns 401 for malformed Authorization header', async () => {
      const { req, res, next } = mockReqResNext({ authorization: 'Basic token' });
      await requireAuth(req, res, next);
      expect(res.status).toHaveBeenCalledWith(401);
    });
  });

  describe('dev auth bypass', () => {
    it('auto-authenticates in development when DEV_AUTH_BYPASS=true', async () => {
      process.env.NODE_ENV = 'development';
      process.env.DEV_AUTH_BYPASS = 'true';
      const devUser = { user_id: 1, first_name: 'Dev', last_name: 'User', email: 'dev@test.com', auth_provider: 'email' };
      prisma.users.findFirst.mockResolvedValue(devUser);

      const { req, res, next } = mockReqResNext();
      await requireAuth(req, res, next);

      expect(req.user).toEqual(devUser);
      expect(next).toHaveBeenCalled();
    });

    it('returns 401 when DEV_AUTH_BYPASS=true but no user in DB', async () => {
      process.env.NODE_ENV = 'development';
      process.env.DEV_AUTH_BYPASS = 'true';
      prisma.users.findFirst.mockResolvedValue(null);

      const { req, res, next } = mockReqResNext();
      await requireAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });
  });

  describe('valid token', () => {
    it('authenticates user with valid JWT', async () => {
      const secret = 'test_secret';
      process.env.JWT_SECRET = secret;
      const token = jwt.sign({ userId: 5 }, secret);
      const mockUser = { user_id: 5, first_name: 'Alice', last_name: 'S', email: 'a@b.com', auth_provider: 'email' };
      prisma.users.findUnique.mockResolvedValue(mockUser);

      const { req, res, next } = mockReqResNext({ authorization: `Bearer ${token}` });
      await requireAuth(req, res, next);

      expect(req.user).toEqual(mockUser);
      expect(next).toHaveBeenCalled();
    });

    it('returns 401 when user not found in DB', async () => {
      const secret = 'test_secret';
      process.env.JWT_SECRET = secret;
      const token = jwt.sign({ userId: 99 }, secret);
      prisma.users.findUnique.mockResolvedValue(null);

      const { req, res, next } = mockReqResNext({ authorization: `Bearer ${token}` });
      await requireAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ error: 'User not found' })
      );
    });
  });

  describe('invalid token', () => {
    it('returns 401 for expired token', async () => {
      const secret = 'test_secret';
      process.env.JWT_SECRET = secret;
      const token = jwt.sign({ userId: 1 }, secret, { expiresIn: '-1s' });

      const { req, res, next } = mockReqResNext({ authorization: `Bearer ${token}` });
      await requireAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ error: 'Token expired' })
      );
    });

    it('returns 401 for tampered token', async () => {
      process.env.JWT_SECRET = 'real_secret';
      const token = jwt.sign({ userId: 1 }, 'wrong_secret');

      const { req, res, next } = mockReqResNext({ authorization: `Bearer ${token}` });
      await requireAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ error: 'Invalid token' })
      );
    });

    it('returns 401 for token with invalid userId', async () => {
      const secret = 'test_secret';
      process.env.JWT_SECRET = secret;
      const token = jwt.sign({ userId: -1 }, secret);

      const { req, res, next } = mockReqResNext({ authorization: `Bearer ${token}` });
      await requireAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ error: 'Invalid token payload' })
      );
    });
  });
});

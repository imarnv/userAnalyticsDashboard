jest.mock('../../services/userService', () => ({
  getUserProfile: jest.fn(),
  getDemoUserProfile: jest.fn(),
}));

jest.mock('../../utils/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
}));

const controller = require('../userController');
const service = require('../../services/userService');

function mockReqResNext(overrides = {}) {
  const req = { query: {}, user: { user_id: 1 }, ...overrides };
  const res = { json: jest.fn(), status: jest.fn().mockReturnThis() };
  const next = jest.fn();
  return { req, res, next };
}

describe('userController', () => {
  afterEach(() => jest.clearAllMocks());

  describe('getUser', () => {
    it('returns user profile for authenticated user', async () => {
      const mockUser = { user_id: 1, first_name: 'Test' };
      service.getUserProfile.mockResolvedValue(mockUser);
      const { req, res, next } = mockReqResNext();

      await controller.getUser(req, res, next);

      expect(service.getUserProfile).toHaveBeenCalledWith({ user_id: 1 }, null);
      expect(res.json).toHaveBeenCalledWith({ success: true, data: mockUser });
    });

    it('passes numeric id when query.id is present', async () => {
      const mockUser = { user_id: 5, first_name: 'Other' };
      service.getUserProfile.mockResolvedValue(mockUser);
      const { req, res, next } = mockReqResNext({ query: { id: '5' } });

      await controller.getUser(req, res, next);

      expect(service.getUserProfile).toHaveBeenCalledWith({ user_id: 1 }, 5);
    });

    it('returns 400 for invalid user ID', async () => {
      const { req, res, next } = mockReqResNext({ query: { id: 'abc' } });

      await controller.getUser(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false })
      );
    });

    it('returns 400 for negative user ID', async () => {
      const { req, res, next } = mockReqResNext({ query: { id: '-5' } });

      await controller.getUser(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('calls next on service error', async () => {
      service.getUserProfile.mockRejectedValue(new Error('DB error'));
      const { req, res, next } = mockReqResNext();

      await controller.getUser(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('getDemoUser', () => {
    it('returns demo profile', async () => {
      const mockUser = { user_id: 1, first_name: 'Demo' };
      service.getDemoUserProfile.mockReturnValue(mockUser);
      const { req, res, next } = mockReqResNext();

      await controller.getDemoUser(req, res, next);

      expect(res.json).toHaveBeenCalledWith({ success: true, data: mockUser });
    });
  });
});

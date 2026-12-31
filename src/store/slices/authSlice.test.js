import { configureStore } from '@reduxjs/toolkit';
import authReducer, { checkAuth } from './authSlice';

const mockGetProfile = jest.fn();
const mockGetRoleByIdForAuth = jest.fn();

jest.mock('../api/baseApi', () => ({
  baseApi: { util: { resetApiState: jest.fn() } },
}));

jest.mock('../api/authApi', () => ({
  authApi: {
    endpoints: {
      getProfile: {
        initiate: (...args) => mockGetProfile(...args),
      },
      getRoleByIdForAuth: {
        initiate: (...args) => mockGetRoleByIdForAuth(...args),
      },
    },
  },
}));

jest.mock('../../services/oneSignalPush', () => ({
  logoutOneSignal: jest.fn(),
}));

jest.mock('react-toastify', () => ({
  toast: { success: jest.fn(), warn: jest.fn() },
}));

describe('authorization hydration', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('token', 'test-token');
    jest.clearAllMocks();
    mockGetProfile.mockReturnValue(async () => ({
      data: {
        data: {
          id: 1,
          name: 'Admin',
          role: { id: 3 },
          permissions: ['Lead_Read', { name: 'dba create' }],
        },
      },
      meta: { status: 200, headers: {} },
    }));
  });

  test('normalizes profile permissions without a second role request', async () => {
    const store = configureStore({ reducer: { auth: authReducer } });

    await store.dispatch(checkAuth());

    expect(store.getState().auth.permissions).toEqual(['lead-read', 'dba-create']);
    expect(store.getState().auth.permissionsReady).toBe(true);
    expect(mockGetProfile).toHaveBeenCalledTimes(1);
    expect(mockGetRoleByIdForAuth).not.toHaveBeenCalled();
  });
});

/**
 * Auth slice barrel — domain data lives in RTK Query (store/api).
 */
export { default as authReducer } from './authSlice';
export {
  checkAuth,
  loginUser,
  logoutUser,
  refreshPermissions,
  getProfile,
  updateProfile,
  forgotPassword,
  resetPassword,
  setCredentials,
  setPermissions,
  setLoading,
  logoutAction,
  refreshPermissionsSuccess,
  impersonateUser,
  leaveImpersonation,
  refreshAuthProfile,
  isSameUser,
  getUserId,
} from './authSlice';

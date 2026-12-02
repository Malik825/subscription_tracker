import { useCheckAuthQuery } from "@/api/authApi";

/**
 * Custom hook to access authentication state
 * Reads directly from authApi RTK Query cache
 * This replaces the old Redux authSlice approach
 */
export const useAuth = () => {
  const { data, isLoading, isFetching, isError, error, refetch } =
    useCheckAuthQuery();

  const user = data?.data?.user;
  const isUnauthorized =
    isError &&
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    error.status === 401;
  const isAuthenticated = !!user && !isUnauthorized;

  return {
    user,
    isAuthenticated,
    isLoading: isLoading || (isFetching && !user),
    error,
    refetch,
  };
};

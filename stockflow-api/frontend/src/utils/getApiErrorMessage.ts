import axios from 'axios';

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    const responseErrors = error.response?.data?.errors;
    const responseMessage = error.response?.data?.message;

    if (Array.isArray(responseErrors) && responseErrors.length > 0) {
      const firstError = responseErrors[0];

      if (typeof firstError?.message === 'string' && typeof firstError?.field === 'string' && firstError.field.length > 0) {
        return `${firstError.field}: ${firstError.message}`;
      }

      if (typeof firstError?.message === 'string') {
        return firstError.message;
      }
    }

    if (typeof responseMessage === 'string' && responseMessage.trim().length > 0) {
      if (responseMessage === 'Validation error' && Array.isArray(responseErrors) && responseErrors.length > 1) {
        return responseErrors
          .map((item: { field?: string; message?: string }) => {
            if (item.field && item.message) {
              return `${item.field}: ${item.message}`;
            }

            return item.message ?? '';
          })
          .filter(Boolean)
          .join(' | ');
      }

      return responseMessage;
    }

    if (error.response?.status === 401) {
      return 'Your session expired. Please sign in again.';
    }

    if (error.response?.status === 403) {
      return 'You do not have permission to perform this action.';
    }

    if (error.response?.status === 404) {
      return 'The requested resource was not found.';
    }

    if (error.response?.status === 409) {
      return 'There is already a record with the same data.';
    }
  }

  return fallback;
}
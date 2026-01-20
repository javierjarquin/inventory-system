import axios from 'axios';

export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const messageFromResponse = (error.response?.data as { message?: string })?.message;
    if (typeof messageFromResponse === 'string') {
      return messageFromResponse;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};

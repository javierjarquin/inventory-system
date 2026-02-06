import { META_EMPTY } from '../constants/messages';

export interface ApiResponse<T> {
  data: T;
  meta: Record<string, unknown>;
}

export const buildResponse = <T>(
  data: T,
  meta: Record<string, unknown> = META_EMPTY,
): ApiResponse<T> => ({
  data,
  meta,
});

export { Detail } from './Detail';
export type { DetailOptions } from './DetailOptions';

import type { Detail } from './Detail';
import { DetailOptions } from './DetailOptions';
import { ShoeDetail, ShoeOptions } from './ShoeDetail';

/**
 * Create a detail from the given options.
 * Only shoe details are currently supported, so `options.shape` is ignored.
 * @param options - Detail configuration parameters
 * @param group - Group to which the detail belongs
 */
export function getDetail(
  options: DetailOptions,
  group: string = 'default',
): Detail {
  return new ShoeDetail(options as ShoeOptions, group);
}

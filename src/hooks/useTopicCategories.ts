import { getTopicCategories } from '../api/discovery';
import { useAsyncEffect } from './useAsync';
import type { TopicCategoryInfo } from '../types/discovery';

/**
 * 话题分类列表，供筛选下拉复用。
 * 失败由 useAsyncEffect 统一提示，返回空列表让页面仍可筛选「未分类」。
 */
export function useTopicCategories() {
  const { data, loading } = useAsyncEffect<TopicCategoryInfo[]>(
    () => getTopicCategories(),
    [],
    { initialData: [] },
  );

  return { categories: data ?? [], loading };
}

import { useEffect } from 'react';

const BASE_TITLE = '浔众标 - 数据标注外包协作平台';

/**
 * 页面标题管理 hook
 * @param title 页面标题（不含站点名），传 undefined 使用默认标题
 */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} - 浔众标` : BASE_TITLE;
    return () => {
      document.title = BASE_TITLE;
    };
  }, [title]);
}

import { message } from 'antd';
import type { MessageInstance } from 'antd/es/message/interface';
import { useEffect } from 'react';
const DEFAULT_DURATION = 3;
let messageApi: MessageInstance | null = null;
export const MessageHolder = () => {
  const [api, contextHolder] = message.useMessage();
  useEffect(() => {
    messageApi = api;
    return () => {
      messageApi = null;
    };
  }, [api]);
  return <>{contextHolder}</>;
};

const AppMessage = {
  success: (content: string, duration = DEFAULT_DURATION) =>
    messageApi?.success({ content, duration }),

  error: (content: string, duration = DEFAULT_DURATION) =>
    messageApi?.error({ content, duration }),

  warning: (content: string, duration = DEFAULT_DURATION) =>
    messageApi?.warning({ content, duration }),

  info: (content: string, duration = DEFAULT_DURATION) =>
    messageApi?.info({ content, duration }),

  loading: (content: string, duration = 0) =>
    messageApi?.loading({ content, duration }),

  destroy: () => messageApi?.destroy(),
};

export default AppMessage;

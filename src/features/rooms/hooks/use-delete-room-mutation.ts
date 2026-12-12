import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { MutationHookOptions } from '@/lib/query/types';
import { useNotify } from '@/lib/notifications/use-notify';
import { BUILDING_QUERY_KEYS } from '@/features/buildings/constants/building.constants';
import { roomApi } from '../api/room.api';
import { ROOM_QUERY_KEYS } from '../constants/room.constants';

export const useDeleteRoomMutation = (options?: MutationHookOptions<void, string>) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation('rooms');
  const notify = useNotify();

  return useMutation({
    mutationFn: (id: string) => roomApi.deleteRoom(id),
    ...options,
    meta: { globalLoading: true, ...options?.meta },
    onSuccess: (data, variables, onMutateResult, context) => {
      const detailKey = ROOM_QUERY_KEYS.DETAIL(variables);
      void queryClient.cancelQueries({ queryKey: detailKey });
      queryClient.removeQueries({ queryKey: detailKey, exact: true });
      queryClient.invalidateQueries({
        queryKey: ROOM_QUERY_KEYS.ALL,
        predicate: (query) => query.queryKey[1] !== 'detail' || query.queryKey[2] !== variables,
      });
      queryClient.invalidateQueries({ queryKey: BUILDING_QUERY_KEYS.ALL });
      notify.success(t('delete.successMessage'));
      return options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
};

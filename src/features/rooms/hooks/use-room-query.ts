import { useQuery } from '@tanstack/react-query';
import { roomApi } from '../api/room.api';
import { ROOM_QUERY_KEYS } from '../constants/room.constants';
import type { RoomDetailDto } from '../types/room.dto';

export interface UseRoomQueryOptions {
  enabled?: boolean;
}

export const useRoomQuery = (id?: string, options?: UseRoomQueryOptions) =>
  useQuery<RoomDetailDto>({
    queryKey: ROOM_QUERY_KEYS.DETAIL(id),
    queryFn: () => {
      if (!id) throw new Error('Room ID is required');
      return roomApi.getRoom(id);
    },
    enabled: Boolean(id) && (options?.enabled ?? true),
    refetchOnMount: false,
  });

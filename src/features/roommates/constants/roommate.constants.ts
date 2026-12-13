import { Cigarette, Flame, Heart, Moon, Sparkles, Sun, Users } from 'lucide-react';
import type { ListParams } from '@/types/api';
import type { RoommateProfileFormData } from '../forms/roommate-profile.schema';
import type {
  MatchRequestListFilterDto,
  MatchRequestStatus,
  RoommateLifestyle,
  RoommateProfileSearchFilterDto,
} from '../types/roommate.dto';

export const ROOMMATE_QUERY_KEYS = {
  all: ['roommates'] as const,
  myProfile: () => [...ROOMMATE_QUERY_KEYS.all, 'my-profile'] as const,
  profiles: (params?: ListParams<RoommateProfileSearchFilterDto>) =>
    [...ROOMMATE_QUERY_KEYS.all, 'profiles', params] as const,
  profileDetail: (id: string) => [...ROOMMATE_QUERY_KEYS.all, 'detail', id] as const,
  matchRequests: (params?: ListParams<MatchRequestListFilterDto>) =>
    [...ROOMMATE_QUERY_KEYS.all, 'match-requests', params] as const,
};

export interface LifestyleConfigItem {
  key: keyof RoommateLifestyle;
  labelKey:
    | 'lifestyle.cleanAndTidy'
    | 'lifestyle.earlyBird'
    | 'lifestyle.nightOwl'
    | 'lifestyle.petFriendly'
    | 'lifestyle.smoking'
    | 'lifestyle.cooking'
    | 'lifestyle.guestsAllowed';
  icon: typeof Sparkles;
}

export const LIFESTYLE_ITEMS: LifestyleConfigItem[] = [
  { key: 'cleanAndTidy', labelKey: 'lifestyle.cleanAndTidy', icon: Sparkles },
  { key: 'earlyBird', labelKey: 'lifestyle.earlyBird', icon: Sun },
  { key: 'nightOwl', labelKey: 'lifestyle.nightOwl', icon: Moon },
  { key: 'petFriendly', labelKey: 'lifestyle.petFriendly', icon: Heart },
  { key: 'smoking', labelKey: 'lifestyle.smoking', icon: Cigarette },
  { key: 'cooking', labelKey: 'lifestyle.cooking', icon: Flame },
  { key: 'guestsAllowed', labelKey: 'lifestyle.guestsAllowed', icon: Users },
];

export const MATCH_REQUEST_STATUS_MAP: Record<
  MatchRequestStatus,
  {
    labelKey: 'status.pending' | 'status.accepted' | 'status.rejected' | 'status.withdrawn';
    variant: 'warning' | 'success' | 'error' | 'default';
  }
> = {
  pending: { labelKey: 'status.pending', variant: 'warning' },
  accepted: { labelKey: 'status.accepted', variant: 'success' },
  rejected: { labelKey: 'status.rejected', variant: 'error' },
  withdrawn: { labelKey: 'status.withdrawn', variant: 'default' },
};

export const ROOMMATE_PROFILE_API_ERROR_FIELD_MAP: Record<
  string,
  { field: keyof RoommateProfileFormData; messageKey: string }
> = {
  BUDGET_RANGE_INVALID: { field: 'budgetMax', messageKey: 'errors.budgetMaxBelowMin' },
  ROOMMATE_BUDGET_INVALID: { field: 'budgetMin', messageKey: 'errors.budgetInvalid' },
  ROOMMATE_BIO_REQUIRED: { field: 'bio', messageKey: 'errors.bioRequiredWhenVisible' },
  ROOMMATE_BIO_TOO_LONG: { field: 'bio', messageKey: 'errors.bioTooLong' },
  ROOMMATE_BIRTH_YEAR_INVALID: { field: 'birthYear', messageKey: 'errors.birthYearInvalid' },
  ROOMMATE_MOVE_IN_DATE_INVALID: { field: 'moveInOn', messageKey: 'errors.moveInDateInvalid' },
  ROOMMATE_OCCUPATION_TOO_LONG: { field: 'occupation', messageKey: 'errors.occupationTooLong' },
};

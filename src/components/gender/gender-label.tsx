import { useGenderLabel } from '@/hooks/use-gender-label';
import type { GenderKind } from '@/types/gender';

export interface GenderLabelProps {
  kind: GenderKind;
  value: string | null | undefined;
  className?: string;
}

export const GenderLabel = ({ kind, value, className }: GenderLabelProps) => {
  const { getGenderLabel } = useGenderLabel();
  const label = getGenderLabel(kind, value);

  if (!label) return null;

  return className ? <span className={className}>{label}</span> : <>{label}</>;
};

export interface RentProrateDays {
  activeDays: number;
  daysInMonth: number;
}

export const getRentProrateDays = (period: string, ratioText: string | null | undefined): RentProrateDays | null => {
  if (!ratioText) return null;
  const ratio = Number(ratioText);
  if (!Number.isFinite(ratio) || Math.abs(ratio - 1) < 1e-6) return null;
  const [year, month] = period.split('-').map(Number);
  if (!year || !month) return null;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const activeDays = Math.round(ratio * daysInMonth);
  return { activeDays, daysInMonth };
};

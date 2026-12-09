import { useEffect } from 'react';
import { useIsMutating } from '@tanstack/react-query';
import { LoadingOverlay } from './loading-overlay';

export const GlobalMutationOverlay = () => {
  const activeMutations = useIsMutating({
    predicate: (mutation) => Boolean(mutation.options.meta?.globalLoading) && !mutation.state.isPaused,
  });

  const isVisible = activeMutations > 0;

  useEffect(() => {
    if (!isVisible) return;

    const blockKeyboardInteraction = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopPropagation();
    };

    window.addEventListener('keydown', blockKeyboardInteraction, true);
    return () => {
      window.removeEventListener('keydown', blockKeyboardInteraction, true);
    };
  }, [isVisible]);

  return <LoadingOverlay visible={isVisible} isFixed onMouseDown={(event) => event.preventDefault()} />;
};

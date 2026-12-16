import { useEffect } from 'react';

/** Sets the browser tab title for a screen, so tabs and history are told apart. */
export function useTitle(title: string | undefined) {
  useEffect(() => {
    if (title) document.title = `${title} | CodeCollab`;
  }, [title]);
}

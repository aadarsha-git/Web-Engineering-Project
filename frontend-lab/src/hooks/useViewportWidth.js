import { useEffect, useState } from 'react';

/**
 * Track the viewport width and clean up the resize listener on unmount.
 *
 * StrictMode intentionally runs mount -> cleanup -> mount in development.
 * Because this effect returns its cleanup, the remount ends up with exactly
 * one active listener instead of two.
 */
export function useViewportWidth() {
  const [width, setWidth] = useState(() => window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return width;
}

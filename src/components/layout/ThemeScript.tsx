/**
 * Renders an inline script that sets .dark on <html> before first paint.
 * Reads localStorage "tm-theme"; falls back to prefers-color-scheme.
 * Must be placed at the top of <body> (or in <head>) to prevent FOUC.
 */
export function ThemeScript() {
  const script = `(function(){
    try {
      var stored = localStorage.getItem('tm-theme');
      if (stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
      }
    } catch(e) {}
  })();`;

  return (
    <script
      dangerouslySetInnerHTML={{ __html: script }}
      suppressHydrationWarning
    />
  );
}

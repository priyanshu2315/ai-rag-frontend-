/**
 * Prints the architecture diagram so the browser can save it as a PDF.
 *
 * The page's own frame shows the backend's URL, which is another origin, so
 * the app cannot print it. Instead the fetched HTML goes into a hidden frame
 * of this origin and that frame is printed:
 *   - `<base>` points back at the backend, so its relative links and assets
 *     still load;
 *   - the frame is sandboxed without `allow-scripts`, so nothing in the HTML
 *     runs here (it would otherwise see this app's storage and token);
 *     `allow-modals` is what lets `print()` open the dialog;
 *   - the page size is set to the diagram's full measured size, so the PDF is
 *     one page that looks like the screen, dark background included.
 *
 * Returns a function that removes the frame; it also goes once printing ends.
 */

/** The width the diagram is designed for (the page frame uses 1600 / 1240). */
const LAYOUT_WIDTH = 1600;
const LAYOUT_HEIGHT = 1240;

const PRINT_STYLE = `
  html, body { margin: 0 !important; }
  * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
`;

const prepareHtml = (html, baseUrl, title) => {
  const doc = new DOMParser().parseFromString(String(html ?? ''), 'text/html');
  // The sandbox already blocks them; dropping them also keeps them out of the PDF.
  doc.querySelectorAll('script').forEach((node) => node.remove());

  const base = doc.createElement('base');
  base.href = baseUrl;
  doc.head.prepend(base);

  const style = doc.createElement('style');
  style.textContent = PRINT_STYLE;
  doc.head.append(style);

  // Chrome names the saved file after the title.
  if (title) doc.title = title;

  return `<!doctype html>${doc.documentElement.outerHTML}`;
};

/** Content size once laid out at the design width, so nothing is cut off. */
const measure = (doc) => ({
  width: Math.max(LAYOUT_WIDTH, doc.documentElement.scrollWidth, doc.body?.scrollWidth ?? 0),
  height: Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight ?? 0, 1),
});

export const printArchitecture = (html, { baseUrl, title } = {}) => {
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-same-origin allow-modals');
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  Object.assign(frame.style, {
    position: 'fixed',
    left: '-10000px',
    top: '0',
    width: `${LAYOUT_WIDTH}px`,
    height: `${LAYOUT_HEIGHT}px`,
    border: '0',
  });

  let removed = false;
  const remove = () => {
    if (removed) return;
    removed = true;
    frame.remove();
  };

  frame.addEventListener('load', async () => {
    const win = frame.contentWindow;
    const doc = frame.contentDocument;
    if (removed || !win || !doc) return;

    // Web fonts change text widths, so measure only after they arrive.
    await doc.fonts?.ready;
    if (removed) return;

    const { width, height } = measure(doc);
    const page = doc.createElement('style');
    page.textContent = `@page { size: ${width}px ${height + 2}px; margin: 0; }`;
    doc.head.append(page);

    win.addEventListener('afterprint', remove, { once: true });
    win.focus();
    win.print();
  }, { once: true });

  frame.srcdoc = prepareHtml(html, baseUrl, title);
  document.body.append(frame);
  return remove;
};

export default printArchitecture;

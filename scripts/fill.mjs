// Puts one finished page into index.html. The build and "npm run dev" both use it, so they show the same thing.
export const fill = (template, { head, body }) => {
  const swap = (html, find, put) => {
    if (!find.test(html)) throw new Error(`${find} not found in index.html`);
    return html.replace(find, () => put);
  };
  return swap(swap(template, /<!--head-->[\s\S]*<!--\/head-->/, head), /<div id="root"><\/div>/, body);
};

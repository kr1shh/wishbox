/** Route `head` for the browser tab title, e.g. head: () => pageTitle('Everyone'). */
export const pageTitle = (title?: string) => ({
  meta: [{ title: title ? `${title} · WishBox` : 'WishBox' }],
});

// Teksten i notifikationen
export function message(books, today) {
  const by = b => b.author ? `${b.title} af ${b.author}` : b.title;
  return books.length === 1
    ? { title: `${books[0].title} er udkommet i dag!`, body: books[0].author ? `Af ${books[0].author}. God læselyst!` : 'God læselyst!', tag: 'udkommet-' + today }
    : { title: `${books.length} bøger er udkommet i dag!`, body: books.map(by).join('\n'), tag: 'udkommet-' + today };
}

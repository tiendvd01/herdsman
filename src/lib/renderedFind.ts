export function findText(text: string, query: string) {
  const literal = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return Array.from(text.matchAll(new RegExp(literal, 'giu')));
}

export function renderedMatches(element: HTMLElement, query: string, occurrence?: number) {
  if (!query) return [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes: { node: Text; start: number; end: number }[] = [];
  let text = '';
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    if (node.parentElement?.closest('[aria-hidden="true"], .sr-only, [hidden]')) continue;
    const start = text.length;
    text += node.data;
    nodes.push({ node, start, end: text.length });
  }
  const matches = findText(text, query);
  let index = 0;
  return (occurrence === undefined ? matches : matches.slice(occurrence, occurrence + 1)).map((match) => {
    const start = match.index;
    const end = start + match[0].length;
    while (nodes[index].end <= start) index++;
    const first = nodes[index];
    while (nodes[index].end < end) index++;
    const last = nodes[index];
    const range = document.createRange();
    range.setStart(first.node, start - first.start);
    range.setEnd(last.node, end - last.start);
    return range;
  });
}

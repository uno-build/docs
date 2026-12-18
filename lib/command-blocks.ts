import type { ShikiTransformer } from 'shiki';

// Code blocks of commands, written as ```bash command: a terminal, with a Terminal header and a
// black background, the text plain, not highlighted as code, the program (the first word of each
// line) in orange and a $ before each line, which docs.css draws, so that selecting or copying the
// block takes the commands alone. The code block of Fumadocs renders its own <pre>: it takes the
// title and the data-command of this one, but not its class, so the class goes on the lines.
export function transformerCommand(): ShikiTransformer {
  const isCommand = (meta: unknown) =>
    ((meta as { __raw?: string } | undefined)?.__raw ?? '').split(/\s+/).includes('command');
  return {
    name: 'uno:command',
    pre(node) {
      if (!isCommand(this.options.meta)) return;
      node.properties.title = 'Terminal';
      node.properties['data-command'] = true;
    },
    line(node) {
      if (isCommand(this.options.meta)) this.addClassToHast(node, 'command-line');
    },
    span(node, _line, col, _lineElement, token) {
      // The colours of docs.css instead of the ones of the syntax.
      if (!isCommand(this.options.meta)) return;
      delete node.properties.style;
      if (col === 0 && token.content.trim()) this.addClassToHast(node, 'command-program');
    },
  };
}

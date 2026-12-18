import type { ShikiTransformer } from 'shiki';

// Code blocks of commands, written as ```bash command: a terminal, with a Terminal header and a
// black background, the text plain, not highlighted as code, the program (the first word of each
// line) in orange and a $ before each line, which docs.css draws, so that selecting or copying the
// block takes the commands alone. The code block of Fumadocs renders its own <pre>: it takes the
// title and the data-command of this one, but not its class, so the class goes on the lines.
// A line after one that ends in \ continues its command: no $ and no program.
export function transformerCommand(): ShikiTransformer {
  const isCommand = (meta: unknown) =>
    ((meta as { __raw?: string } | undefined)?.__raw ?? '').split(/\s+/).includes('command');
  // Lines are counted from 1, as Shiki passes them.
  const continues = (source: string, line: number) =>
    source.split('\n')[line - 2]?.trimEnd().endsWith('\\') ?? false;
  return {
    name: 'uno:command',
    pre(node) {
      if (!isCommand(this.options.meta)) return;
      node.properties.title = 'Terminal';
      node.properties['data-command'] = true;
    },
    line(node, line) {
      if (!isCommand(this.options.meta)) return;
      this.addClassToHast(node, 'command-line');
      if (continues(this.source, line)) this.addClassToHast(node, 'command-continuation');
    },
    span(node, line, col, _lineElement, token) {
      // The colours of docs.css instead of the ones of the syntax.
      if (!isCommand(this.options.meta)) return;
      delete node.properties.style;
      if (col === 0 && token.content.trim() && !continues(this.source, line)) {
        this.addClassToHast(node, 'command-program');
      }
    },
  };
}

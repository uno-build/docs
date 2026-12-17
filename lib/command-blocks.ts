import type { ShikiTransformer } from 'shiki';

// Code blocks of commands, written as ```bash command: plain text in one colour, not highlighted
// as code, with a $ before each line, which docs.css draws, so that selecting or copying the block
// takes the commands alone. The class goes on the lines: the code block of Fumadocs renders its
// own <pre>, without the class of this one.
export function transformerCommand(): ShikiTransformer {
  const isCommand = (meta: unknown) =>
    ((meta as { __raw?: string } | undefined)?.__raw ?? '').split(/\s+/).includes('command');
  return {
    name: 'uno:command',
    line(node) {
      if (isCommand(this.options.meta)) this.addClassToHast(node, 'command-line');
    },
    span(node) {
      // The colour of the block for every token, instead of the one of its syntax.
      if (isCommand(this.options.meta)) delete node.properties.style;
    },
  };
}

import type { ReactNode } from 'react';
import type { LoaderPlugin } from 'fumadocs-core/source';

// Pages whose title is code, like the commands of the CLI (`uno create`): their name in the
// navigation and their heading show as the inline code of a page (see docs.css). Search, <title> and the OG image keep the
// plain title.
const CODE_TITLE_DIRS = ['cli/commands/'];

export function hasCodeTitle(filePath: string | undefined): boolean {
  return Boolean(filePath && CODE_TITLE_DIRS.some((dir) => filePath.startsWith(dir)));
}

export function titleNode(title: ReactNode, filePath: string | undefined): ReactNode {
  return hasCodeTitle(filePath) && typeof title === 'string' ? (
    // With a key: the navigation puts the name in a list, next to the icon.
    <code key="code-title" className="code-title">
      {title}
    </code>
  ) : (
    title
  );
}

export function codeTitlesPlugin(): LoaderPlugin {
  return {
    transformPageTree: {
      file(node, filePath) {
        return { ...node, name: titleNode(node.name, filePath) };
      },
    },
  };
}

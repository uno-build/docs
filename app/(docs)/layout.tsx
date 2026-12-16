import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions } from '@/lib/layout.shared';
import type { Node } from 'fumadocs-core/page-tree';

const classPages = new Set([
  '/ui/api/resources-webgpu',
  '/ui/api/ui',
  '/ui/api/ui-world-space',
  '/ui/api/node',
]);

function labelClasses(node: Node): Node {
  if (node.type === 'folder') {
    return { ...node, children: node.children.map(labelClasses) };
  }
  if (node.type !== 'page' || !classPages.has(node.url.replace(/\/$/, ''))) {
    return node;
  }
  return {
    ...node,
    name: (
      <span key={node.url} className="inline-flex items-center gap-2">
        {node.name}
        <span className="uno-class-tag">
          class
        </span>
      </span>
    ),
  };
}

export default function Layout({ children }: LayoutProps<'/'>) {
  const tree = source.getPageTree();
  return (
    <DocsLayout tree={{ ...tree, children: tree.children.map(labelClasses) }} {...baseOptions()}>
      {children}
    </DocsLayout>
  );
}

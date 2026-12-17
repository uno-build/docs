'use client';

import { useMemo } from 'react';
import { usePathname } from 'fumadocs-core/framework';
import type * as PageTree from 'fumadocs-core/page-tree';
import { useTreeContext } from 'fumadocs-ui/contexts/tree';
import { PageFooter, type FooterProps } from 'fumadocs-ui/layouts/docs/page';

interface Entry {
  item: PageTree.Item;
  folder?: PageTree.Folder;
}

function normalize(url: string): string {
  return url.length > 1 && url.endsWith('/') ? url.slice(0, -1) : url;
}

function collectEntries(nodes: PageTree.Node[], folder?: PageTree.Folder): Entry[] {
  const entries: Entry[] = [];
  for (const node of nodes) {
    if (node.type === 'folder') {
      if (node.index && !node.index.external) {
        entries.push({ item: node.index, folder: node });
      }
      entries.push(...collectEntries(node.children, node));
    } else if (node.type === 'page' && !node.external) {
      entries.push({ item: node, folder });
    }
  }
  return entries;
}

export function DocsFooter({ items, ...props }: FooterProps) {
  const { root } = useTreeContext();
  const pathname = usePathname();

  const resolvedItems = useMemo(() => {
    if (items) return items;

    const entries = collectEntries(root.children);
    const currentPath = normalize(pathname);
    const idx = entries.findIndex((entry) => normalize(entry.item.url) === currentPath);
    if (idx === -1) return {};

    const current = entries[idx];
    const prevEntry = entries[idx - 1];
    const nextEntry = entries[idx + 1];

    const next = nextEntry
      ? nextEntry.folder && nextEntry.folder !== current.folder
        ? { ...nextEntry.item, name: nextEntry.folder.name }
        : nextEntry.item
      : undefined;

    return {
      previous: prevEntry?.item,
      next,
    };
  }, [items, root, pathname]);

  return <PageFooter items={resolvedItems} {...props} />;
}

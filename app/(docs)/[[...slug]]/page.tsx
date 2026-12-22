import { source } from "@/lib/source";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/layouts/docs/page";
import { notFound, redirect } from "next/navigation";
import { getMDXComponents } from "@/components/mdx";
import { DocsFooter } from "@/components/docs-footer";
import type { Metadata } from "next";
import { createRelativeLink } from "fumadocs-ui/mdx";
import { getPageImageUrl } from "@/lib/shared";
import { titleNode } from "@/lib/code-titles";

export default async function Page(props: PageProps<"/[[...slug]]">) {
  const params = await props.params;
  if (!params.slug || params.slug.length === 0) {
    redirect("/cli");
  }
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;

  return (
    <DocsPage toc={page.data.toc} full={page.data.full} slots={{ footer: DocsFooter }}>
      <header className="uno-page-header">
        <DocsTitle>{titleNode(page.data.title, page.path)}</DocsTitle>
        <DocsDescription className="uno-page-description">
          {page.data.description}
        </DocsDescription>
      </header>
      <DocsBody>
        <MDX
          components={getMDXComponents({
            // this allows you to link to other pages with relative file paths
            a: createRelativeLink(source, page),
          })}
        />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return [{ slug: [] }, ...source.generateParams()];
}

export async function generateMetadata(
  props: PageProps<"/[[...slug]]">,
): Promise<Metadata> {
  const params = await props.params;
  const slug = !params.slug || params.slug.length === 0 ? ["cli"] : params.slug;
  const page = source.getPage(slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    openGraph: {
      images: getPageImageUrl(page).url,
    },
  };
}

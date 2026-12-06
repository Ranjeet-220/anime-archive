import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import GlobalLoading from "@/app/loading";
import AnimeCatalogLoading from "@/app/anime/loading";
import StudiosLoading from "@/app/studios/loading";
import CreatorsLoading from "@/app/creators/loading";

describe("route loading skeletons", () => {
  it("keeps the global loading fallback intact", () => {
    const html = renderToStaticMarkup(createElement(GlobalLoading));
    expect(html).toContain("Opening the archive");
    expect(html).toContain("text-crimson-400");
  });

  it("renders accessible anime catalog skeleton with 18 poster placeholders", () => {
    const html = renderToStaticMarkup(createElement(AnimeCatalogLoading));
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("Loading anime catalog");
    expect(html).toContain("bg-charcoal-2");
    expect(html).toContain("border-line");
    expect(html.match(/aspect-\[3\/4\]/g)).toHaveLength(18);
  });

  it("renders accessible studios and creators loading skeletons", () => {
    const studiosHtml = renderToStaticMarkup(createElement(StudiosLoading));
    expect(studiosHtml).toContain('role="status"');
    expect(studiosHtml).toContain('aria-busy="true"');
    expect(studiosHtml).toContain("Loading studio archive");
    expect(studiosHtml.match(/h-40 animate-pulse/g)).toHaveLength(12);

    const creatorsHtml = renderToStaticMarkup(createElement(CreatorsLoading));
    expect(creatorsHtml).toContain('role="status"');
    expect(creatorsHtml).toContain('aria-busy="true"');
    expect(creatorsHtml).toContain("Loading creator archive");
    expect(creatorsHtml.match(/h-40 animate-pulse/g)).toHaveLength(12);
  });
});

import { describe, expect, it } from "vitest";
import { readContent, mergePageContent, parsePagePhotos, isSafeContentUrl, type ContentField } from "./page-content-model";
import { parseFaqEntries, youtubeEmbedUrl, validateContentField } from "./page-content-validation";

const fields: ContentField[] = [{ key: "headline", label: "Headline", section: "Hero", kind: "text", defaultValue: "Original" }];
describe("page editing", () => {
  it("allows editors to intentionally remove text", () => expect(readContent({ headline: "" }, fields, "headline")).toBe(""));
  it("keeps unrelated saved content while removing default-valued overrides", () => {
    expect(mergePageContent({ retired: "Keep stored history", headline: "Edited" }, { headline: "Original", retired: "Should not change" }, fields)).toEqual({ retired: "Keep stored history" });
  });
  it("keeps page overrides separate", () => {
    const home = mergePageContent({}, { headline: "New homepage" }, fields);
    expect(readContent(home, fields, "headline")).toBe("New homepage");
    expect(readContent({}, fields, "headline")).toBe("Original");
  });
  it("preserves gallery ordering and captions", () => {
    expect(parsePagePhotos(JSON.stringify([{ url: "https://example.com/b.jpg", alt: "B" }, { url: "/a.jpg", alt: "A" }]))).toEqual([{ url: "https://example.com/b.jpg", alt: "B" }, { url: "/a.jpg", alt: "A" }]);
  });
  it("does not merge repeated FAQs between categories", () => {
    const rental = JSON.stringify([{ q: "Repeated question", a: [{ t: "p", x: "Rental answer" }] }]);
    const tour = JSON.stringify([{ q: "Repeated question", a: [{ t: "p", x: "Tour answer" }] }]);
    expect(parseFaqEntries(rental)[0]?.a).toEqual([{ t: "p", x: "Rental answer" }]);
    expect(parseFaqEntries(tour)[0]?.a).toEqual([{ t: "p", x: "Tour answer" }]);
  });
  it("preserves paragraph and list answer formatting", () => expect(parseFaqEntries('[{"q":"Q","a":[{"t":"ul","i":["A","B"]},{"t":"p","x":"C"}]}]')[0]?.a).toEqual([{ t: "ul", i: ["A", "B"] }, { t: "p", x: "C" }]));
  it("rejects active-content and external protocol-relative media links", () => {
    for (const url of ["javascript:alert(1)", "data:text/html,unsafe", "//example.com/x.jpg"]) expect(isSafeContentUrl(url)).toBe(false);
    expect(() => validateContentField({ ...fields[0], key: "image", label: "Photo", section: "Hero", kind: "image", defaultValue: "" }, "javascript:alert(1)")).toThrow();
  });
  it("limits the hero player to YouTube with hidden controls", () => {
    expect(youtubeEmbedUrl("https://www.youtube.com/watch?v=Jko8DeMH1Ws")).toBe("https://www.youtube-nocookie.com/embed/Jko8DeMH1Ws?autoplay=1&controls=0&rel=0&playsinline=1");
    expect(youtubeEmbedUrl("https://example.com/embed/Jko8DeMH1Ws")).toBe("");
  });
});
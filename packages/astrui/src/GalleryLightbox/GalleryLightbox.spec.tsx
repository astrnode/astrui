import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GalleryLightbox } from "./GalleryLightbox.js";

const images = [
  { id: "a", src: "/first.png", alt: "First photo", thumbnailSrc: "/first-small.png" },
  { id: "b", src: "/second.png" },
  { id: "c", src: "/third.png", alt: "Last photo" },
];
const changedProperties: (() => void)[] = [];
function define(object: object, key: PropertyKey, value: unknown) {
  const original = Object.getOwnPropertyDescriptor(object, key);
  changedProperties.push(() => {
    if (original) Object.defineProperty(object, key, original);
    else Reflect.deleteProperty(object, key);
  });
  Object.defineProperty(object, key, { configurable: true, writable: true, value });
}

beforeEach(() => {
  define(HTMLElement.prototype, "scrollIntoView", vi.fn());
  vi.stubGlobal("CSS", { ...globalThis.CSS, escape: (value: string) => value });
});
afterEach(() => {
  changedProperties.reverse().forEach((restore) => restore());
  changedProperties.length = 0;
  vi.unstubAllGlobals();
});

describe("GalleryLightbox", () => {
  it("wraps keyboard and button navigation and restores focus after closing", async () => {
    const trigger = document.createElement("button");
    document.body.append(trigger);
    trigger.focus();
    try {
      const close = vi.fn();
      const view = render(<GalleryLightbox images={images} initialIndex={-1} onClose={close} />);
      expect(screen.getByRole("img", { name: "Last photo" })).toHaveAttribute("src", "/third.png");
      expect(screen.getByRole("button", { name: "Close gallery" })).toHaveFocus();
      fireEvent.keyDown(window, { key: "ArrowRight" });
      expect(screen.getByRole("img", { name: "First photo" })).toBeInTheDocument();
      fireEvent.keyDown(window, { key: "ArrowLeft" });
      expect(screen.getByTestId("gallery-lightbox-counter")).toHaveTextContent("3/3");
      fireEvent.click(screen.getByRole("button", { name: "Next image" }));
      fireEvent.click(screen.getByRole("button", { name: "Previous image" }));
      expect(screen.getByTestId("gallery-lightbox-counter")).toHaveTextContent("3/3");
      const thumbnail = screen.getByRole("button", { name: "View image 1" });
      expect(thumbnail.querySelector("img")).toHaveAttribute("src", "/first-small.png");
      fireEvent.click(screen.getByRole("button", { name: "View image 2" }));
      expect(screen.getByRole("img", { name: "Gallery image 2 of 3" })).toHaveAttribute("src", "/second.png");
      fireEvent.click(screen.getByRole("button", { name: "Close gallery" }));
      expect(close).toHaveBeenCalledOnce();
      view.unmount();
      expect(trigger).toHaveFocus();
    } finally {
      trigger.remove();
    }
  });

  it("clamps selection when images are removed and hides navigation with only one image", () => {
    const { rerender } = render(<GalleryLightbox images={images} initialIndex={2} onClose={vi.fn()} />);
    rerender(<GalleryLightbox images={images.slice(0, 1)} onClose={vi.fn()} />);
    expect(screen.getByRole("img", { name: "First photo" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Next image" })).not.toBeInTheDocument();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByTestId("gallery-lightbox-counter")).toHaveTextContent("1/1");
    rerender(<GalleryLightbox images={[]} onClose={vi.fn()} />);
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("pages the thumbnail strip when it overflows", () => {
    render(<GalleryLightbox images={images} onClose={vi.fn()} />);
    const strip = screen.getByTestId("gallery-lightbox-thumbnails");
    const scrollBy = vi.fn();
    define(strip, "scrollWidth", 400);
    define(strip, "clientWidth", 100);
    define(strip, "scrollLeft", 50);
    define(strip, "scrollBy", scrollBy);
    fireEvent.scroll(strip);
    fireEvent.click(screen.getByRole("button", { name: "Scroll thumbnails backward" }));
    fireEvent.click(screen.getByRole("button", { name: "Scroll thumbnails forward" }));
    expect(scrollBy).toHaveBeenNthCalledWith(1, { behavior: "smooth", left: -80 });
    expect(scrollBy).toHaveBeenNthCalledWith(2, { behavior: "smooth", left: 80 });
    strip.scrollLeft = 300;
    fireEvent(window, new Event("resize"));
    expect(screen.queryByRole("button", { name: "Scroll thumbnails forward" })).not.toBeInTheDocument();
  });

  it("blocks repeat downloads while pending and reports rejected downloads", async () => {
    let resolveDownload!: () => void;
    const pending = new Promise<void>((resolve) => { resolveDownload = resolve; });
    const failure = new Error("Download unavailable");
    const onDownload = vi.fn().mockReturnValueOnce(pending).mockRejectedValueOnce(failure);
    const onError = vi.fn();
    render(<GalleryLightbox images={images} onClose={vi.fn()} onDownload={onDownload} onError={onError} />);
    const download = screen.getByRole("button", { name: "Download image" });
    fireEvent.click(download);
    expect(download).toBeDisabled();
    fireEvent.click(download);
    expect(onDownload).toHaveBeenCalledExactlyOnceWith(images[0]);
    await act(async () => { resolveDownload(); });
    expect(download).toBeEnabled();
    fireEvent.click(download);
    await waitFor(() => expect(onError).toHaveBeenCalledExactlyOnceWith(failure));
    expect(download).toBeEnabled();
  });

  it("enters and exits fullscreen, reports failures, and exits when closing", async () => {
    define(document, "fullscreenEnabled", true);
    define(document, "fullscreenElement", null);
    const error = new Error("Fullscreen denied");
    const onError = vi.fn();
    const onClose = vi.fn();
    const { getByTestId } = render(<GalleryLightbox images={images} onClose={onClose} onError={onError} />);
    const gallery = getByTestId("gallery-lightbox");
    const enter = vi.fn().mockRejectedValueOnce(error).mockImplementation(async () => {
      define(document, "fullscreenElement", gallery);
      fireEvent(document, new Event("fullscreenchange"));
    });
    const exit = vi.fn().mockImplementation(async () => {
      define(document, "fullscreenElement", null);
      fireEvent(document, new Event("fullscreenchange"));
    });
    define(gallery, "requestFullscreen", enter);
    define(document, "exitFullscreen", exit);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Enter fullscreen" })); });
    expect(onError).toHaveBeenCalledExactlyOnceWith(error);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Enter fullscreen" })); });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Exit fullscreen" })); });
    expect(exit).toHaveBeenCalledOnce();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Enter fullscreen" })); });
    exit.mockRejectedValueOnce(error);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Close gallery" })); });
    expect(exit).toHaveBeenCalledTimes(2);
    expect(onClose).toHaveBeenCalledOnce();
  });
});

it("renders safely when opened empty and lets Escape dismiss a populated gallery", () => {
  const close = vi.fn();
  const { rerender } = render(<GalleryLightbox images={[]} onClose={close} />);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  rerender(<GalleryLightbox images={images.slice(0, 1)} onClose={close} />);
  const galleryClose = screen.getByRole("button", { name: "Close gallery" });
  galleryClose.focus();
  fireEvent.keyDown(galleryClose, { key: "ArrowRight" });
  expect(screen.getByTestId("gallery-lightbox-counter")).toHaveTextContent("1/1");
  fireEvent.keyDown(screen.getByRole("button", { name: "Close gallery" }), { key: "Escape" });
  expect(close).toHaveBeenCalledOnce();
});


it("can open when the existing focused element is SVG", () => {
  const trigger = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  trigger.setAttribute("tabindex", "0");
  document.body.append(trigger);
  try {
    trigger.focus();
    expect(document.activeElement).toBe(trigger);
    const { unmount } = render(<GalleryLightbox images={images} onClose={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Close gallery" })).toHaveFocus();
    unmount();
    expect(document.activeElement).toBe(document.body);
  } finally {
    trigger.remove();
  }
});

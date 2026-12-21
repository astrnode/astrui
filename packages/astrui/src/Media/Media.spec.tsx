import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Image } from "../Image/Image.js";
import { CroppedImage, GalleryThumbnail, getCenteredImageCrop, MediaCard, MediaPopoverSurface, RefreshableImage } from "./Media.js";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("media surfaces", () => {
  it("preloads the original and releases placeholder listeners on load and errors", () => {
    const preloads: HTMLImageElement[] = [];
    vi.stubGlobal("Image", function () {
      const image = document.createElement("img");
      preloads.push(image);
      return image;
    });
    const { rerender, unmount } = render(<Image src="/first.png" alt="Photo" blurDataUrl="/placeholder.png" />);
    const photo = screen.getByRole("img", { name: "Photo" });
    expect(photo).toHaveAttribute("src", "/placeholder.png");
    expect(photo).toHaveClass("blur-md");
    fireEvent.load(preloads[0]);
    expect(photo).toHaveAttribute("src", "/first.png");
    rerender(<Image src="/second.png" alt="Photo" blurDataUrl="/placeholder.png" />);
    expect(preloads[0].onload).toBeNull();
    expect(photo).toHaveAttribute("src", "/placeholder.png");
    fireEvent.error(preloads[1]);
    expect(photo).toHaveAttribute("src", "/second.png");
    unmount();
    expect(preloads[1].onerror).toBeNull();
  });

  it("computes centered crops and scales the rendered image only for valid boxes", () => {
    expect(getCenteredImageCrop(200, 100, 1)).toEqual({ x: 25, y: 0, width: 50, height: 100 });
    expect(getCenteredImageCrop(100, 200, 1)).toEqual({ x: 0, y: 25, width: 100, height: 50 });
    expect(getCenteredImageCrop(100, 100, 1)).toEqual({ x: 0, y: 0, width: 100, height: 100 });
    const { rerender } = render(<CroppedImage src="/photo.png" alt="Photo" crop={{ x: 25, y: 10, width: 50, height: 50 }} />);
    const photo = () => screen.getByRole("img", { name: "Photo" });
    expect(photo().parentElement).toHaveStyle({ width: "200%", left: "-50%", top: "-20%" });
    rerender(<CroppedImage src="/photo.png" alt="Photo" crop={{ x: 0, y: 0, width: 0, height: 50 }} />);
    expect(photo().parentElement?.style.width).toBe("");
    rerender(<CroppedImage src="/photo.png" alt="Photo" crop={{ x: 0, y: 0, width: 50, height: 0 }} />);
    expect(photo().parentElement?.style.height).toBe("");
  });

  it("renders loading, loaded, and empty media cards", () => {
    const photo = { src: "/photo.png", alt: "Photo" };
    const { rerender } = render(<MediaCard title="Spring" image={photo} loading />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    rerender(<MediaCard title="Spring" image={photo} />);
    expect(screen.getByRole("img", { name: "Photo" })).toHaveAttribute("src", "/photo.png");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    rerender(<MediaCard title="Spring" />);
    expect(screen.getByRole("button", { name: "Spring" })).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("exposes the selected thumbnail and keeps its separate actions reachable", () => {
    const onOpen = vi.fn();
    const outsideClick = vi.fn();
    const image = { src: "/thumbnail.png" };
    const { rerender } = render(
      <MediaPopoverSurface onClick={outsideClick}>
        <GalleryThumbnail image={image} label="Open sunset" selected actions={<button>Delete</button>} onOpen={onOpen} />
      </MediaPopoverSurface>,
    );
    const open = screen.getByRole("button", { name: "Open sunset" });
    expect(open).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(open);
    expect(onOpen).toHaveBeenCalledOnce();
    expect(outsideClick).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
    rerender(<GalleryThumbnail image={image} label="Open sunset" onOpen={onOpen} />);
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });

  it("waits until the refresh window before replacing the image", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(100_000);
    const old = "/expiring.png";
    const refresh = vi.fn().mockResolvedValue("/updated.png");
    const { rerender } = render(
      <RefreshableImage src={old} alt="Photo" expiresAt={102_000} refreshBeforeMs={500} refreshSource={refresh} />,
    );
    const photo = screen.getByRole("img", { name: "Photo" });
    expect(photo).toHaveAttribute("src", old);
    await act(async () => { await vi.advanceTimersByTimeAsync(1499); });
    expect(refresh).not.toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(1); });
    expect(refresh).toHaveBeenCalledWith(expect.any(AbortSignal));
    expect(photo).toHaveAttribute("src", "/updated.png");
    rerender(<RefreshableImage src="/other.png" alt="Photo" refreshSource={refresh} expiresAt={Infinity} />);
    expect(photo).toHaveAttribute("src", "/other.png");
    expect(refresh).toHaveBeenCalledOnce();
  });

  it("reports a failed refresh and aborts an obsolete request", async () => {
    const failure = new Error("Image refresh failed");
    const onError = vi.fn();
    let failObsolete!: (error: Error) => void;
    const obsolete = new Promise<string>((_resolve, reject) => { failObsolete = reject; });
    const refresh = vi.fn().mockReturnValueOnce(obsolete).mockRejectedValueOnce(failure);
    const { rerender } = render(<RefreshableImage src="/first.png" alt="Photo" expiresAt={0} refreshSource={refresh} onRefreshError={onError} />);
    await waitFor(() => expect(refresh).toHaveBeenCalledOnce());
    const signal = refresh.mock.calls[0][0] as AbortSignal;
    rerender(<RefreshableImage src="/second.png" alt="Photo" expiresAt={0} refreshSource={refresh} onRefreshError={onError} />);
    expect(signal.aborted).toBe(true);
    await act(async () => { failObsolete(new Error("Obsolete")); });
    await waitFor(() => expect(onError).toHaveBeenCalledExactlyOnceWith(failure));
    expect(screen.getByRole("img", { name: "Photo" })).toHaveAttribute("src", "/second.png");
  });

  it("does not commit a replacement when the active image changes", async () => {
    let resolveObsolete!: (src: string) => void;
    const refresh = vi.fn().mockReturnValue(new Promise<string>((resolve) => { resolveObsolete = resolve; }));
    const { rerender } = render(<RefreshableImage src="/first.png" alt="Photo" expiresAt={0} refreshSource={refresh} />);
    await waitFor(() => expect(refresh).toHaveBeenCalledOnce());
    rerender(<RefreshableImage src="/second.png" alt="Photo" />);
    await act(async () => { resolveObsolete("/obsolete.png"); });
    expect(screen.getByRole("img", { name: "Photo" })).toHaveAttribute("src", "/second.png");
    rerender(<RefreshableImage src="/third.png" alt="Photo" refreshSource={refresh} />);
    expect(refresh).toHaveBeenCalledOnce();
  });
});

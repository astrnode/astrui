import { component, example } from "./types";

export const media = [
  component(
    "image",
    "Image",
    "Present an image with an optional blurred preview while it loads.",
    [
      example(
        "image",
        "Image and placeholder",
        `<div className="preview-media-banner" style={{ width: 240 }}>
  <Image src="/coast.webp" alt="Coastal landscape" blurDataUrl="/desert.webp" />
</div>`,
      ),
    ],
    "Image",
    ["image-surfaces"],
  ),
  component(
    "cropped-image",
    "CroppedImage",
    "Frame part of an image using percentage crop coordinates.",
    [
      example(
        "comparison",
        "Original and cropped",
        `<>
  <div style={{ width: 120, height: 100 }}><Image src="/coast.webp" alt="Original cover" /></div>
  <div style={{ width: 120, height: 100 }}><CroppedImage src="/coast.webp" alt="Cropped cover" crop={{ x: 20, y: 10, width: 60, height: 70 }} /></div>
</>`,
      ),
    ],
  ),
  component(
    "image-crop-dialog",
    "ImageCropDialog",
    "Let someone adjust a crop while viewing the result.",
    [
      example(
        "editor",
        "Edit the crop",
        `<DemoTrigger label="Adjust crop">
  <ImageCropDialog src="/coast.webp" alt="Coastal landscape" aspect={1.5} onSave={complete} />
</DemoTrigger>`,
      ),
    ],
  ),
  component(
    "refreshable-image",
    "RefreshableImage",
    "Replace an expired image source through a refresh callback.",
    [
      example(
        "refresh",
        "Expired source",
        `<div className="preview-media-banner" style={{ width: 215 }}>
  <RefreshableImage
    src="/coast.webp"
    alt="Cover image"
    expiresAt={expired}
    refreshBeforeMs={0}
    refreshSource={refreshImage}
  />
</div>`,
        "The refresh callback replaces the coastal image with a mountain landscape.",
      ),
    ],
  ),
  component(
    "card",
    "Card",
    "Compose an interactive card from an image and a details region.",
    [
      example(
        "content",
        "Image and details",
        `<Card className="preview-media-card">
  <CardImage src="/mountains.webp" />
  <CardDetails><CardText>Mountain landscape</CardText></CardDetails>
</Card>`,
      ),
    ],
    "Card, CardImage, CardDetails, CardText",
  ),
  component(
    "media-card",
    "MediaCard",
    "Display a named image card with optional crop and loading state.",
    [
      example(
        "states",
        "Image and loading",
        `<>
  <MediaCard className="preview-media-card" title="Coastal landscape" image={{ src: "/coast.webp", alt: "Coastal landscape" }} />
  <MediaCard className="preview-media-card" title="Loading cover" loading />
</>`,
      ),
    ],
  ),
  component(
    "media-popover-surface",
    "MediaPopoverSurface",
    "Frame an image and its details in a compact surface.",
    [
      example(
        "content",
        "Image and caption",
        `<MediaPopoverSurface>
  <div className="preview-media-banner"><Image src="/coast.webp" alt="Coastal landscape" /></div>
  <div className="preview-surface-caption"><strong>Coastal landscape</strong><p>Image preview</p></div>
</MediaPopoverSurface>`,
      ),
    ],
  ),
  component(
    "gallery-thumbnail",
    "GalleryThumbnail",
    "Show an image thumbnail with a selection state and optional actions.",
    [
      example(
        "selection",
        "Default and selected",
        `<>
  <GalleryThumbnail image={{ src: "/coast.webp", alt: "Coastal landscape" }} label="View coastal image" onOpen={choose} className="preview-gallery-thumbnail" />
  <GalleryThumbnail image={{ src: "/desert.webp", alt: "Desert landscape" }} label="View selected desert image" onOpen={choose} className="preview-gallery-thumbnail" selected />
</>`,
      ),
    ],
  ),
  component(
    "gallery-lightbox",
    "GalleryLightbox",
    "Browse a set of images in a full-screen gallery.",
    [
      example(
        "navigation",
        "Multiple images",
        `<DemoTrigger label="Open gallery">
  <GalleryLightbox initialIndex={0} images={[
    { id: "coast", src: "/coast.webp", alt: "Coastal landscape" },
    { id: "mountains", src: "/mountains.webp", alt: "Mountain landscape" },
    { id: "desert", src: "/desert.webp", alt: "Desert landscape" }
  ]} />
</DemoTrigger>`,
      ),
    ],
    "GalleryLightbox",
    ["gallery"],
  ),
  component(
    "pricing-card",
    "PricingCard",
    "Present a plan’s price, features, and action.",
    [
      example(
        "plans",
        "Standard and emphasized plans",
        `<>
  <PricingCard style={{ width: 270 }} title="Personal" description="A workspace for your own projects." price="$0" priceSuffix="/ month" features={["Personal projects", "Standard support"]} action={<Button variant="outlined">Choose Personal</Button>} />
  <PricingCard style={{ width: 270 }} title="Team" description="A shared workspace for your team." price="$12" priceSuffix="/ month" features={["Shared projects", "Priority support"]} badge="Popular" emphasized action={<Button color="accent">Choose Team</Button>} />
</>`,
      ),
    ],
  ),
];

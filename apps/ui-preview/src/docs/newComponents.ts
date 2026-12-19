import { component, example } from "./types";

export const newComponents = [
  component("panel", "Panel", "Group related workspace content in a bordered surface.", [
    example("content", "Workspace panel", `<Panel style={{ width: 280, padding: 16 }}>
  <strong>Drawings</strong>
  <p>Choose a drawing to preview.</p>
</Panel>`),
  ]),
  component("slider", "Slider", "Set a numeric value with a native range input.", [
    example("range", "Frame position", `<div style={{ width: 280 }}>
  <Slider aria-label="Frame position" min={1} max={24} defaultValue={8} />
</div>`),
    example("disabled", "Disabled", `<Slider aria-label="Unavailable" min={0} max={100} defaultValue={60} disabled />`),
  ]),
  component("disclosure", "Disclosure", "Reveal or hide supplemental content.", [
    example("notes", "Import notes", `<Disclosure label="Import notes">
  <p>Some effects may require adjustment.</p>
</Disclosure>`),
    example("open", "Expanded", `<Disclosure label="Details" open>
  <p>24 frames per second</p>
</Disclosure>`),
  ]),
  component("transparency-preview", "TransparencyPreview", "Show an image over a checkerboard with an optional overlay.", [
    example("image", "Image preview", `<TransparencyPreview src="/coast.webp" alt="Coast" style={{ maxHeight: 160 }} />`),
    example("empty", "Checkerboard and overlay", `<TransparencyPreview src="" alt="" style={{ width: 240, height: 140 }} overlay={<span>Overlay</span>} />`),
  ]),
  component("timeline-track", "TimelineTrack", "Display clickable segments along a numeric timeline.", [
    example("segments", "Animation track", `<div style={{ width: 320 }}>
  <DemoAction event="onSegmentClick" message="Segment selected">
    <TimelineTrack start={1} end={25} segments={[{ id: 1, label: "A", start: 1, end: 9, active: true }, { id: 2, label: "B", start: 9, end: 17 }, { id: 3, label: "C", start: 20, end: 25 }]} />
  </DemoAction>
</div>`),
  ]),
].map((doc) => ({ ...doc, isNew: true }));

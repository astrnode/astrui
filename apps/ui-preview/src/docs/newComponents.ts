import { component, example } from "./types";

export const newComponents = [
  component("slider", "Slider", "Set a numeric value with a native range input.", [
    example("range", "Frame position", `<div style={{ width: 280 }}>
  <Slider aria-label="Frame position" min={1} max={24} defaultValue={8} />
</div>`),
    example("disabled", "Disabled", `<Slider aria-label="Unavailable" min={0} max={100} defaultValue={60} disabled />`),
  ]),
].map((doc) => ({ ...doc, isNew: true }));

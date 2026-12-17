export type Color = {
  name: string;
  hex: string;
};

export const colors = {
  red: {
    name: "Red",
    hex: "#dc5741",
  },
  orange: {
    name: "Orange",
    hex: "#e5834b",
  },
  yellow: {
    name: "Yellow",
    hex: "#f8d45d",
  },
  greenLight: {
    name: "Light Green",
    hex: "#a7c955",
  },
  greenDark: {
    name: "Dark Green",
    hex: "#5cb35f",
  },
  cyan: {
    name: "Cyan",
    hex: "#4eae9b",
  },
  blueLight: {
    name: "Light Blue",
    hex: "#5495c4",
  },
  blueDark: {
    name: "Dark Blue",
    hex: "#566eb3",
  },
  purple: {
    name: "Purple",
    hex: "#7862a4",
  },
  pink: {
    name: "Pink",
    hex: "#d45a6e",
  },
  grey: {
    name: "Grey",
    hex: "#607d8b",
  },
} as const;

export const colorPalette = [
  colors.red,
  colors.orange,
  colors.yellow,
  colors.greenLight,
  colors.greenDark,
  colors.cyan,
  colors.blueLight,
  colors.blueDark,
  colors.purple,
  colors.pink,
  colors.grey,
] as const satisfies readonly Color[];

import { downloadPngMaybeSquare } from "../instagramComposer/exportDownload";
import { renderGridCanvas, type GridRenderInput } from "./renderGridCanvas";

export const exportGridPng = async (
  _node: HTMLElement,
  filename: string,
  input: GridRenderInput,
  story = false,
  square = false,
) => {
  const canvas = await renderGridCanvas({ ...input, story, square }, 2);
  await downloadPngMaybeSquare(canvas, filename, square);
};

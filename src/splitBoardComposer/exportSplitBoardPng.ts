import {
  downloadCanvasPng,
  squareFilename,
} from "../instagramComposer/exportDownload";
import {
  renderSplitBoardCanvas,
  type SplitBoardRenderInput,
} from "./renderSplitBoardCanvas";

export const exportSplitBoardPng = async (
  _node: HTMLElement,
  filename: string,
  input: SplitBoardRenderInput,
  story = false,
  square = false,
) => {
  const canvas = await renderSplitBoardCanvas(
    { ...input, story, square },
    2,
  );
  await downloadCanvasPng(
    canvas,
    square ? squareFilename(filename) : filename,
  );
};

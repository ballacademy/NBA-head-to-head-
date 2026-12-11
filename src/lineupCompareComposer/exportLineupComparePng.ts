import {
  downloadCanvasPng,
  squareFilename,
} from "../instagramComposer/exportDownload";
import {
  renderLineupCompareCanvas,
  type LineupCompareRenderInput,
} from "./renderLineupCompareCanvas";

export const exportLineupComparePng = async (
  _node: HTMLElement,
  filename: string,
  input: LineupCompareRenderInput,
  story = false,
  square = false,
) => {
  const canvas = await renderLineupCompareCanvas(
    { ...input, story, square },
    2,
  );
  await downloadCanvasPng(
    canvas,
    square ? squareFilename(filename) : filename,
  );
};

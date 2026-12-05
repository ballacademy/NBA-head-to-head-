import {
  downloadCanvasPng,
  squareFilename,
} from "../instagramComposer/exportDownload";
import {
  renderSixthManOddsCanvas,
  type SixthManOddsRenderInput,
} from "./renderSixthManOddsCanvas";

export const exportSixthManOddsPng = async (
  _node: HTMLElement,
  filename: string,
  input: SixthManOddsRenderInput,
  story = false,
  square = false,
) => {
  const canvas = await renderSixthManOddsCanvas(
    { ...input, story, square },
    2,
  );
  await downloadCanvasPng(
    canvas,
    square ? squareFilename(filename) : filename,
  );
};

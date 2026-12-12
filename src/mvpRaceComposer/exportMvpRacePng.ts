import {
  downloadCanvasPng,
  squareFilename,
} from "../instagramComposer/exportDownload";
import {
  renderMvpRaceCanvas,
  type MvpRaceRenderInput,
} from "./renderMvpRaceCanvas";

export const exportMvpRacePng = async (
  _node: HTMLElement,
  filename: string,
  input: MvpRaceRenderInput,
  story = false,
  square = false,
) => {
  const canvas = await renderMvpRaceCanvas({ ...input, story, square }, 2);
  await downloadCanvasPng(canvas, square ? squareFilename(filename) : filename);
};

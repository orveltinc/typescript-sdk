// The browser SDK: frontend-only helpers for Orvelt's opinion iframes, with no API key or fetch.
// Each surface has its own folder under ./browser/ (form, widget) and shares ./browser/shared/.
import { createOpinionEmbed } from './browser/form/index.js';
import { mountOpinionWidget } from './browser/widget/index.js';

export {
  createOpinionEmbed,
  opinionEmbedUrl,
  type OpinionEmbedConfiguration,
} from './browser/form/index.js';
export type { OpinionAppearance } from './browser/shared/appearance.js';
export { attachOpinionEmbed } from './browser/shared/messages.js';
export {
  mountOpinionWidget,
  opinionWidgetUrl,
  type OpinionWidgetConfiguration,
  type OpinionWidgetOptions,
} from './browser/widget/index.js';

/** Same frontend-only API for npm and the standalone HTML script. */
export const orveltEmbed = { configure: createOpinionEmbed, mountOpinions: mountOpinionWidget };

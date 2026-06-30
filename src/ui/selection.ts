// The in-progress wizard selection. App holds this in state; the drawing and
// price are derived from it. Fields are optional until the user has chosen.

import type { Finish, LayoutId, Size, Style } from '../model/types';

export interface Selection {
  layoutId?: LayoutId;
  size?: Size;
  style?: Style;
  finish?: Finish;
  island?: { size: Size };
}

/** True once we have enough to build a Kitchen (layout + size). */
export function canDraw(sel: Selection): sel is Selection & { layoutId: LayoutId; size: Size } {
  return sel.layoutId != null && sel.size != null;
}

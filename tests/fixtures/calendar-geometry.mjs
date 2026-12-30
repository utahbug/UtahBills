import assert from 'node:assert/strict';

// A focus restoration, resize or scroll between Playwright calls changes the
// viewport origin. Read every rectangle in one browser task after reflow.
export async function calendarGeometry(page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const box = element => element.getBoundingClientRect().toJSON();
    const month = document.querySelector('#calendar-month');
    const type = document.querySelector('#calendar-type');
    return {
      month: box(month), monthLabel: box(month.closest('label')),
      type: box(type), event: box(type.closest('label')),
      toggle: box(document.querySelector('#calendar-toggle')),
      key: box(document.querySelector('#review-key-dates')),
      scrollY, zoom: getComputedStyle(document.documentElement).zoom
    };
  });
}

export function checkCalendarGeometry(rects, width, context) {
  const {month, event, toggle, key} = rects;
  const detail = JSON.stringify({context, width, ...rects});
  for (const box of [month, event, toggle, key]) {
    assert.ok(box.width > 0 && box.height > 0, 'Hidden control '+detail);
    assert.ok(box.x >= 0 && box.x + box.width <= width + 1, 'Overflow '+detail);
  }
  assert.ok(Math.abs(toggle.x - key.x) < 1, 'Button alignment '+detail);
  assert.ok(key.y >= toggle.y + toggle.height - 1, 'Overlapping rows '+detail);
}

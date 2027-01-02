// The settings as rows: the name, what is chosen, and under it the choice. One is open at a time. For a theme with `rows` (engine/look.js); esc shows every choice.
/** @param {HTMLElement} sheet @returns {() => void} writes what is chosen, after each change */
export function rows(sheet) {
  const all = [...sheet.querySelectorAll('h3')].filter(h => h.nextElementSibling?.matches('[data-part="choice"]')).map(h => {
    const set = document.createElement('div'), head = document.createElement('button'), out = document.createElement('output'), box = document.createElement('div'), body = document.createElement('div'), choice = /** @type {HTMLElement} */ (h.nextElementSibling);
    set.className = 'set'; set.dataset.set = box.id = `row-${choice.id}`; head.type = 'button'; head.setAttribute('aria-expanded', 'false'); head.setAttribute('aria-controls', box.id); box.className = 'opts'; body.inert = true;
    head.append(Object.assign(document.createElement('span'), { textContent: h.textContent }), out); h.replaceWith(set); body.append(choice); box.append(body); set.append(head, box);
    return { set, head, out, body, choice };
  });
  for (const one of all) one.head.addEventListener('click', () => { const open = one.head.getAttribute('aria-expanded') !== 'true';
    for (const r of all) { const on = open && r === one; r.head.setAttribute('aria-expanded', String(on)); r.set.toggleAttribute('data-on', on); r.body.inert = !on; } });
  return () => { for (const { out, choice } of all) { const now = choice.querySelector('.on')?.textContent ?? ''; if (out.textContent !== now) out.textContent = now; } };
}

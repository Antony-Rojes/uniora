/**
 * Reusable Glass Custom Dropdown for UNIORA
 * Progressively enhances native <select> elements while preserving
 * native .value, .disabled, required validation, and change events.
 */

let patchedSelectProto = false;
let activeOpenMenu = null;
let globalListenersAttached = false;

function patchSelectPrototypeOnce() {
  if (patchedSelectProto) return;
  patchedSelectProto = true;

  const valueDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  if (valueDesc && valueDesc.set && valueDesc.get) {
    Object.defineProperty(HTMLSelectElement.prototype, 'value', {
      configurable: true,
      enumerable: valueDesc.enumerable,
      get() {
        return valueDesc.get.call(this);
      },
      set(nextVal) {
        valueDesc.set.call(this, nextVal);
        if (typeof this.__unioraSync === 'function') {
          this.__unioraSync();
        }
      },
    });
  }

  const indexDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');
  if (indexDesc && indexDesc.set && indexDesc.get) {
    Object.defineProperty(HTMLSelectElement.prototype, 'selectedIndex', {
      configurable: true,
      enumerable: indexDesc.enumerable,
      get() {
        return indexDesc.get.call(this);
      },
      set(nextIdx) {
        indexDesc.set.call(this, nextIdx);
        if (typeof this.__unioraSync === 'function') {
          this.__unioraSync();
        }
      },
    });
  }
}

function closeActiveMenu(returnFocus = false) {
  if (!activeOpenMenu) return;
  const { wrapper, trigger, menu } = activeOpenMenu;
  wrapper.classList.remove('is-open');
  menu.classList.remove('is-open');
  trigger.setAttribute('aria-expanded', 'false');
  if (menu.parentNode === document.body) {
    wrapper.appendChild(menu);
  }
  activeOpenMenu = null;
  if (returnFocus) {
    trigger.focus();
  }
}

function positionMenu(trigger, menu) {
  const rect = trigger.getBoundingClientRect();
  const viewportH = window.innerHeight || document.documentElement.clientHeight;
  const viewportW = window.innerWidth || document.documentElement.clientWidth;

  const spaceBelow = viewportH - rect.bottom - 12;
  const spaceAbove = rect.top - 12;
  const maxMenuH = Math.min(260, Math.floor(viewportH * 0.44));
  const openAbove = spaceBelow < 180 && spaceAbove > spaceBelow;

  const width = Math.max(rect.width, 180);
  const left = Math.max(8, Math.min(rect.left, viewportW - width - 8));

  menu.style.width = `${width}px`;
  menu.style.left = `${left}px`;
  menu.style.maxHeight = `${Math.max(120, Math.min(maxMenuH, openAbove ? spaceAbove : spaceBelow))}px`;

  if (openAbove) {
    menu.style.top = 'auto';
    menu.style.bottom = `${viewportH - rect.top + 6}px`;
  } else {
    menu.style.bottom = 'auto';
    menu.style.top = `${rect.bottom + 6}px`;
  }
}

function attachGlobalListenersOnce() {
  if (globalListenersAttached) return;
  globalListenersAttached = true;

  document.addEventListener('click', (e) => {
    if (!activeOpenMenu) return;
    const { wrapper, menu } = activeOpenMenu;
    if (!wrapper.contains(e.target) && !menu.contains(e.target)) {
      closeActiveMenu(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeOpenMenu) {
      e.preventDefault();
      closeActiveMenu(true);
    }
  });

  window.addEventListener('resize', () => {
    if (activeOpenMenu) {
      positionMenu(activeOpenMenu.trigger, activeOpenMenu.menu);
    }
  });

  window.addEventListener(
    'scroll',
    (e) => {
      if (!activeOpenMenu) return;
      if (activeOpenMenu.menu.contains(e.target)) return;
      positionMenu(activeOpenMenu.trigger, activeOpenMenu.menu);
    },
    true
  );
}

function enhanceSelect(select) {
  if (!select || select.dataset.unioraEnhanced === '1') return;
  if (select.multiple || select.hasAttribute('data-native-select')) return;
  if (!select.parentNode) return;

  select.dataset.unioraEnhanced = '1';

  const wrapper = document.createElement('div');
  wrapper.className = 'uniora-select';
  if (select.className) {
    const extraClasses = select.className
      .split(/\s+/)
      .filter((c) => c && c !== 'uniora-native-select-hidden')
      .map((c) => `uniora-select--${c}`);
    if (extraClasses.length) wrapper.classList.add(...extraClasses);
  }

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'uniora-select__trigger';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  const labelAttr = select.getAttribute('aria-label');
  if (labelAttr) trigger.setAttribute('aria-label', labelAttr);

  const valueSpan = document.createElement('span');
  valueSpan.className = 'uniora-select__value';

  const chevron = document.createElement('span');
  chevron.className = 'uniora-select__chevron';
  chevron.setAttribute('aria-hidden', 'true');
  chevron.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>`;

  trigger.appendChild(valueSpan);
  trigger.appendChild(chevron);

  const menu = document.createElement('div');
  menu.className = 'uniora-select__menu';
  menu.setAttribute('role', 'listbox');
  menu.tabIndex = -1;

  select.parentNode.insertBefore(wrapper, select);
  wrapper.appendChild(select);
  select.classList.add('uniora-native-select-hidden');
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');

  wrapper.appendChild(trigger);
  wrapper.appendChild(menu);

  let focusedIdx = -1;

  function getEnabledOptionButtons() {
    return Array.from(menu.querySelectorAll('.uniora-select__option:not(:disabled)'));
  }

  function setFocusedButton(btn) {
    menu.querySelectorAll('.uniora-select__option.is-focused').forEach((el) => {
      el.classList.remove('is-focused');
    });
    if (!btn) return;
    btn.classList.add('is-focused');
    btn.scrollIntoView({ block: 'nearest' });
  }

  function syncFromSelect() {
    const isSelectHidden =
      Boolean(select.hidden) ||
      select.style.display === 'none' ||
      select.classList.contains('hidden');
    wrapper.hidden = isSelectHidden;
    wrapper.style.display = isSelectHidden ? 'none' : '';
    if (isSelectHidden && activeOpenMenu && activeOpenMenu.wrapper === wrapper) {
      closeActiveMenu(false);
    }

    trigger.disabled = Boolean(select.disabled);
    const options = Array.from(select.options || []);
    const selectedOpt = options[select.selectedIndex] || options.find((o) => o.selected) || options[0];
    valueSpan.textContent = selectedOpt ? selectedOpt.textContent.trim() : '';

    menu.innerHTML = '';
    options.forEach((opt, idx) => {
      const optBtn = document.createElement('button');
      optBtn.type = 'button';
      optBtn.className = 'uniora-select__option';
      optBtn.setAttribute('role', 'option');
      optBtn.dataset.value = opt.value;
      optBtn.dataset.index = String(idx);
      optBtn.disabled = Boolean(opt.disabled);

      const isSelected = idx === select.selectedIndex;
      if (isSelected) {
        optBtn.classList.add('is-selected');
      }
      optBtn.setAttribute('aria-selected', isSelected ? 'true' : 'false');

      const textSpan = document.createElement('span');
      textSpan.textContent = opt.textContent.trim();

      const checkSpan = document.createElement('span');
      checkSpan.className = 'uniora-select__check';
      checkSpan.setAttribute('aria-hidden', 'true');
      checkSpan.textContent = '✓';

      optBtn.appendChild(textSpan);
      optBtn.appendChild(checkSpan);

      optBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (optBtn.disabled) return;
        select.selectedIndex = idx;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        closeActiveMenu(true);
      });

      menu.appendChild(optBtn);
    });
  }

  function openMenu() {
    if (select.disabled) return;
    if (activeOpenMenu && activeOpenMenu.wrapper !== wrapper) {
      closeActiveMenu(false);
    }
    syncFromSelect();
    document.body.appendChild(menu);
    positionMenu(trigger, menu);
    wrapper.classList.add('is-open');
    menu.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    activeOpenMenu = { wrapper, trigger, menu };

    const enabled = getEnabledOptionButtons();
    const selectedBtn = menu.querySelector('.uniora-select__option.is-selected:not(:disabled)') || enabled[0];
    focusedIdx = enabled.indexOf(selectedBtn);
    setFocusedButton(selectedBtn);
  }

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (wrapper.classList.contains('is-open')) {
      closeActiveMenu(true);
    } else {
      openMenu();
    }
  });

  trigger.addEventListener('keydown', (e) => {
    const isOpen = wrapper.classList.contains('is-open');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
      if (!isOpen) {
        e.preventDefault();
        openMenu();
        return;
      }
    }

    if (!isOpen) return;

    const enabled = getEnabledOptionButtons();
    if (!enabled.length) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusedIdx = (focusedIdx + 1) % enabled.length;
      setFocusedButton(enabled[focusedIdx]);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusedIdx = (focusedIdx - 1 + enabled.length) % enabled.length;
      setFocusedButton(enabled[focusedIdx]);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusedIdx = 0;
      setFocusedButton(enabled[0]);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusedIdx = enabled.length - 1;
      setFocusedButton(enabled[focusedIdx]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const targetBtn = enabled[focusedIdx];
      if (targetBtn) targetBtn.click();
    } else if (e.key === 'Tab') {
      closeActiveMenu(false);
    }
  });

  select.__unioraSync = syncFromSelect;
  select.addEventListener('change', syncFromSelect);

  const form = select.form;
  if (form) {
    form.addEventListener('reset', () => {
      requestAnimationFrame(syncFromSelect);
    });
  }

  const observer = new MutationObserver(() => {
    syncFromSelect();
  });
  observer.observe(select, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['disabled', 'hidden', 'style', 'class'],
    characterData: true,
  });

  syncFromSelect();
}

export function initCustomSelects(root = document) {
  patchSelectPrototypeOnce();
  attachGlobalListenersOnce();

  root.querySelectorAll('select').forEach(enhanceSelect);

  if (!document.body.dataset.unioraSelectObserver) {
    document.body.dataset.unioraSelectObserver = '1';
    const bodyObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.tagName === 'SELECT') {
            enhanceSelect(node);
          } else if (node.querySelectorAll) {
            node.querySelectorAll('select').forEach(enhanceSelect);
          }
        }
      }
    });
    bodyObserver.observe(document.body, { childList: true, subtree: true });
  }
}

for (const [groupIndex, group] of [...document.querySelectorAll('[data-record-tabs]')].entries()) {
  const entries = [...group.querySelectorAll(':scope > details')];
  const tabList = document.createElement('div');
  tabList.className = 'year-tab-list';
  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute('aria-label', group.dataset.recordTabs);

  const panels = [];
  const tabs = entries.map((entry, index) => {
    const label = entry.querySelector('summary').firstChild.textContent.trim();
    const tab = document.createElement('button');
    const panel = document.createElement('div');
    tab.type = 'button';
    tab.id = `record-tab-${groupIndex}-${index}`;
    tab.textContent = label;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `record-panel-${groupIndex}-${index}`);
    panel.id = tab.getAttribute('aria-controls');
    panel.className = 'year-panel';
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    panel.append(entry.querySelector('.records'));
    entry.replaceWith(panel);
    panels.push(panel);
    tabList.append(tab);
    tab.addEventListener('click', () => select(index));
    return tab;
  });

  function select(selected) {
    tabs.forEach((tab, index) => {
      const active = index === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[index].hidden = !active;
    });
  }

  tabList.addEventListener('keydown', event => {
    const index = tabs.indexOf(event.target);
    if (index < 0) return;
    const destinations = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const next = destinations[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    tabs[next].focus();
  });

  select(0);
  group.prepend(tabList);
}

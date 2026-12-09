for (const [groupIndex, group] of [...document.querySelectorAll('[data-year-tabs]')].entries()) {
  const years = [...group.querySelectorAll(':scope > details')];
  const tabList = document.createElement('div');
  tabList.className = 'year-tab-list';
  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute('aria-label', group.dataset.yearTabs);

  const panels = [];
  const tabs = years.map((entry, index) => {
    const year = entry.querySelector('summary').firstChild.textContent.trim();
    const tab = document.createElement('button');
    const panel = document.createElement('div');
    tab.type = 'button';
    tab.id = `year-tab-${groupIndex}-${year}`;
    tab.textContent = year;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `year-panel-${groupIndex}-${year}`);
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

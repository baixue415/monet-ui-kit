/* M7 修复三：三个新绑定补 machine.subscribe(render) */
const fs = require('fs');
let s = fs.readFileSync('src/kit.js', 'utf8').replace(/\r\n/g, '\n');
const must = (s, a, b, tag) => {
  if (!s.includes(a)) throw new Error('MISS[' + tag + ']: ' + a.slice(0, 90));
  return s.split(a).join(b);
};
s = must(s, `    render();
    if (input) input.addEventListener('input', filter);`,
  `    render();
    machine.subscribe(render);
    if (input) input.addEventListener('input', filter);`, 'cb.sub');
s = must(s, `        const ind = el.querySelector('[data-part="indicator"]');
        if (ind) spreadProps(ind, api.getItemIndicatorProps({ value }));
      });
    };
    render();`,
  `        const ind = el.querySelector('[data-part="indicator"]');
        if (ind) spreadProps(ind, api.getItemIndicatorProps({ value }));
      });
    };
    machine.subscribe(render);
    render();`, 'acc.sub');
s = must(s, `      root.dataset.state = api.open ? 'open' : 'closed';
    };
    render();
    root.__drawerApi = api;`,
  `      root.dataset.state = api.open ? 'open' : 'closed';
    };
    machine.subscribe(render);
    render();
    root.__drawerApi = api;`, 'drawer.sub');
fs.writeFileSync('src/kit.js', s);
console.log('subscribe(render) added ×3');

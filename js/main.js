(function () {
    var tablist = document.querySelector('.tabs_list');
    if (!tablist) {
        return;
    }

    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('.tab_btn'));
    if (!tabs.length) {
        return;
    }

    function panelFor(tab) {
        return document.getElementById(tab.getAttribute('aria-controls'));
    }

    function activate(tab, setFocus) {
        tabs.forEach(function (t) {
            var selected = t === tab;
            t.setAttribute('aria-selected', selected ? 'true' : 'false');
            t.classList.toggle('is_active', selected);
            t.tabIndex = selected ? 0 : -1;

            var panel = panelFor(t);
            if (!panel) {
                return;
            }
            if (selected) {
                panel.hidden = false;
                panel.classList.remove('is_active');
                void panel.offsetWidth;
                panel.classList.add('is_active');
            } else {
                panel.hidden = true;
                panel.classList.remove('is_active');
            }
        });

        if (setFocus) {
            tab.focus();
        }
    }

    tablist.addEventListener('click', function (event) {
        var btn = event.target.closest('.tab_btn');
        if (btn) {
            activate(btn);
        }
    });

    tablist.addEventListener('keydown', function (event) {
        var index = tabs.indexOf(document.activeElement);
        if (index < 0) {
            return;
        }

        var next;
        switch (event.key) {
            case 'ArrowDown':
            case 'ArrowRight':
                next = (index + 1) % tabs.length;
                break;
            case 'ArrowUp':
            case 'ArrowLeft':
                next = (index - 1 + tabs.length) % tabs.length;
                break;
            case 'Home':
                next = 0;
                break;
            case 'End':
                next = tabs.length - 1;
                break;
            default:
                return;
        }

        event.preventDefault();
        activate(tabs[next], true);
    });

    function openFromLink(link) {
        var id = link.getAttribute('data-tab');
        var tab = document.getElementById(id);
        if (!tab) {
            return;
        }

        activate(tab);

        var section = document.getElementById('tour');
        if (section) {
            section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    document.querySelectorAll('a[data-tab]').forEach(function (link) {
        link.addEventListener('click', function (event) {
            event.preventDefault();
            openFromLink(link);
        });
    });
})();

(function () {
    var hero = document.querySelector('.first_section');
    var tabs = document.getElementById('tour');
    if (!hero || !tabs) {
        return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    var animating = false;
    var releaseTimer;

    function tabsTop() {
        return tabs.getBoundingClientRect().top + window.scrollY;
    }

    function goTo(y) {
        animating = true;
        window.scrollTo({ top: y, behavior: 'smooth' });
        clearTimeout(releaseTimer);
        releaseTimer = setTimeout(function () {
            animating = false;
        }, 800);
    }

    window.addEventListener('wheel', function (event) {
        if (animating) {
            event.preventDefault();
            return;
        }

        var y = window.scrollY;
        var heroBottom = hero.offsetHeight;
        var top = tabsTop();

        if (event.deltaY > 0 && y < heroBottom - 4) {
            event.preventDefault();
            goTo(top);
        } else if (event.deltaY < 0 && y > 4 && y <= top + 4) {
            event.preventDefault();
            goTo(0);
        }
    }, { passive: false });
})();

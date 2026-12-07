(function () {
    var tablist = document.querySelector('.tabs_list');
    if (!tablist) {
        return;
    }

    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('.tab_btn'));
    if (!tabs.length) {
        return;
    }

    var current = tabs.findIndex(function (t) {
        return t.getAttribute('aria-selected') === 'true';
    });
    if (current < 0) {
        current = 0;
    }

    function panelFor(tab) {
        return document.getElementById(tab.getAttribute('aria-controls'));
    }

    function activate(tab, setFocus) {
        current = tabs.indexOf(tab);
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

    // Full-page wheel navigation: hero <-> tabs, and tab -> tab at edges.
    (function () {
        var hero = document.querySelector('.first_section');
        var section = document.getElementById('tour');
        if (!hero || !section) {
            return;
        }
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        var panels = document.querySelector('.tabs_panels');
        var THRESHOLD = 620; // how much edge scrolling is needed to switch
        var animating = false;
        var releaseTimer;
        var idleTimer;
        var progress = 0;
        var pendingDir = 0;

        function tabsTop() {
            return section.getBoundingClientRect().top + window.scrollY;
        }

        function lock() {
            animating = true;
            clearTimeout(releaseTimer);
            releaseTimer = setTimeout(function () {
                animating = false;
            }, 900);
        }

        function renderRing() {
            tablist.style.setProperty('--ring', progress);
        }

        function resetRing() {
            clearTimeout(idleTimer);
            progress = 0;
            pendingDir = 0;
            tablist.classList.remove('is_switching');
            renderRing();
        }

        function goTo(y) {
            lock();
            resetRing();
            window.scrollTo({ top: y, behavior: 'smooth' });
        }

        function goToTab(index) {
            lock();
            resetRing();
            if (panels) {
                // Crossfade: hide, switch and reposition unseen, then fade in.
                panels.style.opacity = '0';
                setTimeout(function () {
                    activate(tabs[index]);
                    window.scrollTo({ top: tabsTop(), behavior: 'auto' });
                    requestAnimationFrame(function () {
                        panels.style.opacity = '1';
                    });
                }, 220);
            } else {
                activate(tabs[index]);
                window.scrollTo({ top: tabsTop(), behavior: 'auto' });
            }
        }

        function fire(dir) {
            if (dir > 0) {
                if (current < tabs.length - 1) {
                    goToTab(current + 1);
                }
            } else if (current > 0) {
                goToTab(current - 1);
            } else {
                goTo(0);
            }
        }

        function accumulate(dir, delta) {
            if (pendingDir !== dir) {
                progress = 0;
                pendingDir = dir;
            }
            tablist.classList.add('is_switching');
            progress = Math.min(1, progress + Math.abs(delta) / THRESHOLD);
            renderRing();

            clearTimeout(idleTimer);
            idleTimer = setTimeout(resetRing, 500);

            if (progress >= 1) {
                fire(dir);
            }
        }

        window.addEventListener('wheel', function (event) {
            if (animating) {
                event.preventDefault();
                return;
            }

            var y = window.scrollY;
            var top = tabsTop();
            var down = event.deltaY > 0;

            // On the hero screen.
            if (y < top - 4) {
                resetRing();
                if (down) {
                    event.preventDefault();
                    goTo(top);
                }
                return;
            }

            // Inside the tabs section.
            var pageBottom = document.documentElement.scrollHeight;
            var atBottom = (window.innerHeight + y) >= pageBottom - 4;
            var atTop = y <= top + 4;

            if (down) {
                if (atBottom) {
                    event.preventDefault();
                    accumulate(1, event.deltaY);
                } else {
                    resetRing();
                }
            } else {
                if (atTop) {
                    event.preventDefault();
                    accumulate(-1, event.deltaY);
                } else {
                    resetRing();
                }
            }
        }, { passive: false });
    })();
})();

/**
 * Modo Daltónico - Lógica del cliente (CSP: sin inline, solo addEventListener).
 *
 * Config: atributo data-config del <script> -> window.ModoDaltonicoConfig
 * Claves: initialActive, contrastType, toggleUrl, activeLabel,
 *         inactiveLabel, strings (+ tokenName, token para CSRF).
 * Persistencia: localStorage 'md_active' ('1'|'0') y 'md_mode'.
 */
(function modoDaltonico(window, document) {
  'use strict';

  var KEY_ACTIVE = 'md_active';
  var KEY_MODE = 'md_mode';
  var MODES = ['protanopia', 'deuteranopia', 'tritanopia'];
  var SVG_NS = 'http://www.w3.org/2000/svg';

  // Matrices de corrección (daltonización): I + E·(I − Simulación Machado 2009).
  var MATRICES = {
    protanopia: '1 0 0 0 0  0.479 0.477 0.044 0 0  0.597 -0.689 1.091 0 0  0 0 0 1 0',
    deuteranopia: '1 0 0 0 0  0.163 0.725 0.112 0 0  0.455 -0.645 1.191 0 0  0 0 0 1 0',
    tritanopia: '0.741 -0.407 0.666 0 0  0.075 0.585 0.340 0 0  0 0 1 0 0  0 0 0 1 0',
  };

  var root = document.documentElement;
  var state = { active: false, mode: MODES[0] };
  var ui = {};

  function readConfig() {
    var config = window.ModoDaltonicoConfig;
    var script = document.currentScript || document.getElementById('modo-daltonico-script');
    if (!config && script && script.getAttribute('data-config')) {
      try {
        config = JSON.parse(script.getAttribute('data-config'));
      } catch (e) {
        config = null;
      }
    }
    config = config || {};
    config.strings = config.strings || {};
    window.ModoDaltonicoConfig = config;
    return config;
  }

  var cfg = readConfig();

  function t(key, fallback) {
    return cfg.strings[key] || fallback;
  }

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      // Navegación privada o almacenamiento bloqueado: se ignora.
    }
  }

  function validMode(mode) {
    return MODES.indexOf(mode) !== -1 ? mode : null;
  }

  function loadState() {
    var storedActive = storageGet(KEY_ACTIVE);
    if (storedActive === null) {
      storedActive = cfg.initialActive ? '1' : '0';
      storageSet(KEY_ACTIVE, storedActive);
    }
    state.active = storedActive === '1';
    state.mode = validMode(storageGet(KEY_MODE)) || validMode(cfg.contrastType) || MODES[0];
  }

  function applyClasses() {
    MODES.forEach(function removeMode(mode) {
      root.classList.remove('md-' + mode);
    });
    root.classList.add('md-' + state.mode);
    root.classList.toggle('md-active', state.active);
  }

  function updateUi() {
    if (!ui.button) {
      return;
    }
    var label = state.active ? (cfg.activeLabel || 'ON') : (cfg.inactiveLabel || 'OFF');
    ui.button.setAttribute('aria-pressed', state.active ? 'true' : 'false');
    ui.button.textContent = label;
    ui.button.title = (state.active ? t('desactivar', 'Off') : t('activar', 'On'))
      + ' - ' + t('ayuda_boton', '');
    ui.select.value = state.mode;
    ui.select.disabled = !state.active;
    ui.badge.textContent = state.active
      ? t('indicador_activo', 'Active') + ': ' + t(state.mode, state.mode)
      : '';
  }

  function notifyServer() {
    if (!cfg.toggleUrl || !cfg.token || !window.fetch || !window.FormData) {
      return;
    }
    var body = new FormData();
    body.append(cfg.tokenName || 'form_security_token', cfg.token);
    body.append('activo', state.active ? 'on' : 'off');
    window.fetch(cfg.toggleUrl, { method: 'POST', body: body, credentials: 'same-origin' })
      .then(function parse(response) {
        return response.json();
      })
      .then(function refresh(data) {
        if (data && data.token) {
          cfg.token = data.token;
        }
      })
      .catch(function ignore() {
        // El estado visual no depende del servidor (solo localStorage).
      });
  }

  function toggleActive() {
    state.active = !state.active;
    storageSet(KEY_ACTIVE, state.active ? '1' : '0');
    applyClasses();
    updateUi();
    notifyServer();
  }

  function setMode(mode) {
    var valid = validMode(mode);
    if (!valid) {
      return;
    }
    state.mode = valid;
    storageSet(KEY_MODE, valid);
    applyClasses();
    updateUi();
  }

  function buildSvgFilters() {
    if (document.getElementById('md-svg-defs')) {
      return;
    }
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('id', 'md-svg-defs');
    svg.setAttribute('class', 'md-svg-defs');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var defs = document.createElementNS(SVG_NS, 'defs');
    MODES.forEach(function addFilter(mode) {
      var filter = document.createElementNS(SVG_NS, 'filter');
      filter.setAttribute('id', 'md-filter-' + mode);
      var matrix = document.createElementNS(SVG_NS, 'feColorMatrix');
      matrix.setAttribute('type', 'matrix');
      matrix.setAttribute('values', MATRICES[mode]);
      filter.appendChild(matrix);
      defs.appendChild(filter);
    });
    svg.appendChild(defs);
    document.body.appendChild(svg);
  }

  function buildWidget() {
    var widget = document.createElement('div');
    widget.className = 'md-widget';
    widget.setAttribute('role', 'region');
    widget.setAttribute('aria-label', t('widget_label', 'Color blind mode'));

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'md-toggle';
    button.id = 'md-toggle';

    var selectLabel = document.createElement('label');
    selectLabel.className = 'md-sr-only';
    selectLabel.setAttribute('for', 'md-select');
    selectLabel.textContent = t('tipo_contraste', 'Contrast type');

    var select = document.createElement('select');
    select.className = 'md-select';
    select.id = 'md-select';
    select.title = t('ayuda_selector', '');
    MODES.forEach(function addOption(mode) {
      var option = document.createElement('option');
      option.value = mode;
      option.textContent = t(mode, mode);
      select.appendChild(option);
    });

    var badge = document.createElement('span');
    badge.className = 'md-badge';
    badge.setAttribute('role', 'status');
    badge.setAttribute('aria-live', 'polite');

    widget.appendChild(badge);
    widget.appendChild(button);
    widget.appendChild(selectLabel);
    widget.appendChild(select);
    document.body.appendChild(widget);

    ui.widget = widget;
    ui.button = button;
    ui.select = select;
    ui.badge = badge;

    button.addEventListener('click', toggleActive);
    select.addEventListener('change', function onChange(event) {
      setMode(event.target.value);
    });

    // Fallback: si el CSS no cargó, el widget queda en el flujo normal
    // al final de la página (no se superpone) y no se reserva espacio.
    if (window.getComputedStyle(widget).position === 'fixed') {
      root.classList.add('md-has-widget');
    }
  }

  function onStorage(event) {
    if (event.key !== KEY_ACTIVE && event.key !== KEY_MODE) {
      return;
    }
    loadState();
    applyClasses();
    updateUi();
  }

  function init() {
    try {
      buildSvgFilters();
      buildWidget();
      updateUi();
      window.addEventListener('storage', onStorage);
    } catch (e) {
      // Fallback seguro: sin filtro, la página se ve como siempre.
      root.classList.remove('md-active');
    }
  }

  try {
    // Se aplican las clases ya en <head> para evitar parpadeo.
    loadState();
    applyClasses();
  } catch (e) {
    root.classList.remove('md-active');
  }

  window.ModoDaltonico = { toggleActive: toggleActive, setMode: setMode };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}(window, document));

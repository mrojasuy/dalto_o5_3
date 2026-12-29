# Modo Daltónico — Plugin para MantisBT

## Archivos y variables / Files and variables

| Ruta | Contenido |
|---|---|
| `ModoDaltonico.php` | Clase `ModoDaltonicoPlugin`: `register()`, `config()`, `events()`, `hooks()`, `install()`, `uninstall()`. Hooks `EVENT_MENU_MAIN` (enlace a configuración) y `EVENT_LAYOUT_RESOURCES` (CSS + JS + datos en `data-config`). |
| `pages/config.php` | Configuración global (admin): estado del plugin, modo encendido por defecto, tipo de contraste. CSRF con `form_security_*`. |
| `pages/toggle.php` | Handler CSRF del botón: POST `activo=on/off` → JSON `{ok, active, token}`. No guarda nada en el servidor. |
| `files/modoDaltonico.css` | Variables CSS, filtros por modo, ayudas visuales, botón flotante `.md-toggle` e indicador `.md-badge`. |
| `files/modoDaltonico.js` | Lee `window.ModoDaltonicoConfig`, aplica el estado desde `localStorage`, crea filtros SVG y widget, sincroniza pestañas. |
| `lang/strings_english.txt`, `lang/strings_spanish.txt` | Textos con prefijo `$s_plugin_ModoDaltonico_*`. |

**Configuración del servidor (`plugin_config_get/set`)**

| Clave | Por defecto | Valores |
|---|---|---|
| `enabled` | `ON` (1) | `ON` / `OFF` — RF6 Activar/Desactivar |
| `default_active` | `OFF` (0) | Estado inicial del modo si el navegador no tiene preferencia |
| `contrast_type` | `protanopia` | `protanopia`, `deuteranopia`, `tritanopia` |

**Navegador (`localStorage`)**: `md_active` (`'1'`/`'0'`), `md_mode` (tipo de contraste).

**`window.ModoDaltonicoConfig`**: `initialActive`, `contrastType`, `toggleUrl`, `activeLabel`, `inactiveLabel`, `strings`, `tokenName`, `token`.

---

## Guía rápida (español)

### Instalación
1. Copie la carpeta `ModoDaltonico` en `<mantis>/plugins/`.
2. Entre como administrador a **Administración → Complementos** (*Manage → Manage Plugins*).
3. En *Complementos disponibles*, pulse **Instalar** junto a *Modo Daltónico*.

### Configuración
- En *Complementos instalados*, haga clic en el nombre **Modo Daltónico**, o use el enlace **Modo Daltónico** del menú lateral (solo administradores).
- Opciones: **Estado del plugin** (Activar/Desactivar), **Modo encendido por defecto** y **Tipo de contraste** por defecto. Pulse **Guardar**.

### Uso
- Abajo a la derecha aparece un botón flotante. Púlselo para encender/apagar la corrección de color.
- Con el modo encendido, elija **Protanopia**, **Deuteranopia** o **Tritanopia** en el combo: el cambio se ve al instante.
- La etiqueta **Modo accesible activo** indica que el modo está encendido.
- La elección se recuerda en el navegador (entre pestañas y sesiones), sin cookies.

### Compatibilidad
- MantisBT 2.0 o superior.
- Últimas versiones de Google Chrome, Safari y Microsoft Edge.
- El modo usa filtros de corrección de color: no cambia los colores definidos por el tema ni por otros plugins. Si el filtro o los estilos no cargan, la página se ve como siempre.

---

## Quick guide (English)

### Installation
1. Copy the `ModoDaltonico` folder into `<mantis>/plugins/`.
2. Log in as administrator and open **Manage → Manage Plugins**.
3. Under *Available Plugins*, click **Install** next to *Color Blind Mode*.

### Configuration
- Under *Installed Plugins*, click the **Color Blind Mode** name, or use the **Color Blind Mode** link in the sidebar (administrators only).
- Options: **Plugin status** (Enable/Disable), **Mode on by default** and default **Contrast type**. Click **Save**.

### Usage
- A floating button appears at the bottom right. Click it to turn color correction on or off.
- While the mode is on, choose **Protanopia**, **Deuteranopia** or **Tritanopia** in the drop-down: the change applies immediately.
- The **Accessible mode active** label shows that the mode is on.
- Your choice is remembered by the browser (across tabs and sessions), without cookies.

### Compatibility
- MantisBT 2.0 or later.
- Latest Google Chrome, Safari and Microsoft Edge.
- The mode uses color-correction filters: it does not change colors set by the theme or other plugins. If the filter or styles fail to load, the page looks as usual.

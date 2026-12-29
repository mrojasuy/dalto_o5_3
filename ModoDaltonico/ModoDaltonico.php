<?php
/**
 * Modo Daltónico - Plugin de accesibilidad de color para MantisBT.
 *
 * Aplica filtros de corrección (daltonización) para protanopia,
 * deuteranopia y tritanopia sin modificar directamente los colores
 * de los elementos, con un botón flotante y un indicador de estado.
 *
 * @package ModoDaltonico
 */

/**
 * Clase principal del plugin ModoDaltonico.
 */
class ModoDaltonicoPlugin extends MantisPlugin
{
	/**
	 * Tipos de contraste admitidos.
	 *
	 * @var array
	 */
	public static $contrast_types = array('protanopia', 'deuteranopia', 'tritanopia');

	/**
	 * Registro del plugin.
	 *
	 * @return void
	 */
	public function register()
	{
		$this->name        = plugin_lang_get('nombre');
		$this->description = plugin_lang_get('descripcion');
		$this->page        = 'config';
		$this->version     = '1.0.0';
		$this->requires    = array(
			'MantisCore' => '2.0.0',
		);
		$this->author      = 'Equipo Modo Daltónico';
		$this->contact     = '';
		$this->url         = '';
	}

	/**
	 * Valores de configuración por defecto.
	 *
	 * - enabled:        1 = plugin activado (RF6, por defecto), 0 = desactivado.
	 * - default_active: 1 = el modo arranca encendido para usuarios sin preferencia en localStorage.
	 * - contrast_type:  tipo de corrección por defecto.
	 *
	 * @return array
	 */
	public function config()
	{
		return array(
			'enabled'        => ON,
			'default_active' => OFF,
			'contrast_type'  => 'protanopia',
		);
	}

	/**
	 * Eventos propios declarados por el plugin (ninguno).
	 *
	 * @return array
	 */
	public function events()
	{
		return array();
	}

	/**
	 * Enganches a eventos de MantisBT.
	 *
	 * @return array
	 */
	public function hooks()
	{
		return array(
			'EVENT_MENU_MAIN'        => 'menu_main',
			'EVENT_LAYOUT_RESOURCES' => 'layout_resources',
		);
	}

	/**
	 * Instalación del plugin.
	 *
	 * @return boolean
	 */
	public function install()
	{
		return true;
	}

	/**
	 * Desinstalación: elimina la configuración guardada.
	 *
	 * @return void
	 */
	public function uninstall()
	{
		foreach (array_keys($this->config()) as $t_key) {
			plugin_config_delete($t_key);
		}
	}

	/**
	 * Enlace a la configuración en el menú principal (solo administradores).
	 *
	 * @param string $p_event Nombre del evento.
	 * @return array
	 */
	public function menu_main($p_event)
	{
		return array(
			array(
				'title'        => plugin_lang_get('configuracion'),
				'access_level' => config_get('manage_plugin_threshold'),
				'url'          => plugin_page('config'),
				'icon'         => 'fa-eye',
			),
		);
	}

	/**
	 * Inserta CSS y JS del plugin. Los datos PHP->JS viajan en un atributo
	 * data-config del propio <script src>, sin JavaScript inline (CSP).
	 *
	 * @param string $p_event Nombre del evento.
	 * @return string
	 */
	public function layout_resources($p_event)
	{
		if (ON != plugin_config_get('enabled')) {
			return '';
		}

		$t_contrast = plugin_config_get('contrast_type');
		if (!in_array($t_contrast, self::$contrast_types, true)) {
			$t_contrast = 'protanopia';
		}

		$t_token = '';
		if (auth_is_user_authenticated()) {
			$t_token = form_security_token('plugin_ModoDaltonico_toggle');
		}

		$t_config = array(
			'initialActive' => (ON == plugin_config_get('default_active')),
			'contrastType'  => $t_contrast,
			'toggleUrl'     => plugin_page('toggle'),
			'tokenName'     => form_security_param(),
			'token'         => $t_token,
			'activeLabel'   => plugin_lang_get('modo_activo'),
			'inactiveLabel' => plugin_lang_get('modo_inactivo'),
			'strings'       => array(
				'activar'          => plugin_lang_get('activar'),
				'desactivar'       => plugin_lang_get('desactivar'),
				'protanopia'       => plugin_lang_get('protanopia'),
				'deuteranopia'     => plugin_lang_get('deuteranopia'),
				'tritanopia'       => plugin_lang_get('tritanopia'),
				'indicador_activo' => plugin_lang_get('indicador_activo'),
				'tipo_contraste'   => plugin_lang_get('tipo_contraste'),
				'ayuda_boton'      => plugin_lang_get('ayuda_boton'),
				'ayuda_selector'   => plugin_lang_get('ayuda_selector'),
				'widget_label'     => plugin_lang_get('widget_label'),
			),
		);

		return '<link rel="stylesheet" type="text/css" href="'
			. string_attribute(plugin_file('modoDaltonico.css')) . '" />' . "\n"
			. '<script type="text/javascript" id="modo-daltonico-script" src="'
			. string_attribute(plugin_file('modoDaltonico.js')) . '" data-config="'
			. string_attribute(json_encode($t_config)) . '"></script>' . "\n";
	}
}

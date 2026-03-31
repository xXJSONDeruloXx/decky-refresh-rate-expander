import os
from typing import Optional

# The decky plugin module is located at decky-loader/plugin
# For easy intellisense checkout the decky-loader code repo
# and add the `decky-loader/plugin/imports` path to `python.analysis.extraPaths` in `.vscode/settings.json`
import decky

# File paths
SCRIPT_DIR = os.path.expanduser("~/.config/gamescope/scripts/displays")
SCRIPT_FILE = os.path.join(SCRIPT_DIR, "valve.steamdeck.oled.expanded.lua")

VARIANT_ALWAYS_120 = "always_120"
VARIANT_HOME_100_GAME_120 = "home_100_game_120"
VARIANT_CUSTOM = "custom"

SCRIPT_TEMPLATES = {
    # Decky bundles files from the repository's defaults/ directory into the
    # plugin root in the final zip, so runtime paths are root-relative.
    VARIANT_ALWAYS_120: "valve.steamdeck.oled.expanded.always120.lua",
    VARIANT_HOME_100_GAME_120: "valve.steamdeck.oled.expanded.home100.lua",
}

VARIANT_LABELS = {
    VARIANT_ALWAYS_120: "Always up to 120Hz",
    VARIANT_HOME_100_GAME_120: "100Hz Home / 120Hz Game (Experimental)",
    VARIANT_CUSTOM: "Custom / legacy script",
}


class Plugin:
    def _get_template_path(self, variant: str) -> str:
        if variant not in SCRIPT_TEMPLATES:
            raise ValueError(f"Unknown variant: {variant}")
        return os.path.join(decky.DECKY_PLUGIN_DIR, SCRIPT_TEMPLATES[variant])

    def _read_template(self, variant: str) -> bytes:
        template_path = self._get_template_path(variant)
        with open(template_path, "rb") as f:
            return f.read()

    def _detect_installed_variant(self) -> Optional[str]:
        if not os.path.exists(SCRIPT_FILE):
            return None

        try:
            with open(SCRIPT_FILE, "r", encoding="utf-8", errors="ignore") as f:
                first_line = f.readline().strip()

            if first_line == "-- Decky Refresh Rate Expander Variant: always_120":
                return VARIANT_ALWAYS_120
            if first_line == "-- Decky Refresh Rate Expander Variant: home_100_game_120":
                return VARIANT_HOME_100_GAME_120

            return VARIANT_CUSTOM
        except Exception as e:
            decky.logger.error(f"Failed to detect installed variant: {str(e)}")
            return VARIANT_CUSTOM

    async def get_install_status(self) -> dict:
        """Return installation status and the detected variant."""
        variant = self._detect_installed_variant()
        return {
            "installed": variant is not None,
            "variant": variant,
            "label": VARIANT_LABELS.get(variant) if variant else None,
        }

    async def install_refresh_rate(self, variant: str = VARIANT_ALWAYS_120) -> dict:
        """
        Install one of the bundled refresh rate scripts.
        Returns dict with success status and message.
        """
        try:
            script_content = self._read_template(variant)

            os.makedirs(SCRIPT_DIR, exist_ok=True)
            decky.logger.info(f"Created directory: {SCRIPT_DIR}")

            with open(SCRIPT_FILE, "wb") as f:
                f.write(script_content)

            decky.logger.info(
                f"Successfully installed variant '{variant}' to {SCRIPT_FILE}"
            )
            return {
                "success": True,
                "message": f"Installed {VARIANT_LABELS[variant]}.",
            }

        except ValueError as e:
            decky.logger.error(str(e))
            return {"success": False, "message": str(e)}
        except Exception as e:
            decky.logger.error(f"Installation failed: {str(e)}")
            return {"success": False, "message": f"Installation failed: {str(e)}"}

    async def uninstall_refresh_rate(self) -> dict:
        """
        Uninstall the expanded refresh rate script.
        Removes the lua script file.
        Returns dict with success status and message.
        """
        try:
            if os.path.exists(SCRIPT_FILE):
                os.remove(SCRIPT_FILE)
                decky.logger.info(f"Successfully removed {SCRIPT_FILE}")
                return {"success": True, "message": "Refresh rate script uninstalled successfully!"}
            else:
                decky.logger.info(f"Script file not found at {SCRIPT_FILE}")
                return {"success": True, "message": "Script was already uninstalled."}

        except Exception as e:
            decky.logger.error(f"Uninstallation failed: {str(e)}")
            return {"success": False, "message": f"Uninstallation failed: {str(e)}"}

    async def is_installed(self) -> bool:
        """Check if the refresh rate script is currently installed."""
        return os.path.exists(SCRIPT_FILE)

    # Asyncio-compatible long-running code, executed in a task when the plugin is loaded
    async def _main(self):
        decky.logger.info("120 Hrtz Refresh Rate plugin loaded!")

    # Function called first during the unload process
    async def _unload(self):
        decky.logger.info("120 Hrtz Refresh Rate plugin unloaded!")
        pass

    # Function called after `_unload` during uninstall
    async def _uninstall(self):
        decky.logger.info("120 Hrtz Refresh Rate plugin uninstalled!")
        pass

    # Migrations that should be performed before entering `_main()`.
    async def _migration(self):
        pass

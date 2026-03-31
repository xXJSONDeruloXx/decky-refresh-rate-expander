import {
  ButtonItem,
  PanelSection,
  PanelSectionRow,
  staticClasses,
  ConfirmModal,
  showModal,
} from "@decky/ui";
import { callable, definePlugin, toaster } from "@decky/api";
import { useEffect, useState } from "react";
import { FaDisplay } from "react-icons/fa6";

type InstallStatus = {
  installed: boolean;
  variant: string | null;
  label: string | null;
};

const VARIANT_ALWAYS_120 = "always_120";
const VARIANT_HOME_100_GAME_120 = "home_100_game_120";

const installRefreshRate = callable<[string], { success: boolean; message: string }>("install_refresh_rate");
const uninstallRefreshRate = callable<[], { success: boolean; message: string }>("uninstall_refresh_rate");
const getInstallStatus = callable<[], InstallStatus>("get_install_status");

function showRebootModal(action: "install" | "uninstall") {
  showModal(
    <ConfirmModal
      strTitle="Reboot Required"
      strDescription={`The refresh rate script has been ${action === "install" ? "installed" : "uninstalled"} successfully. Please reboot your Steam Deck to apply the changes.`}
      strOKButtonText="OK"
      bAlertDialog={true}
    />
  );
}

function Content() {
  const [status, setStatus] = useState<InstallStatus | null>(null);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  const refreshStatus = async () => {
    try {
      const nextStatus = await getInstallStatus();
      setStatus(nextStatus);
    } catch (e) {
      console.error("Failed to check installation status:", e);
      setStatus({ installed: false, variant: null, label: null });
    }
  };

  useEffect(() => {
    refreshStatus();
  }, []);

  const handleInstall = async (variant: string) => {
    setLoadingAction(variant);
    try {
      const result = await installRefreshRate(variant);
      if (result.success) {
        await refreshStatus();
        showRebootModal("install");
      } else {
        toaster.toast({
          title: "Installation Failed",
          body: result.message,
        });
      }
    } catch (e) {
      console.error("Install error:", e);
      toaster.toast({
        title: "Error",
        body: "An unexpected error occurred during installation.",
      });
    }
    setLoadingAction(null);
  };

  const handleUninstall = async () => {
    setLoadingAction("uninstall");
    try {
      const result = await uninstallRefreshRate();
      if (result.success) {
        await refreshStatus();
        showRebootModal("uninstall");
      } else {
        toaster.toast({
          title: "Uninstallation Failed",
          body: result.message,
        });
      }
    } catch (e) {
      console.error("Uninstall error:", e);
      toaster.toast({
        title: "Error",
        body: "An unexpected error occurred during uninstallation.",
      });
    }
    setLoadingAction(null);
  };

  const statusText = () => {
    if (status === null) {
      return "Checking status...";
    }

    if (!status.installed) {
      return "✗ Expanded refresh rates are not installed";
    }

    if (status.label) {
      return `✓ Installed: ${status.label}`;
    }

    return "✓ Expanded refresh rates are installed";
  };

  const installedVariant = status?.variant ?? null;
  const isInstalled = status?.installed ?? false;

  return (
    <PanelSection title="120Hz Refresh Rate">
      <PanelSectionRow>
        <div style={{ marginBottom: "10px", fontSize: "12px", color: "#b8bcbf" }}>
          {statusText()}
        </div>
      </PanelSectionRow>

      <PanelSectionRow>
        <div style={{ fontSize: "12px", color: "#b8bcbf" }}>
          Standard mode keeps the current behavior. Experimental mode tries to keep BOE OLED Home/Game Mode UI at 100Hz while still exposing up to 120Hz in games.
        </div>
      </PanelSectionRow>

      <PanelSectionRow>
        <ButtonItem
          layout="below"
          onClick={() => handleInstall(VARIANT_ALWAYS_120)}
          disabled={loadingAction !== null || (isInstalled && installedVariant === VARIANT_ALWAYS_120)}
        >
          {loadingAction === VARIANT_ALWAYS_120 ? "Working..." : "Install Standard 120Hz Support"}
        </ButtonItem>
      </PanelSectionRow>

      <PanelSectionRow>
        <ButtonItem
          layout="below"
          onClick={() => handleInstall(VARIANT_HOME_100_GAME_120)}
          disabled={loadingAction !== null || (isInstalled && installedVariant === VARIANT_HOME_100_GAME_120)}
        >
          {loadingAction === VARIANT_HOME_100_GAME_120 ? "Working..." : "Install 100Hz Home / 120Hz Game"}
        </ButtonItem>
      </PanelSectionRow>

      <PanelSectionRow>
        <ButtonItem layout="below" onClick={handleUninstall} disabled={loadingAction !== null || !isInstalled}>
          {loadingAction === "uninstall" ? "Working..." : "Uninstall Refresh Rate Script"}
        </ButtonItem>
      </PanelSectionRow>
    </PanelSection>
  );
}

export default definePlugin(() => {
  console.log("120 Hrtz Refresh Rate plugin initializing");

  return {
    name: "120 Hrtz Refresh Rate",
    titleView: <div className={staticClasses.Title}>120Hz Refresh Rate</div>,
    content: <Content />,
    icon: <FaDisplay />,
    onDismount() {
      console.log("120 Hrtz Refresh Rate plugin unloading");
    },
  };
});

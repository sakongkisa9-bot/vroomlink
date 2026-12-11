import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InstallAppButton } from "@/components/InstallAppButton";
import { PwaInstallProvider } from "@/hooks/use-pwa-install";

function renderInstallButton() {
  return render(
    <PwaInstallProvider>
      <InstallAppButton />
    </PwaInstallProvider>,
  );
}

afterEach(cleanup);

describe("PWA install button", () => {
  it("uses the native install prompt when the browser provides it", async () => {
    renderInstallButton();
    const prompt = vi.fn().mockResolvedValue(undefined);
    const installEvent = Object.assign(
      new Event("beforeinstallprompt", { cancelable: true }),
      {
        prompt,
        userChoice: Promise.resolve({
          outcome: "accepted" as const,
          platform: "web",
        }),
      },
    );

    act(() => {
      window.dispatchEvent(installEvent);
    });
    fireEvent.click(screen.getByRole("button", { name: "Install VroomLink" }));

    expect(installEvent.defaultPrevented).toBe(true);
    expect(prompt).toHaveBeenCalledOnce();
    expect(
      screen.queryByText(/On iPhone\/iPad: tap the Share icon/),
    ).not.toBeInTheDocument();
  });

  it("shows compact instructions when no native prompt is available", () => {
    renderInstallButton();
    fireEvent.click(screen.getByRole("button", { name: "Install VroomLink" }));

    expect(
      screen.getByText(
        /On iPhone\/iPad: tap the Share icon \(↑\) in Safari, then tap 'Add to Home Screen'/,
      ),
    ).toBeInTheDocument();
  });

  it("hides after the browser reports that the app was installed", () => {
    renderInstallButton();

    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });

    expect(
      screen.queryByRole("button", { name: "Install VroomLink" }),
    ).not.toBeInTheDocument();
  });
});

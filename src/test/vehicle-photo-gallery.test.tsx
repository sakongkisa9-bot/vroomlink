import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { VehiclePhotoGallery } from "@/components/VehiclePhotoGallery";

describe("VehiclePhotoGallery", () => {
  it("navigates with arrows and selectable thumbnails", () => {
    render(
      <VehiclePhotoGallery
        images={["front.jpg", "side.jpg", "rear.jpg"]}
        title="2024 Toyota RAV4"
      />,
    );

    expect(screen.getByAltText("2024 Toyota RAV4 photo 1")).toHaveAttribute(
      "src",
      "front.jpg",
    );
    fireEvent.click(screen.getByRole("button", { name: "Next photo" }));
    expect(screen.getByAltText("2024 Toyota RAV4 photo 2")).toHaveAttribute(
      "src",
      "side.jpg",
    );
    fireEvent.click(screen.getByRole("button", { name: "Show photo 3" }));
    expect(screen.getByAltText("2024 Toyota RAV4 photo 3")).toHaveAttribute(
      "src",
      "rear.jpg",
    );
  });

  it("changes photos after horizontal touch swipes", () => {
    render(
      <VehiclePhotoGallery
        images={["front.jpg", "side.jpg"]}
        title="2024 Toyota RAV4"
      />,
    );

    const gallery = screen.getByRole("button", {
      name: "View photo full screen",
    }).parentElement!;
    fireEvent.touchStart(gallery, { touches: [{ clientX: 180 }] });
    fireEvent.touchEnd(gallery, { changedTouches: [{ clientX: 80 }] });

    expect(screen.getByAltText("2024 Toyota RAV4 photo 2")).toHaveAttribute(
      "src",
      "side.jpg",
    );
  });
});

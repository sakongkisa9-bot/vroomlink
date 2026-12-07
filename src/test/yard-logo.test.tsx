import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { YardLogo } from "@/components/YardLogo";

describe("YardLogo", () => {
  it("shows a brand-tinted monogram when the logo image fails", () => {
    const { container } = render(
      <YardLogo logoUrl="/unavailable-logo.png" name="Kitale Motors" />,
    );

    fireEvent.error(container.querySelector("img")!);

    expect(screen.getByText("K")).toHaveClass("text-primary");
  });

  it("shows a monogram when no logo URL is set", () => {
    render(<YardLogo logoUrl={null} name="Westlands Motors" />);

    expect(screen.getByText("W")).toHaveClass("bg-primary/10");
  });
});

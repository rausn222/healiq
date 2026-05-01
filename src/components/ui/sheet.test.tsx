import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
} from "./sheet";

/* ─────────────────────────────────────────────
   MOCK Radix Dialog (safe inline rendering)
────────────────────────────────────────────── */

vi.mock("@radix-ui/react-dialog", async () => {

  return {
    Root: ({ open, children }: any) =>
      open ? <div data-testid="sheet-root">{children}</div> : children,
    Trigger: ({ children }: any) => <>{children}</>,
    Close: ({ children, ...props }: any) => (
      <button type="button" {...props}>
        {children}
      </button>
    ),
    Portal: ({ children }: any) => <>{children}</>,
    Overlay: ({ className }: any) => (
      <div data-testid="sheet-overlay" className={className} />
    ),
    Content: ({ children, className }: any) => (
      <div data-testid="sheet-content" className={className}>
        {children}
      </div>
    ),
    Title: ({ children }: any) => (
      <h2 data-testid="sheet-title">{children}</h2>
    ),
    Description: ({ children }: any) => (
      <p data-testid="sheet-description">{children}</p>
    ),
  };
});

/* ─────────────────────────────────────────────
   TESTS
────────────────────────────────────────────── */

describe("Sheet component", () => {
  it("renders sheet content when open", () => {
    render(
      <Sheet open>
        <SheetContent>
          <span>Sheet Body</span>
        </SheetContent>
      </Sheet>
    );

    expect(screen.getByTestId("sheet-content")).toBeInTheDocument();
    expect(screen.getByText("Sheet Body")).toBeInTheDocument();
  });

  it("renders overlay when open", () => {
    render(
      <Sheet open>
        <SheetContent />
      </Sheet>
    );

    expect(screen.getByTestId("sheet-overlay")).toBeInTheDocument();
  });

  it("renders title and description", () => {
    render(
      <Sheet open>
        <SheetContent>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Change your preferences</SheetDescription>
        </SheetContent>
      </Sheet>
    );

    expect(screen.getByTestId("sheet-title")).toHaveTextContent("Settings");
    expect(screen.getByTestId("sheet-description")).toHaveTextContent(
      "Change your preferences"
    );
  });

  it("renders header and footer sections", () => {
    render(
      <Sheet open>
        <SheetContent>
          <SheetHeader>
            <h3>Header Content</h3>
          </SheetHeader>

          <SheetFooter>
            <button>Save</button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    );

    expect(screen.getByText("Header Content")).toBeInTheDocument();
    expect(screen.getByText("Save")).toBeInTheDocument();
  });

  it("applies right side variant by default", () => {
    render(
      <Sheet open>
        <SheetContent>Content</SheetContent>
      </Sheet>
    );

    expect(screen.getByTestId("sheet-content").className).toMatch(/right/);
  });

  it("applies left side variant", () => {
    render(
      <Sheet open>
        <SheetContent side="left">Content</SheetContent>
      </Sheet>
    );

    expect(screen.getByTestId("sheet-content").className).toMatch(/left/);
  });

  it("applies top side variant", () => {
    render(
      <Sheet open>
        <SheetContent side="top">Content</SheetContent>
      </Sheet>
    );

    expect(screen.getByTestId("sheet-content").className).toMatch(/top/);
  });

  it("applies bottom side variant", () => {
    render(
      <Sheet open>
        <SheetContent side="bottom">Content</SheetContent>
      </Sheet>
    );

    expect(screen.getByTestId("sheet-content").className).toMatch(/bottom/);
  });

  it("renders close button inside SheetContent", () => {
    render(
      <Sheet open>
        <SheetContent>
          <span>Body</span>
        </SheetContent>
      </Sheet>
    );

    const closeButton = screen.getByRole("button", { name: /close/i });
    expect(closeButton).toBeInTheDocument();
  });
});
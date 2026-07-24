import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import "@testing-library/jest-dom";

import {
    AlertDialog,
    AlertDialogTrigger,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogFooter,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogAction,
    AlertDialogCancel,
} from "./alert-dialog";

// -----------------------------
// Helper component for testing
// -----------------------------
function TestDialog() {
    return (
        <AlertDialog>
            <AlertDialogTrigger data-testid="trigger">
                Open
            </AlertDialogTrigger>

            <AlertDialogContent data-testid="content">
                <AlertDialogHeader>
                    <AlertDialogTitle>Title</AlertDialogTitle>
                    <AlertDialogDescription>
                        Description text
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                    <AlertDialogCancel data-testid="cancel">
                        Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction data-testid="action">
                        Confirm
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

describe("AlertDialog Components", () => {
    it("renders trigger button", () => {
        render(<TestDialog />);
        expect(screen.getByTestId("trigger")).toBeInTheDocument();
    });

    it("opens dialog when trigger is clicked", async () => {
        render(<TestDialog />);

        fireEvent.click(screen.getByTestId("trigger"));

        // content should appear
        expect(await screen.findByTestId("content")).toBeInTheDocument();
        expect(screen.getByText("Title")).toBeInTheDocument();
        expect(screen.getByText("Description text")).toBeInTheDocument();
    });

    it("closes dialog on cancel click", async () => {
        render(<TestDialog />);

        fireEvent.click(screen.getByTestId("trigger"));
        const cancelBtn = await screen.findByTestId("cancel");

        fireEvent.click(cancelBtn);

        expect(screen.queryByTestId("content")).not.toBeInTheDocument();
    });

    it("closes dialog on action click", async () => {
        render(<TestDialog />);

        fireEvent.click(screen.getByTestId("trigger"));
        const actionBtn = await screen.findByTestId("action");

        fireEvent.click(actionBtn);

        expect(screen.queryByTestId("content")).not.toBeInTheDocument();
    });

    it("renders overlay when dialog is open", async () => {
        render(<TestDialog />);

        fireEvent.click(screen.getByTestId("trigger"));

        // Overlay comes from portal
        const overlays = document.querySelectorAll('[data-state="open"]');
        expect(overlays.length).toBeGreaterThan(0);
    });

    it("applies custom className to content", async () => {
        render(
            <AlertDialog>
                <AlertDialogTrigger>Open</AlertDialogTrigger>
                <AlertDialogContent className="test-class" data-testid="content">
                    Test Content
                </AlertDialogContent>
            </AlertDialog>
        );

        fireEvent.click(screen.getByText("Open"));

        const content = await screen.findByTestId("content");

        expect(content).toHaveClass("test-class");
    });

    it("renders header and footer correctly", async () => {
        render(<TestDialog />);
        fireEvent.click(screen.getByTestId("trigger"));

        expect(await screen.findByText("Title")).toBeInTheDocument();
        expect(screen.getByText("Description text")).toBeInTheDocument();
        expect(screen.getByTestId("cancel")).toBeInTheDocument();
        expect(screen.getByTestId("action")).toBeInTheDocument();
    });

    it("closes on Escape key", async () => {
        render(<TestDialog />);
        fireEvent.click(screen.getByTestId("trigger"));
        await screen.findByTestId("content");
        fireEvent.keyDown(document, { key: "Escape" });
        expect(screen.queryByTestId("content")).not.toBeInTheDocument();
    });
});

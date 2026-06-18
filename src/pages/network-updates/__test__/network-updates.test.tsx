import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { vi, describe, it, expect, beforeEach } from "vitest";

import NetworkUpdates from "../index";
import useNetworkUpdates from "@/controllers/useNetworkUpdates";

vi.mock("@/controllers/useNetworkUpdates", () => ({
    default: vi.fn(),
}));

vi.mock("@/constants/network-updates", () => ({
    relaunches: "relaunch",
    newLaunches: "newLaunch",
    subTabs: [
        { key: "relaunch", title: "Relaunches" },
        { key: "newLaunch", title: "New Launches" },
    ],
}));

vi.mock("@/components/ui/badge", () => ({
    Badge: ({
        children,
        ...props
    }: React.PropsWithChildren<Record<string, unknown>>) => (
        <span data-testid="badge" {...props}>
            {children}
        </span>
    ),
}));

vi.mock("@/components/ui/button", () => ({
    Button: ({
        children,
        onClick,
        className,
        ...props
    }: React.PropsWithChildren<{
        onClick?: () => void;
        className?: string;
    }>) => (
        <button type="button" onClick={onClick} className={className} {...props}>
            {children}
        </button>
    ),
}));

vi.mock("@/components/PaidBibleContextHeader", () => ({
    default: ({ children }: React.PropsWithChildren) => (
        <div data-testid="paid-bible-context-header">{children}</div>
    ),
}));

vi.mock("lucide-react", () => ({
    Clock: () => <svg data-testid="clock-icon" />,
    Download: () => <svg data-testid="download-icon" />,
}));

vi.mock("clsx", () => {
    const clsxMock = (...classes: Array<any>) =>
        classes.flat(Infinity).filter(Boolean).join(" ");

    return {
        default: clsxMock,
        clsx: clsxMock,
    };
});

vi.mock("../relaunch-table", () => ({
    default: (props: any) => {
        const loading =
            props.loading ?? props.isLoading ?? props.relaunchLoading;

        return (
            <div data-testid="relaunch-table">
                <span>RelaunchTable</span>
                <span data-testid="relaunch-page">{props.page}</span>
                <span data-testid="relaunch-page-size">{props.pageSize}</span>
                <span data-testid="relaunch-total">{props.total}</span>
                <span data-testid="relaunch-loading">{String(loading)}</span>
                <button type="button" onClick={() => props.setPage(2)}>
                    set relaunch page
                </button>
            </div>
        );
    },
}));

vi.mock("../new-launch-table", () => ({
    default: (props: any) => {
        const loading =
            props.loading ?? props.isLoading ?? props.newLaunchLoading;

        return (
            <div data-testid="new-launch-table">
                <span>NewLaunchTable</span>
                <span data-testid="new-launch-page">{props.page}</span>
                <span data-testid="new-launch-page-size">{props.pageSize}</span>
                <span data-testid="new-launch-total">{props.total}</span>
                <span data-testid="new-launch-loading">{String(loading)}</span>
                <button type="button" onClick={() => props.setPage(3)}>
                    set new-launch page
                </button>
            </div>
        );
    },
}));

const mockedUseNetworkUpdates = vi.mocked(useNetworkUpdates);

const mockNetworkUpdatesResponse = {
    relaunches: [{ id: "r-1" }],
    relaunchesTotal: 12,
    relaunchLoading: false,
    newLaunches: [{ id: "n-1" }],
    newLaunchesTotal: 5,
    newLaunchLoading: true,
};

describe("NetworkUpdates", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockedUseNetworkUpdates.mockReturnValue(mockNetworkUpdatesResponse as any);
    });

    it("renders the title, description, last sync text and export action", () => {
        render(<NetworkUpdates />);

        expect(
            screen.getByRole("heading", { name: /network updates/i }),
        ).toBeInTheDocument();

        expect(
            screen.getByText(
                /auto-fetched from listing master .* restricted post 11th of every month/i,
            ),
        ).toBeInTheDocument();

        expect(
            screen.getByText(/last sync: 14-oct, 09:30 am/i),
        ).toBeInTheDocument();

        expect(
            screen.getByRole("button", { name: /export/i }),
        ).toBeInTheDocument();

        expect(screen.getByTestId("clock-icon")).toBeInTheDocument();
        expect(screen.getByTestId("download-icon")).toBeInTheDocument();
    });

    it("fetches network updates with the initial pagination values", () => {
        render(<NetworkUpdates />);

        expect(mockedUseNetworkUpdates).toHaveBeenCalledWith({
            relaunchPage: 1,
            newLaunchPage: 1,
            pageSize: 10,
        });
    });

    it("renders sub tab titles with the correct totals", () => {
        render(<NetworkUpdates />);

        expect(
            screen.getByRole("button", { name: /relaunches\s*12/i }),
        ).toBeInTheDocument();

        expect(
            screen.getByRole("button", { name: /new launches\s*5/i }),
        ).toBeInTheDocument();
    });

    it("shows relaunch table by default and passes expected props", () => {
        render(<NetworkUpdates />);

        expect(screen.getByTestId("relaunch-table")).toBeInTheDocument();
        expect(screen.queryByTestId("new-launch-table")).not.toBeInTheDocument();

        expect(screen.getByTestId("relaunch-page")).toHaveTextContent("1");
        expect(screen.getByTestId("relaunch-page-size")).toHaveTextContent("10");
        expect(screen.getByTestId("relaunch-total")).toHaveTextContent("12");
        expect(screen.getByTestId("relaunch-loading")).toHaveTextContent("false");
    });

    it("switches to new launches tab and passes expected props", () => {
        render(<NetworkUpdates />);

        fireEvent.click(
            screen.getByRole("button", { name: /new launches\s*5/i }),
        );

        expect(screen.queryByTestId("relaunch-table")).not.toBeInTheDocument();
        expect(screen.getByTestId("new-launch-table")).toBeInTheDocument();

        expect(screen.getByTestId("new-launch-page")).toHaveTextContent("1");
        expect(screen.getByTestId("new-launch-page-size")).toHaveTextContent("10");
        expect(screen.getByTestId("new-launch-total")).toHaveTextContent("5");
        expect(screen.getByTestId("new-launch-loading")).toHaveTextContent("true");
    });

    it("updates relaunch page when RelaunchTable requests a page change", () => {
        render(<NetworkUpdates />);

        fireEvent.click(
            screen.getByRole("button", { name: /set relaunch page/i }),
        );

        expect(mockedUseNetworkUpdates).toHaveBeenLastCalledWith({
            relaunchPage: 2,
            newLaunchPage: 1,
            pageSize: 10,
        });
    });

    it("updates new launch page when NewLaunchTable requests a page change", () => {
        render(<NetworkUpdates />);

        fireEvent.click(
            screen.getByRole("button", { name: /new launches\s*5/i }),
        );

        fireEvent.click(
            screen.getByRole("button", { name: /set new-launch page/i }),
        );

        expect(mockedUseNetworkUpdates).toHaveBeenLastCalledWith({
            relaunchPage: 1,
            newLaunchPage: 3,
            pageSize: 10,
        });
    });
});
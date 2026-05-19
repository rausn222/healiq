import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import "@testing-library/jest-dom";

import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    CardFooter,
} from "./card";
import { createRef } from "react";

describe("Card components", () => {
    it("renders Card with children", () => {
        render(<Card data-testid="card">Hello</Card>);
        expect(screen.getByTestId("card")).toHaveTextContent("Hello");
    });

    it("applies default classes to Card", () => {
        render(<Card data-testid="card" />);
        expect(screen.getByTestId("card")).toHaveClass("shadcn-card");
    });

    it("merges custom className with Card", () => {
        render(<Card className="custom-class" data-testid="card" />);
        expect(screen.getByTestId("card")).toHaveClass("custom-class");
        expect(screen.getByTestId("card")).toHaveClass("shadcn-card");
    });

    it("renders CardHeader", () => {
        render(<CardHeader data-testid="header">Header</CardHeader>);
        expect(screen.getByTestId("header")).toHaveTextContent("Header");
        expect(screen.getByTestId("header")).toHaveClass("p-6");
    });

    it("renders CardTitle", () => {
        render(<CardTitle data-testid="title">Title</CardTitle>);
        expect(screen.getByTestId("title")).toHaveTextContent("Title");
        expect(screen.getByTestId("title")).toHaveClass("font-semibold");
    });

    it("renders CardDescription", () => {
        render(
            <CardDescription data-testid="desc">
                Description
            </CardDescription>
        );
        expect(screen.getByTestId("desc")).toHaveTextContent("Description");
        expect(screen.getByTestId("desc")).toHaveClass("text-muted-foreground");
    });

    it("renders CardContent", () => {
        render(<CardContent data-testid="content">Body</CardContent>);
        expect(screen.getByTestId("content")).toHaveTextContent("Body");
        expect(screen.getByTestId("content")).toHaveClass("p-6");
    });

    it("renders CardFooter", () => {
        render(<CardFooter data-testid="footer">Footer</CardFooter>);
        expect(screen.getByTestId("footer")).toHaveTextContent("Footer");
        expect(screen.getByTestId("footer")).toHaveClass("flex");
    });

    it("renders full card composition correctly", () => {
        render(
            <Card>
                <CardHeader>
                    <CardTitle>My Title</CardTitle>
                    <CardDescription>My Description</CardDescription>
                </CardHeader>
                <CardContent>Content Body</CardContent>
                <CardFooter>Footer Area</CardFooter>
            </Card>
        );

        expect(screen.getByText("My Title")).toBeInTheDocument();
        expect(screen.getByText("My Description")).toBeInTheDocument();
        expect(screen.getByText("Content Body")).toBeInTheDocument();
        expect(screen.getByText("Footer Area")).toBeInTheDocument();
    });

    it("forwards ref correctly for Card", () => {
        const ref = createRef<HTMLDivElement>();
        render(<Card ref={ref}>Ref Test</Card>);
        expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
});
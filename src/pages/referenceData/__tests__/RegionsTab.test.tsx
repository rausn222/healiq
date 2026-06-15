import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { RegionsTab } from "../RegionsTab";


vi.mock("@/components/ui/table", () => ({
    Table: ({ children }: any) => <table>{children}</table>,
    TableHeader: ({ children }: any) => <thead>{children}</thead>,
    TableBody: ({ children }: any) => <tbody>{children}</tbody>,
    TableRow: ({ children }: any) => <tr>{children}</tr>,
    TableHead: ({ children }: any) => <th>{children}</th>,
    TableCell: ({ children }: any) => <td>{children}</td>,
}));


vi.mock("@/constants/region-tab", () => ({
    regionHeaders: ["Region", "Region Code", "Cluster"],
    regionData: [
        { "region": "Maharashtra B", "regionCode": "Z3", "cluster": "MUMBAI-PUNE" },
        { "region": "Goa", "regionCode": "5", "cluster": "GREATER MAHARASHTRA" },
        { "region": "Maharashtra", "regionCode": "13", "cluster": "GREATER MAHARASHTRA" },
        { "region": "DadraNgr - Daman&Diu", "regionCode": "28", "cluster": "GUJARAT" }
    ],
}));

describe("Regions Tab", () => {
    it("renders table headers", () => {
        render(<RegionsTab />);
        expect(screen.getByText("Region")).toBeInTheDocument();
        expect(screen.getByText("Region Code")).toBeInTheDocument();
        expect(screen.getByText("Cluster")).toBeInTheDocument();
    });
    it("renders all region rows", () => {
        render(<RegionsTab />);
        expect(screen.getByText("Maharashtra B")).toBeInTheDocument();
        expect(screen.getByText("Goa")).toBeInTheDocument();
    });
})
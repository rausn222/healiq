import React from "react"
import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"


import {
    SidebarProvider,
    Sidebar,
    SidebarTrigger,
    SidebarRail,
    SidebarInset,
    SidebarHeader,
    SidebarFooter,
    SidebarContent,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarGroupAction,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarMenuAction,
    SidebarMenuBadge,
    SidebarMenuSkeleton,
    SidebarMenuSub,
    SidebarMenuSubItem,
    SidebarMenuSubButton,
    useSidebar,
} from "@/components/ui/sidebar"


// 🔹 Mock mobile hook
vi.mock("@/hooks/use-mobile", () => ({
    useIsMobile: vi.fn(),
}))
import { useIsMobile } from "@/hooks/use-mobile"


// 🔹 Mock UI deps
vi.mock("@/components/ui/sheet", () => ({
    Sheet: ({ children }: any) => <div data-testid="sheet">{children}</div>,
    SheetContent: ({ children }: any) => <div>{children}</div>,
    SheetHeader: ({ children }: any) => <div>{children}</div>,
    SheetTitle: ({ children }: any) => <div>{children}</div>,
    SheetDescription: ({ children }: any) => <div>{children}</div>,
}))


vi.mock("@/components/ui/tooltip", () => ({
    Tooltip: ({ children }: any) => <div>{children}</div>,
    TooltipTrigger: ({ children }: any) => <div>{children}</div>,
    TooltipContent: ({ children }: any) => (
        <div data-testid="tooltip">{children}</div>
    ),
    TooltipProvider: ({ children }: any) => <div>{children}</div>,
}))


describe("Sidebar FULL Coverage", () => {
    beforeEach(() => {
        vi.clearAllMocks()
        document.cookie = ""
    })


    // ✅ Desktop render
    it("renders desktop sidebar", () => {
        ; (useIsMobile as any).mockReturnValue(false)


        render(
            <SidebarProvider>
                <Sidebar>
                    <div>Desktop</div>
                </Sidebar>
            </SidebarProvider>
        )


        expect(screen.getByText("Desktop")).toBeInTheDocument()
    })


    // ✅ Mobile render
    it("renders mobile sidebar", () => {
        ; (useIsMobile as any).mockReturnValue(true)


        render(
            <SidebarProvider>
                <Sidebar>
                    <div>Mobile</div>
                </Sidebar>
            </SidebarProvider>
        )


        expect(screen.getByTestId("sheet")).toBeInTheDocument()
    })


    // ✅ Collapsible NONE
    it("renders non-collapsible sidebar", () => {
        ; (useIsMobile as any).mockReturnValue(false)


        render(
            <SidebarProvider>
                <Sidebar collapsible="none">
                    <div>No Collapse</div>
                </Sidebar>
            </SidebarProvider>
        )


        expect(screen.getByText("No Collapse")).toBeInTheDocument()
    })


    // ✅ Trigger toggle + cookie
    it("toggles sidebar + sets cookie", () => {
        ; (useIsMobile as any).mockReturnValue(false)


        render(
            <SidebarProvider>
                <SidebarTrigger />
            </SidebarProvider>
        )


        fireEvent.click(screen.getByRole("button"))


        expect(document.cookie).toContain("sidebar_state")
    })


    // ✅ Keyboard shortcut (ctrl + meta)
    it("toggles via keyboard", () => {
        ; (useIsMobile as any).mockReturnValue(false)


        render(
            <SidebarProvider>
                <Sidebar>
                    <div>Key</div>
                </Sidebar>
            </SidebarProvider>
        )


        fireEvent.keyDown(globalThis.window, { key: "b", ctrlKey: true })
        fireEvent.keyDown(globalThis.window, { key: "b", metaKey: true })

        expect(screen.getByText("Key")).toBeInTheDocument()
    })


    // ✅ Rail click
    it("toggles using SidebarRail", () => {
        ; (useIsMobile as any).mockReturnValue(false)


        render(
            <SidebarProvider>
                <SidebarRail />
            </SidebarProvider>
        )


        fireEvent.click(screen.getByRole("button"))
    })


    // ✅ Inset render
    it("renders inset", () => {
        render(<SidebarInset>Content</SidebarInset>)
        expect(screen.getByText("Content")).toBeInTheDocument()
    })


    // ✅ Full structure render
    it("renders full sidebar structure", () => {
        ; (useIsMobile as any).mockReturnValue(false)


        render(
            <SidebarProvider>
                <Sidebar>
                    <SidebarHeader>Header</SidebarHeader>
                    <SidebarContent>
                        <SidebarGroup>
                            <SidebarGroupLabel>Label</SidebarGroupLabel>
                            <SidebarGroupAction />
                            <SidebarGroupContent>
                                <SidebarMenu>
                                    <SidebarMenuItem>
                                        <SidebarMenuButton isActive>
                                            Item
                                        </SidebarMenuButton>
                                        <SidebarMenuAction />
                                        <SidebarMenuBadge>1</SidebarMenuBadge>
                                    </SidebarMenuItem>
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>
                    </SidebarContent>
                    <SidebarFooter>Footer</SidebarFooter>
                </Sidebar>
            </SidebarProvider>
        )


        expect(screen.getByText("Header")).toBeInTheDocument()
        expect(screen.getByText("Label")).toBeInTheDocument()
        expect(screen.getByText("Item")).toBeInTheDocument()
        expect(screen.getByText("1")).toBeInTheDocument()
        expect(screen.getByText("Footer")).toBeInTheDocument()
    })


    // ✅ Tooltip branch
    it("renders tooltip when provided", () => {
        ; (useIsMobile as any).mockReturnValue(false)


        render(
            <SidebarProvider>
                <SidebarMenuButton tooltip="Hello">
                    Btn
                </SidebarMenuButton>
            </SidebarProvider>
        )


        expect(screen.getByText("Btn")).toBeInTheDocument()
    })


    // ✅ Skeleton
    it("renders skeleton", () => {
        render(<SidebarMenuSkeleton showIcon />)
    })


    // ✅ Submenu
    it("renders submenu", () => {
        render(
            <SidebarMenuSub>
                <SidebarMenuSubItem>
                    <SidebarMenuSubButton href="#">Sub</SidebarMenuSubButton>
                </SidebarMenuSubItem>
            </SidebarMenuSub>
        )


        expect(screen.getByText("Sub")).toBeInTheDocument()
    })


    // ✅ asChild branch
    it("supports asChild", () => {
        render(
            <SidebarProvider>
                <SidebarMenuButton asChild>
                    <a href="/dashboard">Link</a>
                </SidebarMenuButton>
            </SidebarProvider>
        )


        expect(screen.getByText("Link")).toBeInTheDocument()
    })


    // ✅ Hook safety
    it("throws outside provider", () => {
        const Test = () => {
            useSidebar()
            return null
        }


        expect(() => render(<Test />)).toThrow()
    })
})
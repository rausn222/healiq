import { renderHook, act, waitFor } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { useFileAttachmentHandler } from "../useFileAttachmentHandler";
class MockFileReader {
  result: string | null = null;
  onload: ((this: FileReader, ev: ProgressEvent<FileReader>) => any) | null =
    null;

  readAsDataURL() {
    this.result = "data:text/plain;base64,TEST_BASE64";
    setTimeout(() => {
      if (this.onload) {
        this.onload({} as any);
      }
    }, 0);
  }
}

(globalThis as any).FileReader = MockFileReader;

describe("useFileAttachmentHandler", () => {
    it("initializes with default values", () => {
        const { result } = renderHook(() => useFileAttachmentHandler());

        expect(result.current.attachment).toBeNull();
        expect(result.current.fileName).toBeNull();
        expect(result.current.fileSizeError).toBeNull();
    });

it("handles valid file upload", async () => {
  const { result } = renderHook(() => useFileAttachmentHandler());

  const file = new File(["hello"], "test.txt", {
    type: "text/plain",
  });

  Object.defineProperty(file, "size", { value: 1000 });

  const event = {
    target: { files: [file] },
  } as any;

  act(() => {
    result.current.handleAttachmentChange(event);
  });
  await waitFor(() => {
    expect(result.current.attachment).toBe("TEST_BASE64");
  });

  expect(result.current.fileName).toBe("test.txt");
  expect(result.current.fileSizeError).toBeNull();
});
    it("sets error when file exceeds size limit", () => {
        const { result } = renderHook(() => useFileAttachmentHandler());

        const file = new File(["big"], "big.txt", { type: "text/plain" });

        Object.defineProperty(file, "size", { value: 400 * 1024 }); // > 300KB

        const event = {
            target: { files: [file] },
        } as any;

        act(() => {
            result.current.handleAttachmentChange(event);
        });

        expect(result.current.fileSizeError).toContain("File size exceeds 300KB");
        expect(result.current.attachment).toBeNull();
        expect(result.current.fileName).toBeNull();
    });
    it("does nothing when no file is selected", () => {
        const { result } = renderHook(() => useFileAttachmentHandler());

        const event = {
            target: { files: [] },
        } as any;

        act(() => {
            result.current.handleAttachmentChange(event);
        });

        expect(result.current.attachment).toBeNull();
    });
    it("resets attachment state", () => {
        const { result } = renderHook(() => useFileAttachmentHandler());

        act(() => {
            result.current.setAttachment("SOME_DATA");
        });

        act(() => {
            result.current.resetAttachment();
        });

        expect(result.current.attachment).toBeNull();
        expect(result.current.fileName).toBeNull();
        expect(result.current.fileSizeError).toBeNull();
    });
    it("clears previous file size error on new valid upload", () => {
        const { result } = renderHook(() => useFileAttachmentHandler());

        // First: oversize file
        const bigFile = new File(["big"], "big.txt", {});
        Object.defineProperty(bigFile, "size", { value: 400 * 1024 });

        act(() => {
            result.current.handleAttachmentChange({
                target: { files: [bigFile] },
            } as any);
        });

        expect(result.current.fileSizeError).not.toBeNull();

        // Then: valid file
        const smallFile = new File(["ok"], "ok.txt", {});
        Object.defineProperty(smallFile, "size", { value: 1000 });

        act(() => {
            result.current.handleAttachmentChange({
                target: { files: [smallFile] },
            } as any);
        });

        expect(result.current.fileSizeError).toBeNull();
        expect(result.current.fileName).toBe("ok.txt");
    });
})
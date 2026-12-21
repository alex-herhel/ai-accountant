import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { FileUploadField } from "./file-upload-field";
import type { FileUploadFieldProps } from "./types";

const FILE = new File(["%PDF-1.4"], "synthetic-invoice.pdf", { type: "application/pdf" });

function pickFile(file: File) {
  const input = screen.getByLabelText("Upload PDF");
  fireEvent.change(input, { target: { files: [file] } });
}

test("passes the picked file on and shows its name", () => {
  const onSelect = vi.fn();
  render(<FileUploadField label="Upload PDF" onSelect={onSelect} />);

  pickFile(FILE);
  expect(onSelect).toHaveBeenCalledWith(FILE);
  expect(screen.getByText("synthetic-invoice.pdf")).toBeDefined();
});

test("ignores a closed picker without a file", () => {
  const onSelect = vi.fn();
  render(<FileUploadField label="Upload PDF" onSelect={onSelect} />);

  const input = screen.getByLabelText("Upload PDF");
  fireEvent.change(input, { target: { files: [] } });
  expect(onSelect).not.toHaveBeenCalled();
});

test("offers only the accepted file types", () => {
  render(<FileUploadField label="Upload PDF" onSelect={vi.fn()} accept="application/pdf" />);

  const input = screen.getByLabelText<HTMLInputElement>("Upload PDF");
  expect(input.accept).toBe("application/pdf");
});

test("disables the picker", () => {
  render(<FileUploadField label="Upload PDF" onSelect={vi.fn()} disabled />);

  const input = screen.getByLabelText<HTMLInputElement>("Upload PDF");
  expect(input.disabled).toBe(true);
});

test("shows the error", () => {
  render(<FileUploadField label="Upload PDF" onSelect={vi.fn()} error="The file is not a PDF." />);

  const alert = screen.getByRole("alert");
  expect(alert.textContent).toBe("The file is not a PDF.");
});

test("renders nothing without a label", () => {
  const { container } = render(<FileUploadField label="" onSelect={vi.fn()} />);
  expect(container.innerHTML).toBe("");
});

test("renders nothing without a handler", () => {
  const onSelect = undefined as unknown as FileUploadFieldProps["onSelect"];

  const { container } = render(<FileUploadField label="Upload PDF" onSelect={onSelect} />);
  expect(container.innerHTML).toBe("");
});
